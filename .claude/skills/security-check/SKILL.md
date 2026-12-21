---
name: security-check
description: Pre-commit / pre-PR checklist for the cocktail site (secrets, personal data, copied content, unsafe HTML). Use before every commit or PR.
---
# Security check

```bash
git status --short
git diff --cached --name-only | grep -Ei '\.env$|\.DS_Store|\._|settings\.local\.json' && echo "STOP"
git diff --cached | grep -Ei 'api_?key\s*[=:]|token\s*[=:]\s*["'"'"'][^"'"'"']+|sk-[a-z0-9]{20,}' && echo "CHECK"
```
Checklist:
- [ ] No keys/tokens; no `.env` or `settings.local.json` staged.
- [ ] No guest names or personal data (the site is public).
- [ ] No text or photos copied from *De Cocktail Box* or other sites; images have a free licence noted.
- [ ] No `innerHTML` with data that isn't ours; no third-party scripts without a reason in the spec.
Report findings; fix before committing.
