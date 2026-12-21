# Shell + swipe deck live on Pages  (#2)
Status: done · Area: deck

## Goal
A guest opens the site, sees the deck in their phone's language, and swipes drinks left or right.
As a guest, I want to swipe through drinks like a dating app, so that picking a drink feels like a game.
Tasks: Part 1 of [`docs/plan.md`](../plan.md). Design: [`docs/design.md`](../design.md).

## In plain words
The first working version: the look, the language switch, the swipe deck with undo, and the site going live.
"localStorage" = a small notebook inside the guest's own browser, where their likes are kept. Nothing is sent anywhere.

## Acceptance criteria
1. [x] Given a first visit on a French phone, the site opens in French; the EN/NL/FR switch changes every label and card.
2. [x] Given the deck, swiping right (drag, heart button or → key) likes the top card; left (drag, × or ←) passes it.
3. [x] Undo brings the last swiped card back; it's disabled when nothing was swiped.
4. [x] Likes, passes and language survive a reload; junk in localStorage doesn't break the page.
5. [x] After the last card: an end screen offers a second chance for passed cards and a link to Matches.
6. [x] On a laptop the app is a centred column; on a 360–430 px phone nothing overflows or wraps badly.
7. [x] `node --test` checks the data, the cup wording and the 200-line limit, and runs in CI.
8. [x] Merging to `main` deploys `site/` to https://massirr.github.io/christmas-cocktails/.

## Affected files
- `site/index.html`, `site/css/{base,deck}.css`, `site/js/{main,deck,dom,i18n,store,router}.js`
- `site/data/{drinks,ingredients,ui,settings}.json`, `site/fonts/`, `site/img/icons.svg`
- `tools/{check,logic}.test.mjs`, `.github/workflows/{ci,pages}.yml`

## Out of scope
- Profile, recipe screens (#3), Matches/All/search (#4), the full drink list (#5).

## Reviews
- Reviewer: no safety or server issues; fixed tab names ≤370 px, undo during fly-out, sideways scroll, data-load error, stale swipes, pointercancel. Left: tap-to-open shows the deck until #3; noscript text English only.

## Notes
- Decisions (Koze): fonts and icons self-hosted; files ≤ 200 lines; desktop = centred column.
- Decisions (Claude): site name "Shaken & Smitten"; deck order = order in `drinks.json`; WebP photos.

## Manual check
- `cd site && python3 -m http.server` → open at 390×844 → swipe both ways, undo, reload, switch to FR,
  swipe to the end, second chance. Repeat at 1280×800.
