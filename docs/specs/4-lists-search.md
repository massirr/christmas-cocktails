# Find drinks again: Matches, All and search  (#4)
Status: in progress · Area: deck

## Goal
Guests find drinks again after swiping: their likes in Matches, every drink in All grouped by base spirit, and a
search by drink, bottle or taste with a link to IBA when we don't have it.
As a guest, I want to look up "something with gin" or the drink I passed earlier, so that I don't have to swipe again.
Tasks: Part 3 of [`docs/plan.md`](../plan.md).

## In plain words
Matches is your shortlist. All is the whole menu, sorted by main bottle. Search looks at names, ingredients, tastes and
descriptions in English, Dutch and French at once, and ignores accents, so "creme" finds "crème".

## Acceptance criteria
1. [ ] Matches lists liked drinks (newest first); empty Matches invites the guest to swipe.
2. [ ] All shows every drink grouped by base (gin, rum, vodka, tequila, whisky, brandy, wine, other, mocktails); passed drinks are faded.
3. [ ] Typing in search filters live without losing focus; every word must match; name hits come first; any language and accents work.
4. [ ] No result, or 3 or fewer: a button opens the same search on the IBA site in a new tab.
5. [ ] The search is in the URL (`#/search/<words>`), and closing a profile opened from results returns to the same search.
6. [ ] `node --test` covers search: accents, multi-word AND, ranking, empty and no-match queries.

## Affected files
- `site/js/{search,lists,main}.js`, `site/css/screens.css`, `tools/search.test.mjs`

## Out of scope
- The full drink list (#5).

## Reviews
- Reviewer: …

## Notes
- Decisions (Claude): search sits at the top of All (no extra tab); results are tiles like All; tastes and base names are searchable.

## Manual check
- Local server → 390×844: All → type "coffee" → Espresso Martini; "zzz" → IBA button; "menthe" → Mojitos; open one → close
  → back on the search. Matches with and without likes.
