# All the drinks, in three languages  (#5)
Status: done · Area: content

## Goal
The deck holds the full IBA list, popular extras (G&T, Hugo, mulled wine…) and ~20 mocktails, each with an own-words
bio and steps in EN, NL and FR, written for Koze's bar set, plus a free-licensed photo with credit where one exists.
As a guest, I want lots of choice, so that I find something I like whatever my taste. Tasks: Part 4 of [`docs/plan.md`](../plan.md).

## In plain words
This is the menu itself. Amounts come from the official IBA recipes (facts); every sentence is written fresh. Photos come
from Wikipedia/Wikimedia Commons under licences that allow reuse with credit; the credit is shown under each photo.
Shipped in batches, best-known drinks first, so the site gets fuller with each merge.

## Acceptance criteria
1. [x] Every IBA cocktail (102) is in the deck, plus the extras and ~20 mocktails; best-known first, a mocktail about every 5th card.
2. [x] Every drink has name, bio and steps in EN, NL and FR with equal step counts (`node --test`).
3. [x] Steps use only the Ruhhy set: shaker with lid strainer, double jigger, bar spoon, muddler; no blender or separate strainer; glasses by type.
4. [x] Lime/lemon and sugar syrup steps offer both bottled and fresh ("No syrup? … sugar"); amounts in cups, top-ups over 100 ml in ml.
5. [x] Photos only under CC BY / CC BY-SA / CC0 / public domain, cropped 4:3, 480 + 960 WebP, credit + licence link + "(cropped)".
6. [x] No text copied from IBA, De Cocktail Box or Wikipedia.

## Affected files
- `site/data/{drinks,ingredients}.json`, `site/img/drinks/`, `site/js/i18n.js`, `tools/{webp.sh,logic.test.mjs,check.test.mjs}`

## Out of scope
- QR code and final phone check (#6).

## Reviews
- Reviewer (content, two passes over all 133 drinks): fixed missing tools in tool lists, a raw-egg note on the 8 egg drinks,
  NL/FR slips, ambiguous sugar-rim and absinthe wording, ground vs stick cinnamon, spoon amounts showing what the
  spoons hold. Left: the Zombie and Trinidad Sour stay strong/bitter-heavy by design (their bios say so).

## Notes
- Decisions (Claude): mocktails have no photo (line glass); warm drinks (mulled wine, hot toddy, Irish coffee, hot apple
  punch) use a small pan or mug; drinks the IBA blends are shaken hard instead; over 100 ml shows "≈ ml" only.
- Result: 102 IBA + 11 extras + 20 mocktails = 133 drinks, 102 with a photo; mocktails spread evenly through the deck
  (converter), Don's Special Daiquiri and Grand Margarita have no photo to avoid repeating their parents' photos.
- Content is written in a compact format in the session scratchpad and converted; `drinks.json` is the source of truth.

## Manual check
- 390×844: swipe 10 cards, open 3 profiles with photos and credits, walk one recipe in NL and one in FR. All tab counts per base.
