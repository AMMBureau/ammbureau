# Round824 — documentation corpus link triage and scan hardening

**Date:** 30 December 2026  
**Scope:** first whole-corpus local-link scan warnings and scanner precision.

## First-scan findings

The Round814 scan processed the documentation corpus and found no high-confidence credential-value matches. It reported seven unresolved local-link warnings:

1. Round117 operational status matrix was referenced from `docs/IMPLEMENTATION_STATUS.md` and `docs/INDEX.md` with an extra `docs/` path segment. The target exists at the docs root; both links now use the correct relative path.
2. A Round442 research link named a non-existent `ROUND412_GLOBAL_MARRIAGE_PLATFORM_MARKET_AND_JURISDICTION_RESEARCH...` file. It now points to the existing `ROUND412_GLOBAL_ECOSYSTEM_RESEARCH_AND_ENGINEERING_REFRESH_2026-12-21.md`.
3. The Round20 reconciliation checksum link omitted the `-rebuilt` suffix. It now points to the existing checksum manifest.
4. Two path-like strings in a historical `.patch` payload were treated as Markdown links. Patch payloads are not rendered Markdown documents; their contents remain in the corpus for secret scanning but are excluded from link resolution.
5. The `$2` placeholder in `docs/index.html` is a dynamic template substitution, not a literal destination. The portal catalogue is validated separately; the generated HTML is still secret-scanned but excluded from local-link resolution.

## Scanner hardening

Updated `scripts/audit-docs-corpus.mjs` so `.patch` payloads and the generated `docs/index.html` remain included in the text/security scan but are not parsed as ordinary Markdown/HTML local-link sources. All actual documentation links continue to be resolved against the repository tree. A second review found the `localLinksChecked` counter incremented only for unresolved links, causing a misleading zero when every link resolved. The counter now increments for every repository-relative candidate before target resolution.

## Verification status

The three real broken links are corrected. The first corrected scan validated the catalogue (690/690 eligible files), scanned 716 text files, found zero high-confidence credential matches, and validated 24 public pages plus four official-link destinations. Its local-link counter was defective and reported zero; the corrected counter is now in CI. Zero unresolved links will be claimed only after that exact-head run completes. The credential scan is pattern-based and does not establish that all secrets or sensitive data are absent.

Production remains **NO-GO**. Historical missing source archives remain unresolved and are not recreated from guessed content.

## Final exact-head verification — PR #1097

Exact-head CI passed on commit 4c2d512a102068f876938fb66099e1bfa7325481: 716 text files scanned, 0 high-confidence credential findings, 971 repository-relative local links checked and 0 unresolved local links. The documentation catalogue validator passed with 690/690 entries and no path or byte-size errors; the public-link validator passed for all 24 public pages and four official-link destinations.
