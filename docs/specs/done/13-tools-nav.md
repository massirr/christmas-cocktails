# See the bar tools, and a website-style navigation  (#13)
Status: done · Area: deck

## Goal
Guests can see what "small cup", "big cup", "bar spoon", "shaker" and "muddler" mean, right where they measure, and the
navigation looks like a website instead of a phone app and never covers content.
As a guest, I want to see which side of the jigger to fill, so that I pour the right amount without asking the host.

## In plain words
The jigger has no markings, so words alone don't help. Every amount gets a small drawing of the jigger with the side to
fill coloured in (or a bar spoon). A "Your bar set" page shows the four tools large, with one line each on how to use
them. The tabs move from a floating bar at the bottom to plain text tabs under the site name.

## Acceptance criteria
1. [x] Every jigger amount on the profile and in recipe steps shows a drawing per pour: big side filled, small side filled,
       or small side half filled; bar-spoon amounts show a bar spoon. Over-100 ml top-ups show no drawing.
2. [x] A "Your bar set" page (`#/bar`) shows the jigger (both sides, with the ml from `settings.json`), bar spoon, shaker
       (tin, lid with strainer, cap) and muddler, each with one line of use, in EN/NL/FR; its back link (and Esc) returns
       to where the guest came from.
3. [x] The profile's tools section and every recipe step link to that page.
4. [x] Swipe / Matches / All sit under the site name as text tabs with the Matches count; nothing is fixed to the bottom
       of the screen and no content is covered, at 320, 390 and 1280 px wide.
5. [x] The drawings are our own SVG (no product photos); the decorative ones are hidden from screen readers.
6. [x] `node --test` covers the pour breakdown that picks the drawings.

## Affected files
- `site/index.html`, `site/css/{base,screens}.css`, `site/img/icons.svg`, `site/js/{i18n,profile,recipe,router,main}.js`,
  new `site/js/bar.js`, `site/data/ui.json`, `tools/logic.test.mjs`

## Out of scope
- Photos of the real Ruhhy set: the shop's product photos are copyrighted (hard rule 2).

## Reviews
- Reviewer: fixed ingredient names breaking mid-word at 320 px, `aria-current="page"` on the current tab, uneven
  line height around inline drawings. Left: no tab is highlighted on drink, step and bar pages (deliberate).

## Notes
- Decisions (Claude, Koze left the nav design to Claude): text tabs under the header, pink underline on the active tab,
  no icons, because it reads as a website; the jigger is drawn with the side in use on top, the way you hold it.

## Manual check
- 390×844: profile of a Ramos Fizz (big, half, spoon amounts), step 1, "Your bar set" → close returns to the step;
  tabs at 320 px; desktop 1280.
