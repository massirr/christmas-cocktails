# Design: Christmas cocktail swipe site

Status: approved by Koze · 2026-12-21 · deadline: live before 2026-12-24 evening
Mockups and what was decided on each: [`docs/mockups/README.md`](mockups/README.md).

## Why

Koze hosts a Christmas gathering (24–25 Dec 2026) and owns a 6-piece bar set. Guests don't know what's
possible or how to make it. The site turns "what should I drink?" into a game: open it on your phone, swipe
through drinks like a dating app, tap one you like, and get walked through making it with the tools that
are on the table. Inspiration: the *De Cocktail Box* card deck (52 recipe cards), but nothing is copied from it.

**Success** = a guest who has never made a cocktail picks one and makes it without asking Koze, in their own
language (EN, NL or FR).

## Goals
- Swipe deck of ~125 drinks: the IBA official list (~100) + popular extras (Gin & Tonic, Hugo Spritz, …)
  + ~20 mocktails.
- Every drink is in the deck; the guest decides from the profile whether they have the bottles (Koze).
- Search (Koze): type a bottle ("gin"), a drink ("negroni") or a taste ("sweet coffee") and matching
  cards show up. Nothing found → a link to the same search on the IBA site. By default people just swipe.
- Likes, passes and the chosen language survive a reload (kept on the phone).
- Recipe one step per screen, written for Koze's tools, amounts in jigger cups.
- Works on phone first, still looks right on a laptop.

## Non-goals
- Accounts, a database, a server, sharing likes between guests, ratings, search, analytics, offline mode.
- An age gate (private party).
- A host bottle list or "can I make it?" filter (Koze: guests judge from the recipe what they have).
- Any drink content beyond what's needed to make it (no history essays).

## Anti-goals (failure even if it works)
- Looks like it was made for one person (it's a general party site; no names, no private jokes).
- Slow on a phone on the party wifi (big photos, heavy scripts).
- Text or photos copied from *De Cocktail Box*, IBA or anywhere else without a licence.
- Code files so long that Koze can't read one in a sitting.

## Constraints (hard)
- Static files only, deployed by GitHub Actions to GitHub Pages from `main`. Public repo.
- Everything lands through a PR; CI (`check`) must be green; Claude merges.
- No third-party scripts or trackers. Fonts and icons are self-hosted.
- **Small files (Koze):** every `.js` / `.css` / `.html` file stays **≤ 200 lines**; CI fails above that.
  Code is split by job into ES modules that `main.js` imports. No build step, no bundler, no npm packages.
- **Desktop (Koze):** images resize themselves; the app must look right from 360 px phones to wide laptops.

## Approaches considered
| | Approach | Trade-off | |
|---|---|---|---|
| **A** | Plain HTML/CSS/JS ES modules + JSON data, no build | No type safety; a data check script covers it | **Picked (Koze)**: fewest moving parts, nothing to break on deploy day |
| B | Vite + TypeScript | Types catch data mistakes earlier, but adds a build and tooling | Rejected: tooling cost for a 2-screen app |
| C | React / Svelte / Astro | Most code and upkeep | Rejected: overkill 3 days before the party |

## What the guest sees (decided with Koze, see mockups)

**Look** (style A, "Bubbly"): pastel neo-brutalism. Pink paper background `#FFF0F7`, plum `#2A1438` outlines
with hard offset shadows, hot pink `#FF3D8B` for like and main buttons. Each card is the colour of its drink
(pastels: mint `#A8F0D1`, peach `#FFC49B`, gum `#FFB3D9`, lemon `#FFF08A`, sky `#B8E3FF`, lilac `#D7C4FF`).
Fanned card stack, chunky round buttons. Headlines *Bagel Fat One*, body *Figtree* (both OFL, self-hosted).

**Icons**: Phosphor (MIT), inlined as one SVG sprite in `index.html`. Bold for buttons and hints, Duotone line
glasses for drink art. Coupe and rocks glass are drawn in the same style. No emoji in the UI.

**Screens and flow** (approved):
1. **Language**: first visit picks from the phone's language (nl / fr / else en); the ☰ menu switches (English / Nederlands / Français, #15).
2. **Deck** (`#/`): fanned stack. Swipe right / heart = like, left / × = pass, ↩ = undo the last swipe.
   Each button has its word underneath (Undo / Pass / Like, #15).
   Card shows line glass on drink colour, name, one-line bio, 2–3 hint chips (strength, taste, time).
3. **Profile** (`#/d/<id>`): opens over the deck when a card is tapped. Photo (if any) with its credit behind a small ⓘ (#15), bio,
   ingredients with cup amounts, tools needed, "Let's make it" button, IBA link for IBA drinks
   (`https://iba-world.com/iba-cocktail/<slug>/`).
4. **Recipe** (`#/d/<id>/<n>`): one step per screen, written as a short list (one action per line, amounts
   as white chips with the jigger drawing, #15), next / back, step dots. Last screen: "Cheers".
5. **Matches** (`#/matches`): liked drinks, newest first. Tap → profile; the × on a tile removes it (#15).
6. **All** (`#/all`): every drink grouped by base bottle (gin, rum, vodka, tequila, whisky, brandy,
   wine & bubbles, other, mocktails). Passed ones faded; tap → profile.
7. **End of deck**: "second chance": deal the passed cards again, or go to Matches.
8. **Search** (`#/search/<words>`, Koze): a search box at the top of All (my call: All is already "find a
   drink", so no extra tab). Results show as the same small cards as All, tap → profile.
   - Matches drink names (all 3 languages), ingredient names (all 3 languages) and the bio. Every word
     must match something ("gin lime" → drinks with both); accents and case ignored ("creme" finds "crème").
   - Ranked: name hits first, then ingredient hits, then bio hits.
   - No results: "Not in our deck" + a button to `https://iba-world.com/?s=<words>` (IBA's own search, checked
     to work). Shown under the results too when there are only a few.
9. **Navigation** (#15, Koze): the site name and a ☰ Menu button (with the Matches count) in a header that sticks
   to the top. The menu opens as a card over the page: Swipe, Matches, All, Your bar set, then the three languages.
   A choice, Esc or a tap outside closes it. Nothing pinned to the bottom (#13: it looked like a phone app).
10. **Bar set** (`#/bar`, #13): the jigger, bar spoon, shaker and muddler drawn large with one line each. Every amount
   shows a small jigger drawing with the side to fill in pink (or a bar spoon); profile tools and each step link here.

Hash routes mean the phone's back button and shared links work.

**Christmas trees** (#22): pastel trees drift down behind every page like snow (slow fall, sway, slight rock, no
spin) on a fixed layer; scrolling moves them slower than the page (parallax, bigger trees more). Taps go through them;
with "reduce motion" they stand still. On desktop they float on the pink page around the card. `js/trees.js`.

**Fresh files** (#15): every CSS/JS/sprite URL carries `?v=dev`; the deploy replaces it with the commit, so a phone
never mixes an old cached file with a new page. Data is fetched with `cache: 'no-cache'`.

**Desktop** (Koze): the app is a centred column (max ~480 px) on the pink background. Mouse drag swipes like
touch (pointer events, same code). Keyboard: ← pass, → like, Enter open, Esc close. Photos use
`srcset` with two widths (480 and 960 px) + `sizes`, fixed `aspect-ratio`, `object-fit: cover`,
`loading="lazy"`, so the browser picks the right file and nothing jumps while loading.

Quality floor: visible keyboard focus, `prefers-reduced-motion` turns the fly-off animation into a fade,
tap targets ≥ 44 px, text contrast AA on every pastel.

## Data

**`site/data/settings.json`**: the one file Koze may edit on GitHub (a PR to `main` redeploys).
```json
{ "jigger": { "small": 25, "big": 50 } }
```
- Jigger sizes are 25/50 ml until Koze measures the real cups (fill with water, count tablespoons = 15 ml).

**`site/data/drinks.json`**: one entry per drink.
```json
{ "id": "margarita", "kind": "cocktail", "base": "tequila", "colour": "lemon", "glass": "coupe",
  "iba": "margarita",
  "ingredients": [ { "key": "tequila", "ml": 50 }, { "key": "triple-sec", "ml": 20 },
                   { "key": "lime", "ml": 15 }, { "key": "salt", "garnish": true } ],
  "tools": ["shaker", "jigger"],
  "name":  { "en": "Margarita", "nl": "Margarita", "fr": "Margarita" },
  "bio":   { "en": "…", "nl": "…", "fr": "…" },
  "steps": { "en": ["Fill the shaker with ice.", "Add tequila: {50}.", "…"], "nl": [...], "fr": [...] },
  "photo": { "file": "margarita", "author": "…", "licence": "CC BY-SA 3.0", "source": "https://commons…" }
}
```
- `{50}` in a step becomes the cup wording in the guest's language: "big cup, full (≈50 ml)".
- `photo` is `null` when there's no free photo (mocktails, Corpse Reviver, Rabo de Galo): the profile shows
  the line glass instead.
- Ingredient display names per language live in **`site/data/ingredients.json`** (`key → {en,nl,fr}`), and UI
  strings in **`site/data/ui.json`**, so a translation fix is one place.

**Where content comes from**
- Quantities and ingredients: IBA recipe pages (facts, not copyrighted text). Extras and mocktails:
  common recipes, quantities cross-checked against two sources.
- Bios and steps: written fresh by Claude in EN, NL, FR, for the Ruhhy set: a 700 ml cobbler shaker
  with the strainer in the lid, an unmarked double jigger, a bar spoon, a muddler, 2 pourers.
  **No separate strainer and no blender**: "shake and strain" = shake with the lid's strainer;
  "fine strain" and "blend" are rewritten (e.g. Piña Colada becomes shaken).
- Syrup and citrus (Koze: "use it if they have it, else fresh"): one step covers both, e.g.
  "Sugar syrup: {20}. No syrup? Stir 2 bar spoons of sugar into 2 bar spoons of warm water first." and
  "Lime juice: {15} (bottled, or ½ a lime squeezed by hand)." A writing rule, no extra data.
  Grenadine, ginger beer etc. are just ingredients: the guest sees them in the profile.
- Glasses (my call): steps name a glass *type* ("a short glass", "a tall glass", "a stemmed glass",
  "a wine glass"), not "coupe" or "highball", so they fit whatever glasses are in the cupboard. The card art
  still draws the classic glass.
- Photos: the Wikipedia/Commons lead photo of each drink, CC BY / CC BY-SA / CC0 only (GFDL-only skipped).
  Resized to 480 and 960 px wide WebP with `cwebp` (~30–70 KB), credit + licence link behind the ⓘ on the photo.
  IBA photos are "all rights reserved": never used, only linked.
- A one-off Node script `tools/fetch-content.mjs` pulls IBA quantities and Commons photo metadata into a
  draft; Claude then writes the language fields. It is run locally, not in CI, and isn't deployed.

## Code layout (Koze: small files, combined in a main)

```
site/                      ← the only folder published to Pages
  index.html               shell + SVG icon sprite
  css/base.css             tokens, fonts, layout column, buttons
  css/deck.css             stack, card, swipe states
  css/screens.css          profile, recipe, lists
  js/main.js               loads data, starts router  (the "main" that combines the rest)
  js/router.js             hash → screen
  js/store.js              localStorage: likes, passes, lang
  js/i18n.js               pick language, t(), cup wording for {ml}
  js/deck.js               stack + pointer/keyboard swiping + undo
  js/profile.js            profile overlay
  js/recipe.js             step-by-step screen
  js/lists.js              Matches, All (grouped by base), search results
  js/bar.js                jigger/spoon drawings next to amounts, step lists, the bar set page
  js/trees.js              background trees: fall, sway, parallax
  js/menu.js               the ☰ menu: open, close on choice / Esc / outside tap
  js/search.js             normalise text, match + rank drinks
  data/*.json, img/drinks/*.webp, fonts/*.woff2
tools/*.test.mjs           CI data, size and logic tests
tools/fetch-content.mjs    one-off content pull (local only)
```
Every file ≤ 200 lines. If one grows past that, it gets split, not squeezed.

## Checks
`tools/check.test.mjs` and `tools/logic.test.mjs` run in the existing CI job `check` (Node's built-in `node:test`, no packages) and fails when:
- any `site/**/*.{js,css,html}` file is over 200 lines;
- a drink lacks `name` / `bio` / `steps` in any of en/nl/fr, or step counts differ between languages;
- an ingredient key isn't in `ingredients.json`, or a `{ml}` token isn't a number;
- a drink has a `photo` without `author`, `licence`, `source`, or the image files are missing;
- `id`s are not unique.
It also unit-tests the cup wording (25/50 jigger: 50 → big full, 25 → small full, 75 → big + small,
15 → "just over half a small cup", etc.) and search (accents, multi-word, ranking).

**Deploy**: `.github/workflows/pages.yml`: on push to `main`, upload `site/` and deploy with the official
Pages actions. Pages source set to "GitHub Actions".

## Build order (each is one issue + spec + PR)
1. **Shell + deck + deploy**: look, language switch, swipe/undo, 5 sample drinks, live on Pages.
2. **Profile + recipe**: tap-to-profile, one step per screen, cup wording, IBA link.
3. **Lists + search**: Matches, All grouped by base, second chance, search with the IBA fallback.
4. **All the drinks**: ~125 drinks × 3 languages, photos + credits, best-known first (my call: Mojito,
   Margarita, Aperol/Hugo Spritz, Gin & Tonic, Espresso Martini, Negroni… then the rest of IBA), mocktails
   spread through. Written in batches so each merged batch is live.
5. **Party prep**: QR code (a PNG for Koze to print; not on the site), final phone check.
If time runs short, 4 ships with fewer drinks rather than late (the best-known ones are done first).

## Left to the builder
Deck order (best-known first, a mocktail about every 5th card), exact swipe threshold and animation feel, card hint chips per drink, colour per drink, how halves of cups
are worded in NL/FR, JSON field order, image quality settings, step wording (within the rules above).
