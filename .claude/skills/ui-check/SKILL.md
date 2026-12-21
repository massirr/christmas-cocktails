---
name: ui-check
description: Layout check for the cocktail site (icons level and inside their boxes, no split words, nothing cut off or past the edge). Use for every change that touches site/css, site/js, site/index.html, icons.svg or UI strings, before the reviewer and before the PR.
---

# UI check

The same slips kept reaching Koze's phone: icons not level with their neighbours, an icon poking out of its white
box, a word split over two lines, Back/Next cut off, a list wider than the screen. `tools/ui-check.mjs` finds them
by measuring the real page in Chrome: every screen (deck, Matches with likes, All, bar set, every drink, every step,
Cheers, the open menu), in en/nl/fr, at 320×640 and 390×844. CI runs it on every PR; a finding blocks the merge.

## Run
```bash
node tools/ui-check.mjs        # ~1.5 min; "Layout check: 0 findings." or a grouped list
```
Each line: what is wrong, how often, and up to 3 places as `<width> <lang> <page>`. Open one in the browser at that
width to see it (Playwright: resize, navigate to `http://127.0.0.1:<port>/#<page>`).

## Findings and their usual fix
| Finding | Usual cause → fix |
|---|---|
| `i-x drawn Npx above/left of the middle of its box` | The drawing isn't centred in its symbol. Fix the symbol's `viewBox` in `site/img/icons.svg` (shift x/y by the offset in viewBox units) so the drawing is centred. Never nudge with CSS margins: every place that uses the icon would need it. |
| `i-x sticks out of its .box` | Icon box bigger than its chip/button, or the chip is split across lines. Make the box `inline-flex` (one piece), size the icon in `em`, give tall narrow drawings a narrow `viewBox`. |
| `"word" is split across two lines` | `overflow-wrap: break-word/anywhere` with `min-width: 0`, or a column too narrow. Remove the forced break; let the column grow (`fit-content()`), or give a little more room at `max-width: 380px`. Never `hyphens`. |
| `… goes past the screen edge` | Something can't shrink: `white-space: nowrap`, non-breaking spaces (`tidy()`), a fixed width, or a grid track with a large min-content. Let it wrap between words. |
| `icon buttons in a row are unevenly spaced` | Each button sits in a column as wide as its label, so a long word ("Ongedaan maken") pushes it aside. Use equal grid columns (`repeat(3, minmax(0, 112px))`) and let labels wrap between words. |
| `… is cut off by .box` | A box with `overflow: hidden/clip` is too small, or there's no room for the button's shadow (5px). Add padding below (`main` keeps 28px) or use `auto` grid columns for buttons. |

## Rules that keep it green
- Words never break inside; amounts in step tags wrap only before "+" or "(≈ … ml)" (`tidy()`), lists wrap between words.
- One tag = one box (`inline-flex`); punctuation never starts a line on its own.
- Every symbol is centred in its `viewBox`; icons side by side get the same box size.
- New screens: add their route to the `pages` list in `tools/ui-sweep.js`.

The sweep waits for each page's own `hashchange` before measuring, and Chrome runs with
`--disable-ipc-flooding-protection`: without both, Chrome drops most of the ~2000 fast page changes and the check
silently measures stale pages. Keep both if you touch the runner.

If a finding is truly fine (rare), change the sweep's rule, with a comment saying why. Don't ignore it.
