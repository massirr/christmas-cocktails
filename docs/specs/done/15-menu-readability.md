# Fresh files after updates, hamburger menu, readable steps  (#15)
Status: done · Area: deck

## Goal
After an update every phone shows the new site, never a mix of old and new files. Navigation sits behind one menu
button, the swipe buttons say what they do, likes can be removed from Matches, and every text reads cleanly on a phone.
As a guest, I want a tidy screen and steps I can follow at a glance, so that I can make the drink while holding a glass.

## In plain words
Koze's phone kept old style and script files after #14 and showed a broken header. Each deploy now stamps the files
with the commit, so a phone can't mix versions. The rest is Koze's feedback from using it on a phone.

## Acceptance criteria
1. [x] Every CSS/JS/sprite URL carries `?v=dev`, replaced with the commit id at deploy; data JSON is fetched with
       `cache: 'no-cache'`. A test fails if an import or link lacks the stamp.
2. [x] Header: site name + a menu button (☰, with the Matches count). The menu lists Swipe, Matches, All, Your bar set and
       the three languages; it closes on choice, Esc and a tap outside; the current page is marked.
3. [x] The undo / pass / like buttons have visible labels.
4. [x] Each Matches tile has a remove button; the empty Matches page shows its icon again.
5. [x] The photo credit is behind an ⓘ button on the photo (licences need the credit, one tap away is enough).
6. [x] Recipe steps show as a list, one sentence per line, amounts as chips with their drawing; smaller, calmer text.
7. [x] No word is broken across lines anywhere; jigger amounts break only around "+" and before "(≈ … ml)".
8. [x] Bottom buttons and their shadows are never cut off (390×844 and 320×640).

## Affected files
- `.github/workflows/pages.yml`, `site/index.html`, `site/css/*.css`, `site/img/icons.svg`, `site/js/*.js`, new
  `site/js/menu.js`, `site/data/ui.json`, `tools/{check,logic}.test.mjs`, `docs/design.md`

## Out of scope
- Photo zoom/crop: Koze said it can stay.

## Reviews
- Reviewer: no blockers; 4 minor behaviour items (focus after remove, menu stays open on language, arrow keys behind
  the menu, outside tap activates the target), plus touch targets and the sprite stamp test. Fixed: focus moves to the
  next ×, or to the empty page's button; a language choice closes the menu; arrows and Esc stay in an open menu;
  ⓘ, × and language buttons are 44 px to tap; the stamp test covers the sprite in index.html; a new test loads every
  page module (it caught a syntax slip during the build). Left as is: an outside tap also hits what's under it.

## Notes
- Decisions (Claude): language moves into the menu (the site already picks the phone's language), so the header fits
  at 320 px; the X stays (it means "not for me": passed drinks fade in All and come back with "second chance") and now
  has a label.
- Manual check: local server, Playwright at 390×844, 320×640 and 1280×800: menu open/close (choice, Esc, outside
  tap), labels, Matches remove + empty state, ⓘ credit, step chips at 320 px, Back/Next fully visible, no console
  errors.
