# Floating Christmas trees in the background  (#22)
Status: done · Area: design

## Goal
Small Christmas trees drift down behind every page like snow, for the Christmas feel. They live on their own layer:
when you scroll they move too, but slower than the page (Koze), so they feel far away.
As a guest, I want the site to feel like Christmas, without the trees getting in the way of reading or tapping.

## In plain words
A see-through layer behind the page holds 8–20 pastel trees. Each one falls slowly, sways side to side and rocks a
little, like a falling leaf. *Parallax* means the trees scroll at a fraction of the page's speed, so they look further
away; bigger trees count as nearer and move a bit more.

## Acceptance criteria
1. [x] Every page shows faint trees behind the content (cards, text and the header cover them); taps and swipes go
       through them.
2. [x] Trees fall slowly, sway and rock (no full spin); size, speed and start are random; a tree leaving the bottom
       comes back at the top.
3. [x] Scrolling moves the trees slower than the page (parallax, bigger = more); a test checks this.
4. [x] With "reduce motion" turned on in the phone's settings, the trees stand still.
5. [x] The layout check stays at 0 findings; the tree drawing is our own, in the icon style.

## Affected files
- new `site/js/trees.js`, `site/js/main.js`, `site/index.html`, `site/css/base.css`, `site/img/icons.svg`,
  `tools/ui-sweep.js`, `tools/logic.test.mjs`, `docs/design.md`

## Out of scope
- Snowflakes, sound, a switch to turn the trees off.

## Reviews
- Reviewer: 1 real desktop leak (trees painted over the card's border) and 1 iOS scroll jitter (toolbar collapse
  resized the loop, trees jumped). Fixed: on desktop the layer sits behind the card (z-index -1), on the pink page;
  resize ignores height shrinks with the same width. Left: trees snap a little when a new page scrolls to the top
  (accepted); reduced motion checked by reading the code (drawn once, no loop).

## Notes
- Decisions: parallax and "only in the background" (Koze); falling like snow with sway and a slight rock instead of
  spinning, all pages, faint pastel trees, still with reduced motion (Claude).

## Manual check
- Phone size: trees drift behind the deck; scroll All → trees move up slower than the tiles; taps still work.
- Manual check done: 390×844 deck (trees behind the cards and buttons), All scrolled 400px → trees moved 73–198px,
  tap at a tree's spot hits the tile; 1280×800 trees only on the page around the card; layout check 0 findings.
