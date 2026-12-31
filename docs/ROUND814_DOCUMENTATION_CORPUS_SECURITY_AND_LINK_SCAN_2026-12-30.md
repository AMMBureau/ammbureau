# Round814 — documentation corpus security and link scan

**Date:** 30 December 2026  
**Scope:** every text document beneath `docs/`, including the searchable catalogue, public HTML pages and standalone programme HTML.

## Purpose

Round812 reconciled the documentation catalogue and added a path/size integrity validator. This round adds a whole-corpus content scan so documentation is also checked for high-confidence exposed credential values and unresolved relative links.

## Automated checks

`scripts/audit-docs-corpus.mjs` recursively reads all Markdown, HTML, JSON, CSV, patch, text and YAML files under `docs/`.

- High-confidence secret patterns include AWS access-key IDs, GitHub personal-access tokens, Slack tokens, OpenAI/Google/Stripe keys, Telegram bot tokens, private-key PEM headers and credential-bearing MongoDB/HTTP URLs.
- The scanner never prints matched secret values. If a match is found, the workflow reports only the file path, line number and rule name, then fails the job.
- Markdown and HTML local links are resolved against the repository. Unresolved links and paths escaping the repository are reported as warning-only examples for triage; historical references are not automatically rewritten or deleted.
- The existing `validate-docs-library.mjs` continues to enforce exact catalogue coverage, uniqueness, file existence, byte sizes, extensions and README count.

## Evidence boundary

The scan runs in GitHub Actions on this pull request and on future documentation changes. Its first-run counts and any findings must be taken from the exact-head workflow result; this report does not pre-claim a clean scan before that run completes. Any credential finding must be investigated without copying the value into issues, comments, logs or this report. If a real credential is exposed, rotate/revoke it through its owning provider and replace the documented value with a secret name or placeholder.

## Scope and release

This is a documentation-security and link-integrity control only. It does not certify the factual correctness of historical reports, legal instruments, runtime behavior or production readiness. AMMB remains in development; production remains **NO-GO**.