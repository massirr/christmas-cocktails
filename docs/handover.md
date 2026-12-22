# Handover — current state

2026-12-21 · All 5 parts done (#2–#6). Live: https://cocktails.irakozedarlo.be/ (custom domain, HTTPS enforced; the old github.io URL redirects) with
133 drinks in EN/NL/FR. QR code to print: [`party/qr-code.png`](party/qr-code.png) (points at the domain since 2026-12-22).
Since then (#13): tool drawings next to every amount, a "Your bar set" page (`#/bar`).
(#15): ☰ menu (pages + languages), labelled swipe buttons, remove from Matches, steps as lists, credit behind ⓘ,
and deploy-stamped file URLs so phones never mix old and new files.
(#19): CI layout check in headless Chrome (`node tools/ui-check.mjs`, skill `ui-check`): icons level, no split
words, nothing cut off, every screen × en/nl/fr × 320/390 px.
(#22): pastel Christmas trees drifting behind every page, with parallax when scrolling.

## State
- Design: [`design.md`](design.md) (approved by Koze). Plan: [`plan.md`](plan.md), 5 parts = 5 issues.
- Mockups kept with decisions: [`mockups/README.md`](mockups/README.md).
- No host bottle list: every drink is in the deck, guests judge from the profile; search in All with an
  IBA fallback.
- Jigger sizes are assumed 25/50 ml (`site/data/settings.json`) until Koze measures the cups.

## Next steps
1. Koze (later, not blocking): measure the two jigger cups and, if they aren't 25/50 ml, change `site/data/settings.json`.
2. ~~Print the QR code and scan it~~: done 2026-12-21, scan opens the live site.
- Adding a drink later: drinks are generated into `site/data/drinks.json` (one per line); edit it directly or add a
  line in the same shape. `node --test` checks every field, the three languages and the photo files.
Deadline: live before 2026-12-24 evening.
