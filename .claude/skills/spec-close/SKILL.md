---
name: spec-close
description: Finish an issue inside its PR - verify, tick the spec, record the review, move it to done/, update the handover, security-check, open and merge the PR. Use when the work for an issue is built and reviewed.
---
# Spec close

In this order, on the issue's branch:

1. **Verify first:** CI checks pass locally (if any), and the spec's Manual check done (say how).
   UI change (site/css, site/js, index.html, icons, UI strings)? Skill `ui-check` must show 0 findings.
2. **Spec** `docs/specs/<n>-<slug>.md`: set `Status: done`; tick every criterion that is met (`[x]`). One not met →
   leave it, say why under Notes, tell Koze; don't close silently. Fix "(to confirm)" paths to the real files.
   Paste the closing lines of the `reviewer` agent into Reviews.
3. `git mv docs/specs/<n>-<slug>.md docs/specs/done/` (CI fails on unticked boxes there).
4. **Update** `docs/handover.md`: current state only, max ~40 lines.
5. Skill `security-check`, commit, push, `gh pr create` with `Closes #<n>` (template fills the rest).
6. `gh pr checks <pr> --watch`; green → `gh pr merge <pr> --squash --delete-branch`, then
   `git switch main && git pull`. Red → fix on the branch, never bypass.
