# Party prep: QR code and final phone check  (#6)
Status: done · Area: launch

## Goal
Guests reach the site by scanning one code at the party, and the live site works on a phone and on a laptop.
As a guest, I want to scan a code and start swiping, so that I don't have to type a URL. Tasks: Part 5 of [`docs/plan.md`](../plan.md).

## In plain words
A printable QR code points to https://massirr.github.io/christmas-cocktails/. It lives in the repo (`docs/party/`), not on
the site itself. A last check on the live site caught two drinks showing another drink's photo; those now show the glass
drawing, and a test stops it from happening again.

## Acceptance criteria
1. [x] `docs/party/qr-code.png` encodes the live URL (decoded with OpenCV to check), site colours, quiet zone kept.
2. [x] Live site at 390×844: deck, profile with photo and credit, search, a recipe step; no failed requests.
3. [x] Live site at 1280×800: centred column, photos sharp, nothing cut off.
4. [x] No two drinks share a photo (`node --test`); Ramos Fizz and Russian Spring Punch lost borrowed photos.

## Affected files
- `docs/party/qr-code.png`, `site/data/drinks.json`, `site/img/drinks/`, `tools/check.test.mjs`, `docs/handover.md`

## Out of scope
- Printing; a check on a real phone is Koze's (the code is tested, the site was checked at phone size in a browser).

## Reviews
- Reviewer: data change only (two photos removed) plus a test; covered by the content reviews of #5 and `node --test`.

## Manual check
- Scan `docs/party/qr-code.png` with a phone camera → the deck opens.
