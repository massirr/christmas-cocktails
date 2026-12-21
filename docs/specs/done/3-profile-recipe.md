# Tap a card to see it and make it step by step  (#3)
Status: done · Area: recipe

## Goal
Tapping a card opens the drink's profile; "Let's make it" walks through the recipe one step per screen.
As a guest, I want to see what's in a drink and be guided through making it with the tools on the table.
Tasks: Part 2 of [`docs/plan.md`](../plan.md).

## In plain words
The profile is the drink's "dating profile": photo, what's in it, which tools. The recipe shows one big step at a
time so you can read it while pouring. Amounts use the two cups of the jigger: "big cup (≈50 ml)".
"srcset" = the page offers a small and a large photo and the browser downloads only the one that fits the screen.

## Acceptance criteria
1. [x] Tapping (or Enter on) the top card opens `#/d/<id>`: photo with credit and licence link, or the line glass; chips, bio, ingredients in cups, glass and tools.
2. [x] Photos use `srcset` 480w/960w + `sizes`, a fixed 4:3 frame and lazy loading; nothing jumps on a laptop or phone.
3. [x] "Let's make it" opens step 1; Next/Back, ←/→ and the phone's back button move between steps; the last step leads to "Cheers".
4. [x] Opening `#/d/<id>/3` directly lands on step 3; a link to an unknown drink lands on the deck.
5. [x] The heart on the profile and on "Cheers" adds the drink to Matches; on the profile it can also remove it.
6. [x] IBA drinks link to their official IBA page in a new tab; drinks without IBA don't show the link.
7. [x] Close (× or Esc) returns to where the guest came from (deck, Matches or All).

## Affected files
- `site/js/{profile,recipe,main,store,dom,deck}.js`, `site/css/screens.css`, `site/data/{ui,drinks}.json`, `tools/{webp.sh,fetch-content.mjs}`, `site/img/drinks/`

## Out of scope
- Matches/All/search screens (#4), the full drink list (#5).

## Reviews
- Reviewer: no blockers; fixed keys firing while the language menu has focus, focus lost after like, "(cropped)" on CC BY-SA credits, 12 px credit text. Left: Back/close are links, so the phone back button can return to a screen just closed (accepted).

## Notes
- Decisions (Claude): profile is a full sheet in the drink colour (not a floating overlay) so it reads well on a phone;
  ml estimate under the cup wording; photos centre-cropped to 4:3.

## Manual check
- Local server → 390×844: tap Margarita → profile with photo + credit → Let's make it → steps → Cheers → like.
  Cold-load `#/d/margarita/3`. Repeat profile at 1280×800.
