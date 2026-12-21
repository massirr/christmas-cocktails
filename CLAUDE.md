# Christmas cocktails — notes for Claude Code

A small website for Koze's Christmas gathering (2026-12-24/25). Guests open it on their phone, pick English,
Dutch or French, swipe through cocktail and mocktail cards like a dating app, and get step-by-step instructions
for the tools Koze owns (Ruhhy 6-piece bartender set). Inspiration: *De Cocktail Box* (52 recipe cards).
**Current state and next steps: `docs/handover.md`** (read it first).

## HARD RULES
1. **Static only.** The site is plain files deployed by GitHub Actions to GitHub Pages. No server, no database,
   no accounts. Anything remembered (likes) lives in the guest's browser.
2. **No copied content** from *De Cocktail Box* or any other source: own descriptions, own or free-licensed images.
3. No personal data on the site (it's public): no guest names, no private jokes.
4. No secrets in code or commits. No Claude attribution in commits, PRs, issues or comments (hook enforces it).
5. Never push to `main` directly, never force-push. Everything lands through a PR.

## How we work
- **Brainstorm → spec → build everything in the spec → next spec.** Claude drafts the spec (skill `spec`) from
  the conversation, Koze approves it, Claude builds on `feat/<issue>-<slug>`, runs agent `reviewer`, then skill
  `spec-close`, opens the PR and **merges it itself once CI is green** (no human approval needed).
- Trivial fixes need no spec, still go through a PR.
- Mockups: brainstorm screens live in `.superpowers/` (git-ignored); the ones we keep are copied to
  `docs/mockups/` and listed in its README.
- **One fact, one place**: link instead of copying.

## Map
| Need | Look in |
|---|---|
| Current state, next steps | `docs/handover.md` |
| Design (approved) and build plan | `docs/design.md`, `docs/plan.md` |
| Specs (active / finished) | `docs/specs/`, `docs/specs/done/` |
| Kept mockups and what was decided on each | `docs/mockups/README.md` |
