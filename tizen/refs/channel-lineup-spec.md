# Sam's TV Guide — Channel Lineup Spec (v1 for review)

Built from the **actual library**: 125 movies + 17 shows (245 episodes) on the NAS. Modern, adult, prestige + arthouse + Marvel. A title can live on **multiple channels** (that's intended). Dates: 2026-12-08.

---

## How the system works (agreed)

- **Pool + Schedule.** Each channel = a *pool* of eligible titles + a *daily schedule* the app rebuilds every day.
- **Families with variations** (like FX / FX2). A family shares a **core** of titles across its variants, but each variant carries **different deep cuts** and runs on an **offset schedule**. So you catch different things at different times, and no title is stuck in one daily slot.
- **No simultaneous airing** of the same title on two channels at once (schedules stagger shared titles).
- **No dayparting** — one theme per channel number, all day.
- **TV = in order.** Serialized shows play episodes in sequence (resume where left off); variants just *start at different points in the day* so you land on different episodes. No shuffle/syndication.
- **Seasonal channels rotate in/out** by date (Halloween in Oct, Christmas in Nov–Dec, hidden otherwise).
- **Two build methods:**
  - **Rule-based** (auto-fills as you add media): plain genre/decade/year channels.
  - **Plex Collection–based** (you curate once in Plex, app mirrors it): every *taste* channel + anything that crosses studios/genres. The app has no language/director metadata, so "international," "auteur," "superhero," etc. must be Collections.

---

## Keeping it up to date (when you add a movie or show)

The app rebuilds every channel's schedule **daily** from whatever's in Plex, so new media flows in on its own — the only question is *which kind* of channel catches it:

- **Genre / decade channels (rule-based)** — nothing to do. Add the title to Plex; if it matches the rule (e.g. Drama, or year < 2000) it appears on that channel the next day. Automatic.
- **Taste channels (Plex Collection–based)** — add the title to that channel's **Collection** in the Plex app (open the movie → Add to Collection → e.g. "Auteur"). Next daily rebuild, it's on the channel. One drag, no code, no repackage/sideload.

Rule of thumb: broad genre stuff is hands-off; the hand-picked channels (Auteur, Marvel, World, Indie, Documentary…) are a 5-second add in Plex. Down the line I can build a tiny "channel admin" screen so you never touch Plex Collections directly — but the Collection method works today.

---

## DEEP CHANNELS (get 2 variations each, with crossover)

### PRESTIGE  ·  PRESTIGE 2   — method: Rule (genre: Drama) + Collection for edge cases
**Shared core:** Oppenheimer · Moonlight · There Will Be Blood
**Pool:** The Master, Phantom Thread, The Tree of Life, Silence, The Florida Project, Inglourious Basterds, Sinners, Remember the Titans, Train Dreams, Mother Mary, The Assassination of Jesse James, American Fiction
*PRESTIGE leans "big/awards," PRESTIGE 2 leans "quieter/indie-adjacent." PTA & Tarantino titles also appear on AUTEUR.*

### MARVEL & SUPERHERO  ·  SUPERHERO 2   — method: Collection (crosses studios)
**Shared core:** Iron Man · The Avengers · Into the Spider-Verse · (Loki, the series, in order)
**Variant A (MCU/Avengers):** Captain America ×3, Infinity War, Endgame, Black Panther, Shang-Chi
**Variant B (everyone else):** The Batman, Logan, X-Men: First Class, X-Men: Days of Future Past, The Amazing Spider-Man, Deadpool & Wolverine, Across the Spider-Verse, Spider-Man: Brand New Day

*International used to sit here as a 2-variation family; you chose to split it three ways instead, so it now has its own section below.*

### CLASSICS   — method: Rule (year < 2000) + Collection to keep it "the famous ones"
The Godfather I & II, GoodFellas, Pulp Fiction, Dog Day Afternoon, The French Connection, Lawrence of Arabia, Bonnie and Clyde, The Talented Mr. Ripley, Manhattan
*(Could add a 2nd variant later; moderate depth.)*

---

## INTERNATIONAL (three channels — method: Collection, no language tags in the app)

Your choice: split by era + region.

- **WORLD CLASSICS** (~4): High and Low, Bridge on the River Kwai, Crouching Tiger Hidden Dragon, Black Narcissus
- **WORLD MODERN / INDIE** (~6): Drive My Car, Burning, Amélie, Your Name, The Scent of Green Papaya, Three Seasons
- **INDIAN CINEMA** (8): the Satyajit Ray *Apu* trilogy (Pather Panchali, Aparajito, The World of Apu), Dil Chahta Hai, Munna Bhai M.B.B.S., Maqbool, Omkara, Jaane Bhi Do Yaaro

*Crossover: the Apu trilogy is also eligible for World Classics. Amélie also airs on Comedy, Your Name on Animated, Crouching Tiger on Action & Adventure. Minari is a US film (Korean-language), so it's left off International. World Classics and World Modern run thin for now — they fill as you add titles, and Indian (8) could grow into its own 2-variation family later.*

---

## NOVELTY / CURATED CHANNELS (single numbers, built as Plex Collections)

- **AUTEUR** (Tarantino, PTA, Kubrick): The Hateful Eight, Inglourious Basterds, There Will Be Blood, The Master, Phantom Thread, One Battle After Another, Barry Lyndon
- **INDIE**: Burning, First Reformed, One Battle After Another, The Florida Project
- **BIG-BUDGET ARTHOUSE**: Dune, Dune: Part Two, Godzilla Minus One, Ex Machina, Children of Men, Bugonia
- **ACTION & ADVENTURE** (absorbs the old "Popcorn / punches above its weight" crowd-pleasers): Casino Royale, Top Gun: Maverick, Men in Black, Point Break, Edge of Tomorrow, Warfare, Society of the Snow, Crouching Tiger, The Fall Guy  *(Logan, X-Men: First Class, The Batman pulled out — they live only on the Superhero family now)*
- **ROM-COMS**: When Harry Met Sally…, Pretty Woman, You've Got Mail
- **CLASSIC COMEDIES**: The Naked Gun  *(thin — 1 so far)*
- **UNDERRATED CLASSICS** (lesser-known): Quiz Show  *(thin — tentative)*
- **ANIMATED**: Into the Spider-Verse, Across the Spider-Verse, Atlantis: The Lost Empire, Toy Story 5, (Your Name)
- **CRIME** (films): American Psycho, Mulholland Drive, Sicario  *(thin)*
- **COMEDY** (films): The Big Short, The Death of Stalin, The Nice Guys, Dìdi, The Fall Guy, Amélie, Bo Burnham: Inside
- **DOCUMENTARY** (small for now — you'll add to it): Grizzly Man, I Am Not Your Negro

---

## TV CHANNELS (play in order)

- **CRIME TV**: Breaking Bad · Better Call Saul · Fargo
- **COMEDY TV**: Reservation Dogs · Veep · Master of None
- **PRESTIGE TV**: Succession, John Adams
- **NATHAN FIELDER**: The Rehearsal · The Curse
- **SHŌGUN + MIDNIGHT DINER** (one channel, paired)
- *Loki* → folds into MARVEL family · *Miami Vice*, *Show Me a Hero* → ignored for now

---

## SEASONAL (rotate in/out by date)

- **HOLIDAY KIDS** ("25 Days of Christmas"): Home Alone 1 & 2, The Muppet Christmas Carol, The Polar Express, Elf *(shared)*
- **ADULT CHRISTMAS**: Elf *(shared)*, Love Actually, The Holdovers
- **HALLOWEEN**: *(only ~2 horror titles — probably too thin to bother; flag)*

---

## DELETE / UNDECIDED

- **Delete:** Tropic Thunder
- **Placed this round:** Bo Burnham: Inside → Comedy · Barry Lyndon → Auteur · Grizzly Man + I Am Not Your Negro → Documentary · John Adams → Prestige TV · The Assassination of Jesse James → Prestige (quiet variant)
- **Nothing open** — International is settled (three channels: World Classics, World Modern/Indie, Indian Cinema). The spec is ready to build.

---

## Reality check (honest)

This is ~20 movie channels + 6 TV channels for a 125-film / 17-show library. The **deep** ones (Prestige, Superhero, World, Classics) justify variations; many **novelty** ones are 3–5 titles and will repeat heavily — which is fine *as novelty channels* but worth knowing. If it feels like too many, the easy trim is to drop the thinnest (Classic Comedies, Underrated Classics, Crime-films) and let those titles live on their overlap channels.

## Visual (separate, already in progress)

Navy + amber palette is already on the TV. Once this lineup is set, **color-by-type** will color each row by its family (not per-channel), rows get bigger, and corners rounder. Fun per-channel names + typefaces = later.
