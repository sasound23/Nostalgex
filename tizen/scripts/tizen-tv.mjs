#!/usr/bin/env node
// Drives the Tizen CLI to package, install and launch the Nostalgex tuner on the
// Samsung Frame. One place for every constant (IDs, signing profile, TV address,
// tool paths) so the npm scripts stay thin. See tizen/TIZEN.md.
//
// Usage:  node tizen/scripts/tizen-tv.mjs <package|install|launch>
//
// Tool locations default to ~/tizen-studio; override with TIZEN_STUDIO=/path.
// The TV address can be overridden with NOSTALGEX_TV=host:port.

import { spawnSync } from 'node:child_process';
import { existsSync, copyFileSync, mkdirSync, readdirSync, statSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..', '..');            // repo root (tizen/scripts -> repo)

// --- Fixed identity of this build -------------------------------------------
const PROFILE = 'FrameHome';                       // existing Samsung TV cert profile (reused)
const PKG_ID = 'NstlgxTnr1';                        // NEW package id (not CleanFrame's nClrkHome1)
const APP_ID = 'NstlgxTnr1.Nostalgex';              // NEW app id
const WGT = 'Nostalgex.wgt';
const TV = process.env.NOSTALGEX_TV || '10.0.0.13:26101';

// --- Tool paths --------------------------------------------------------------
const TIZEN_STUDIO = process.env.TIZEN_STUDIO || join(homedir(), 'tizen-studio');
const TIZEN = join(TIZEN_STUDIO, 'tools', 'ide', 'bin', 'tizen');
const SDB = join(TIZEN_STUDIO, 'tools', 'sdb');

// --- Paths within the repo ---------------------------------------------------
const DIST = join(REPO, 'dist-selfhost');          // vite --mode selfhost output
const OUT = join(REPO, 'tizen', 'build');          // where the .wgt is written
const CONFIG = join(REPO, 'tizen', 'config.xml');
const ICON = join(REPO, 'tizen', 'icon.png');

function run(cmd, args, opts = {}) {
  console.log(`\n$ ${cmd} ${args.join(' ')}`);
  const r = spawnSync(cmd, args, { stdio: 'inherit', ...opts });
  if (r.error) throw r.error;
  return r.status ?? 0;
}

// Capture stdout/stderr (for connection checks that need to read the result).
function capture(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  return { status: r.status ?? 0, out: `${r.stdout || ''}${r.stderr || ''}` };
}

function requireTool(path, label) {
  if (!existsSync(path)) {
    console.error(`\n${label} not found at ${path}.`);
    console.error('Set TIZEN_STUDIO to your Tizen Studio folder and retry.');
    process.exit(1);
  }
}

function doPackage() {
  requireTool(TIZEN, 'tizen CLI');
  if (!existsSync(join(DIST, 'web-tuner.html'))) {
    console.error(`\nBuild output missing: ${DIST}/web-tuner.html`);
    console.error('Run "npm run build:selfhost" first (tv:package does this for you).');
    process.exit(1);
  }
  // Stage the Tizen manifest + icon alongside the built web content, then sign.
  copyFileSync(CONFIG, join(DIST, 'config.xml'));
  copyFileSync(ICON, join(DIST, 'icon.png'));
  // The weather channel's poster on the TV (tizen/assets/CREDITS.md).
  copyFileSync(join(REPO, 'tizen', 'assets', 'weather-poster.jpg'), join(DIST, 'weather-poster.jpg'));
  // Optional per-household defaults (for now a weather place), kept out of git in tizen/local/.
  // They go into this package's copy of the page only, as window.NOSTALGEX_TV_DEFAULTS.
  const LOCAL = join(REPO, 'tizen', 'local', 'defaults.json');
  if (existsSync(LOCAL)) {
    const defaults = JSON.stringify(JSON.parse(readFileSync(LOCAL, 'utf8'))).replace(/</g, '\\u003c');
    // web-tuner.html (the app's start page) moves on to plex-tuner.html, so both pages carry them.
    for (const name of ['web-tuner.html', 'plex-tuner.html']) {
      const page = join(DIST, name);
      if (!existsSync(page)) continue;
      const html = readFileSync(page, 'utf8');
      if (html.includes('NOSTALGEX_TV_DEFAULTS=')) continue;
      writeFileSync(page, html.replace('<head>', `<head><script>window.NOSTALGEX_TV_DEFAULTS=${defaults};</script>`));
      console.log(`Added the local TV defaults to ${name}`);
    }
  }
  mkdirSync(OUT, { recursive: true });
  // Clear old .wgt files so the freshly built one is the only one here. Without this a
  // stale wgt from a previous app <name> lingers and the install step picks it up.
  for (const f of readdirSync(OUT)) if (f.endsWith('.wgt')) rmSync(join(OUT, f));
  const status = run(TIZEN, ['package', '-t', 'wgt', '-s', PROFILE, '-o', OUT, '--', DIST]);
  if (status !== 0) process.exit(status);
  // tizen names the .wgt after the app's <name> (e.g. "Sam's TV Guide.wgt"), which changes
  // whenever we rename the app. Copy whatever it just produced to the stable WGT name so
  // `tizen install -n <WGT>` always targets this fresh build.
  const produced = readdirSync(OUT)
    .filter(f => f.endsWith('.wgt') && f !== WGT)
    .map(f => ({ f, t: statSync(join(OUT, f)).mtimeMs }))
    .sort((a, b) => b.t - a.t)[0];
  if (produced) copyFileSync(join(OUT, produced.f), join(OUT, WGT));
  console.log(`\nPackaged and signed (profile ${PROFILE}): ${join(OUT, WGT)}`);
}

// Connect to the TV over sdb. Returns true on success. On refusal, prints the
// power-cycle guidance the project rules require and returns false.
function connect() {
  requireTool(SDB, 'sdb');
  const { out } = capture(SDB, ['connect', TV]);
  console.log(out.trim());
  const ok = /connected to|already connected/i.test(out) && !/failed to connect|refused|unable/i.test(out);
  if (!ok) {
    console.error('\n--- TV connection refused -----------------------------------');
    console.error(`Could not reach the Frame at ${TV}.`);
    console.error('Switch the Frame off at the wall for 10 seconds, turn it back on,');
    console.error('make sure Developer Mode is still on, then retry this once.');
    console.error('-------------------------------------------------------------');
  }
  return ok;
}

// The Tizen CLI's -t wants the device NAME as `sdb devices` prints it (3rd
// column), not the host:port serial. Resolve it so this works at any IP.
function targetName() {
  const { out } = capture(SDB, ['devices']);
  for (const line of out.split('\n')) {
    if (line.includes(TV)) {
      const parts = line.trim().split(/\s+/);
      const name = parts[parts.length - 1];
      if (name && name !== 'device') return name;
    }
  }
  return TV;
}

function doInstall() {
  requireTool(TIZEN, 'tizen CLI');
  if (!connect()) process.exit(2);
  const status = run(TIZEN, ['install', '-n', WGT, '-t', targetName(), '--', OUT]);
  if (status !== 0) process.exit(status);
}

function doLaunch() {
  requireTool(SDB, 'sdb');
  if (!connect()) process.exit(2);
  // sdb's app launcher is the reliable path on Tizen TV; `tizen run` is only a
  // fallback (its flag form varies by CLI version and errors on this one).
  const status = run(SDB, ['-s', TV, 'shell', '0', 'was_execute', APP_ID]);
  if (status !== 0) {
    console.log('\nsdb launch failed; trying tizen run…');
    run(TIZEN, ['run', '-p', PKG_ID, '-t', targetName()]);
  }
}

const cmd = process.argv[2];
switch (cmd) {
  case 'package': doPackage(); break;
  case 'install': doInstall(); break;
  case 'launch': doLaunch(); break;
  default:
    console.error('Usage: node tizen/scripts/tizen-tv.mjs <package|install|launch>');
    process.exit(1);
}
