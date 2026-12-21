# Layout check in CI: icons level, words whole, nothing cut off  (#19)
Status: done · Area: design

## Goal
The same layout slips keep reaching Koze's phone: icons not level with their neighbours, icons poking out of their
box, words split across lines, buttons cut off. A browser check now visits every page in every language at phone
widths on each PR and fails CI when it sees one, so they are caught before a guest does.
As Koze, I want these slips caught automatically, so that I stop finding them by hand.

## In plain words
A small script opens the real site in Chrome (no window, run by GitHub), goes through every screen in English,
Dutch and French at two phone widths, measures where things are drawn, and lists anything crooked. If the list
isn't empty, the PR can't be merged. A *skill* is a written checklist Claude follows; this one says how to run the
check and fix what it finds.

## Acceptance criteria
1. [x] `node tools/ui-check.mjs` starts the site and headless Chrome itself (no npm packages), visits deck, Matches
       (with likes), All, bar set, every drink and every step and the Cheers screen, in en/nl/fr at 320×640 and 390×844.
2. [x] It reports: icons side by side whose drawings aren't level; an icon whose drawing sits off-centre in its own
       box; an icon sticking out of the box around it; a word split across two lines (hyphens excepted); text or
       buttons past the screen edge; a button or link not fully visible on the page.
3. [x] It exits non-zero with a readable list (page, language, width, what) and runs in CI on every PR.
4. [x] Every finding on the current site is fixed, including the big/small cup on the bar set page.
5. [x] Skill `ui-check` explains when to run it, how to read findings and the usual fixes; `spec-close` and the
       `reviewer` agent point to it for UI changes.

## Affected files
- new `tools/ui-check.mjs`, new `tools/ui-sweep.js`, new `.claude/skills/ui-check/SKILL.md`
- `.github/workflows/ci.yml`, `.claude/skills/spec-close/SKILL.md`, `.claude/agents/reviewer.md`
- `site/img/icons.svg`, `site/css/*.css` for the fixes

## Out of scope
- Colour contrast, visual taste, desktop-only layouts (desktop uses the same column).

## Reviews
- Reviewer: criteria 1, 4, 5 met, 2 partly (no neighbour-level comparison); 3 works but had no timeout or error
  cleanup (CI hang risk). Fixed: 5-minute global timeout + CI `timeout-minutes: 10`, Chrome killed on every exit path,
  server decode inside try (and file read before the 200 header); neighbour check added (same-size icons in one row
  must be level within 1px; proven on the old cups: "i-j-big and i-j-small side by side are 5px out of level");
  visible aria-hidden text (search hint, step dots) now checked. Left: a button inside a scrolling box would be a
  false positive (none exist).

## Notes
- Decisions (Claude): Chrome DevTools protocol over Node's built-in WebSocket instead of Playwright, to keep the
  "no npm packages" rule; the check is a separate CI step (it needs Chrome) rather than part of `node --test`.

## Manual check
- Run `node tools/ui-check.mjs` → "0 findings"; break an icon on purpose → it fails naming the page.
- Found and fixed by the check: every icon centred in its viewBox (big/small cup 18 units apart, coupe 16 low, flute
  24 right, others 4–8); ingredient lists wider than the screen on 6 drinks (nowrap garnish note, unbreakable
  amounts); "1 slices / 1 cuillères" (59 ingredients) now singular in all three languages, with a test.
- Manual check done: `node tools/ui-check.mjs` → 0 findings (~90 s); old cup viewBoxes put back → fails naming `#/bar`.
