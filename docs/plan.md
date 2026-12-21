# Christmas cocktail swipe site: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a static EN/NL/FR swipe-deck site of ~125 drinks with one-step-per-screen recipes for Koze's bar set,
live on GitHub Pages before 2026-12-24.

**Architecture:** plain HTML + CSS + native ES modules under `site/`, data in JSON, no build. Pure logic
(language, cup wording, swipe state, routing, search) lives in small modules that Node's built-in test runner
tests directly; DOM modules are checked by hand at phone and laptop width.

**Tech stack:** HTML, CSS, JS ES modules, Node 22 `node:test` (CI only), GitHub Actions + Pages, `cwebp`
(local, photos).

**Spec:** [`docs/design.md`](design.md). Each part below = one GitHub issue + one spec in `docs/specs/`
(the spec holds acceptance criteria and links back here; it doesn't repeat the tasks).

## Global constraints
- Every `site/**/*.{js,css,html}` file ≤ 200 lines (CI-enforced). Split by job, never squeeze.
- No npm packages, no bundler, no third-party scripts, fonts or icons from a CDN. Everything self-hosted.
- Languages exactly `en`, `nl`, `fr`; every user-facing string comes from `site/data/ui.json`.
- Jigger default `{ "small": 25, "big": 50 }` in `site/data/settings.json`.
- Colours: paper `#FFF0F7`, plum `#2A1438`, pink `#FF3D8B`; pastels mint `#A8F0D1`, peach `#FFC49B`,
  gum `#FFB3D9`, lemon `#FFF08A`, sky `#B8E3FF`, lilac `#D7C4FF`. Fonts *Bagel Fat One* (headlines),
  *Figtree* (body).
- Photos: CC BY / CC BY-SA / CC0 only; 480 w + 960 w WebP; credit + licence link under the photo.
- No personal data, no copied text. Commits without any Claude attribution. All changes via PR.

## Review focus
1. **Phone back button / reload mid-recipe** (`#/d/<id>/3` opened cold): lands on step 3 of that drink, not a
   blank screen. Test: `parse('#/d/margarita/3')` in Task 1.3; manual cold-load check in Task 2.2.
2. **Unknown id in a shared link** (`#/d/nope`): falls back to the deck. Test in Task 2.1 manual check +
   `parse` returns the id, `main.js` treats a missing drink as deck.
3. **Swiped every card**: the deck shows the end screen with "second chance", never an empty stack.
   Test: `secondChance` in Task 1.3; manual in Task 1.4.
4. **Corrupt or old localStorage** (`cc:v1` holds junk): app starts fresh instead of crashing.
   Test: `load()` with a bad value in Task 1.3.
5. **Search with accents/case/extra spaces** (`"  Crème "`): matches like `"creme"`. Test in Task 3.1.

---

## Part 1: shell, deck, deploy (issue: "Shell + swipe deck live on Pages")

### Task 1.1: data + checks in CI
**Files:** create `site/data/{settings,ui,ingredients,drinks}.json`, `tools/check.test.mjs`;
modify `.github/workflows/ci.yml`.
**Interfaces — produces:** the JSON shapes in design.md § Data. `ui.json` = `{ "en": {key: text}, "nl": …, "fr": … }`
with keys incl. `like, pass, undo, deck, matches, all, search, letsMake, next, back, cheers, endTitle,
secondChance, credit, ibaMore, notFound, cup.big, cup.small, cup.half, cup.spoon`.
- [ ] Write `tools/check.test.mjs` with tests: `files ≤ 200 lines`, `ids unique`, `every drink has en/nl/fr
      name, bio, steps`, `step counts equal across languages`, `ingredient keys exist in ingredients.json`,
      `{tokens} are numbers`, `photo has author, licence, source and both webp files`.
- [ ] Run `node --test` → FAIL (no data yet).
- [ ] Add 5 sample drinks (Mojito, Margarita, Aperol Spritz, Espresso Martini, Virgin Mojito), their
      ingredients, all ui strings in 3 languages. `photo: null` for now.
- [ ] Run `node --test` → PASS. CI step: `actions/setup-node@v4` (node 22) then `node --test`.

### Task 1.2: language + cup wording (`site/js/i18n.js`)
**Interfaces — produces:**
- `pickLang(saved: string|null, navLangs: string[]): 'en'|'nl'|'fr'`: saved if valid, else first nav language
  whose 2-letter prefix is supported, else `'en'`.
- `cups(ml: number, jigger: {small,big}, w: {big,small,half,spoon}): string`
- `fill(text: string, jigger, w): string`: replaces every `{n}` with `cups(n, …)`.
- `t(key: string): string` after `setStrings(ui: object, lang: string)`; a missing key returns the key.
- [ ] Tests in `tools/logic.test.mjs` (jigger 25/50, words big/small/½/bar spoon):
      `cups(50)="big cup (≈50 ml)"`, `cups(25)="small cup (≈25 ml)"`, `cups(75)="big cup + small cup (≈75 ml)"`,
      `cups(15)="½ small cup (≈15 ml)"`, `cups(60)="big cup + ½ small cup (≈60 ml)"`,
      `cups(100)="2× big cup (≈100 ml)"`, `cups(5)="1× bar spoon (≈5 ml)"`, `cups(10)="2× bar spoon (≈10 ml)"`;
      `fill("Add {50}.")="Add big cup (≈50 ml)."`; `pickLang(null,["fr-BE"])="fr"`, `pickLang("nl",["en"])="nl"`,
      `pickLang("de",["de-DE"])="en"`.
- [ ] Run → FAIL. Implement. Run → PASS.
      Algorithm (not determined by tests alone): ml ≤ 10 → `round(ml/5)` (min 1) bar spoons. Otherwise try
      every big 0–4 × small 0–1 × half-small 0–1, pick the smallest |diff|, ties → fewest pours; count > 1 is
      written `n× `, parts joined with ` + `.

### Task 1.3: swipe state + routes (`site/js/store.js`, `site/js/router.js`)
**Interfaces — produces:** state `{ swipes: [{id, like: boolean}], lang: string|null }`.
- `load(): State` (key `cc:v1`; missing/invalid → `{swipes:[], lang:null}`), `save(s: State): void`
- `swipe(s, id, like): State`, `undo(s): State`, `secondChance(s): State` (drops all `like:false`),
  `liked(s): string[]` (newest first), `passed(s): string[]`, `remaining(drinks, s): Drink[]` (file order)
- `parse(hash): {view:'deck'} | {view:'drink', id} | {view:'step', id, n} | {view:'matches'} | {view:'all', q}`
- [ ] Tests: swipe/undo round-trip; `secondChance` keeps likes; `remaining` skips swiped; `load()` with
      `localStorage` stub holding `"{bad"` → fresh state; `parse('')`, `parse('#/d/margarita')`,
      `parse('#/d/margarita/3')` → `{view:'step', id:'margarita', n:3}`, `parse('#/search/gin%20lime')` →
      `{view:'all', q:'gin lime'}`, `parse('#/zzz')` → deck.
- [ ] FAIL → implement → PASS.

### Task 1.4: deck screen (`site/index.html`, `site/css/base.css`, `site/css/deck.css`, `site/js/deck.js`, `site/js/main.js`)
**Interfaces — consumes:** 1.2, 1.3. **Produces:** `renderDeck(root, drinks, state, on: {swipe(id, like), undo(), open(id)})`.
`main.js` loads JSON, holds state, `render()` on `hashchange`.
- [ ] Self-host fonts (`site/fonts/*.woff2`, OFL) and the Phosphor SVG sprite (icons listed in mockups README).
- [ ] Column max 480 px centred; header: logo, language pill, tabs Deck/Matches/All.
- [ ] Fanned stack of 3; pointer-event drag (threshold ~⅓ card width) + buttons ×/♥/↩ + keys ←/→/Enter.
      Reduced motion → fade. End of deck → end screen with "second chance".
- [ ] Manual check (Playwright, 390×844 and 1280×800): swipe both ways, undo, reload keeps swipes, switch
      language, end screen. Screenshots to `.playwright-mcp/`.

### Task 1.5: deploy
**Files:** create `.github/workflows/pages.yml` (push to main → `actions/upload-pages-artifact` path `site` →
`actions/deploy-pages`). Enable Pages with build type "workflow" via `gh api`.
- [ ] After merge: `https://massirr.github.io/christmas-cocktails/` returns 200 and shows the deck.

## Part 2: profile + recipe (issue: "Tap a card to see it and make it step by step")

### Task 2.1: profile (`site/js/profile.js`, `site/css/screens.css`)
**Produces:** `renderProfile(root, drink, ctx)`, ctx = `{ lang, jigger, words, ingName(key) }`.
- [ ] Overlay with photo (`srcset` 480w/960w, `sizes="(min-width: 520px) 480px, 100vw"`, `aspect-ratio`,
      `loading="lazy"`) + credit line, or the line glass; bio; ingredient list with `cups()`; tools; "Let's make
      it" → `#/d/<id>/1`; IBA link when `drink.iba`. Esc / back closes. Unknown id → deck.
- [ ] Add one Commons photo to a sample drink to exercise srcset + credit (fetch + `cwebp -q 72 -resize W 0`).

### Task 2.2: recipe (`site/js/recipe.js`)
**Produces:** `renderStep(root, drink, n, ctx)`.
- [ ] One step per screen through `fill()`, step dots, Back/Next, last step → "Cheers" + back to deck.
- [ ] Manual: cold-load `#/d/margarita/3` lands on step 3; phone back walks steps back.

## Part 3: Matches, All, search (issue: "Find drinks again: Matches, All and search")

### Task 3.1: search (`site/js/search.js`)
**Produces:** `norm(s): string` (NFD, strip marks, lowercase, trim, collapse spaces);
`search(drinks, ingNames: {key:{en,nl,fr}}, q): Drink[]`: every word must hit a name (3 pts), ingredient
name (2) or bio (1), any language; sorted by score desc, ties in file order; empty q → `[]`.
- [ ] Tests: `norm("  Crème  ")="creme"`; "gin lime" needs both; name hit outranks bio hit; "zzz" → `[]`.
- [ ] FAIL → implement → PASS.

### Task 3.2: lists (`site/js/lists.js`)
**Produces:** `renderMatches(root, drinks, state, ctx)`, `renderAll(root, drinks, state, q, ctx)`.
- [ ] Matches: liked newest first, empty state invites swiping. All: grouped by `base` in order gin, rum, vodka,
      tequila, whisky, brandy, wine, other, mocktail; passed faded; search box writes `#/search/<q>` (no reload
      on each key: `history.replaceState`); results as small cards; ≤ 3 results or none → IBA button
      `https://iba-world.com/?s=<q>`.

## Part 4: all the drinks (issue: "All the drinks, in three languages")

### Task 4.1: content pull (`tools/fetch-content.mjs`, local only)
- [x] For a list of IBA slugs: fetch the IBA page → ingredients + ml + garnish; fetch the Wikipedia lead image
      + Commons licence/author (extmetadata). Write a draft JSON to the scratchpad; download + `cwebp` photos
      into `site/img/drinks/<id>-480.webp` / `-960.webp`. Skip non-CC licences.

### Task 4.2+: batches of ~25 drinks
- [x] Order: best-known first (Mojito, Margarita, Aperol Spritz, Hugo Spritz, Gin & Tonic, Espresso Martini,
      Negroni, Cosmopolitan, Piña Colada, Moscow Mule, Daiquiri, Caipirinha, Paloma, Whiskey Sour, Old
      Fashioned, Cuba Libre, Mimosa, French 75, Tequila Sunrise, Sex on the Beach, Long Island, Bellini,
      Kir, Pornstar Martini, Bramble), then the rest of IBA; a mocktail about every 5th.
- [x] Each batch: write en/nl/fr name, bio, steps (tool rules in design.md § Data), `node --test` green, PR,
      merge. Each batch is live after merge.

## Part 5: party prep (issue: "QR code and final phone check")
- [x] QR PNG for the live URL (Python `qrcode` in a scratch venv, or an online-free method), saved for Koze to
      print, not deployed. Final check on a real phone via Pages URL.
