# Handover — current state

2026-12-21 · Parts 1–4 done (#2–#5): 133 drinks (all 102 IBA + 11 extras + 20 mocktails) live in EN/NL/FR. Next: Part 5 (#6), QR + phone check.

## State
- Design: [`design.md`](design.md) (approved by Koze). Plan: [`plan.md`](plan.md), 5 parts = 5 issues.
- Mockups kept with decisions: [`mockups/README.md`](mockups/README.md).
- No host bottle list: every drink is in the deck, guests judge from the profile; search in All with an
  IBA fallback.
- Jigger sizes are assumed 25/50 ml (`site/data/settings.json`) until Koze measures the cups.

## Next steps
1. Part 5 (#6): QR code for the live URL (kept in the repo, not on the site) and a final phone-width check.
- Adding a drink later: drinks are generated into `site/data/drinks.json` (one per line); edit it directly or add a
  line in the same shape. `node --test` checks every field, the three languages and the photo files.
Deadline: live before 2026-12-24 evening.
