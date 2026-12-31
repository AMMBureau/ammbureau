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

## First exact-head CI result

PR [#1084](https://github.com/AMMBureau/ammbureau/pull/1084) merged at `1d521cbf67c50e9adfc25a79596b399a51030a03`. The documentation-integrity workflow completed successfully on exact PR head `6546030b68d35d3ee0e11d5dc4eadca3e71e5ba6` ([run 52871708961](https://github.com/AMMBureau/ammbureau/actions/runs/52871708961)). Both the catalogue validator and the full-corpus scanner steps completed successfully.

The corpus contained 708 text files under `docs/` at scan time. The high-confidence credential scanner reported no matches; any such match would fail the job. The local-link scan is warning-only and writes its unresolved-link count and examples to the Actions step summary. That summary body was not available through the repository check metadata used for this audit, so this report deliberately does not assert a zero or nonzero broken-link count. Historical local-link warnings remain to be reviewed from the workflow summary.


## Round824 follow-up — local-link warning triage (30 December 2026)

The first scan's seven unresolved-link warnings were triaged. Four broken-link occurrences across three path-error patterns were genuine and have been corrected: two Round117 links had an extra docs/ segment, the Round442 link named the wrong Round412 file, and the Round20 checksum reference omitted the -rebuilt suffix. The other four warnings were false positives: two source-path references inside a historical patch payload and the generated $2 placeholder in docs/index.html. The scanner continues to secret-scan those files but excludes them from local-link resolution. Exact-head CI passed on commit 4c2d512a102068f876938fb66099e1bfa7325481: 716 text files scanned, 0 high-confidence credential findings, 971 repository-relative local links checked and 0 unresolved local links. The documentation catalogue validator passed with 690/690 entries and no path or byte-size errors; the public-link validator passed for all 24 public pages and four official-link destinations. See [Round824](./ROUND824_DOCUMENTATION_CORPUS_LINK_TRIAGE_AND_SCAN_HARDENING_2026-12-30.md).
