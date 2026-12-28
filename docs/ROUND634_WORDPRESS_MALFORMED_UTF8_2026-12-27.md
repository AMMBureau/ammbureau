# Round634 — AMMB Connect malformed UTF-8 rejection — 27 December 2026

## Merged increment

- PR #852 merged as `7196bb09121583627012d56b51c44c5ccadb5ca4`.
- `normalize_public_text` now validates UTF-8 before running Unicode control-character checks. Malformed and truncated byte sequences return the existing safe fallback; this prevents a failed Unicode-mode regular-expression match from bypassing the control filter.
- Regression tests cover invalid two-byte sequences and truncated three-byte sequences.

## Exact-head verification

All required exact-head checks passed for PR head `0939859ca03706f46a2456b9b4f690e015ec0d32`:

- PHP 7.4, 8.2, 8.3, 8.4, 8.5 and 8.6: run 52203800855.
- Disposable WordPress runtime registration/rendering, official Plugin Check and uninstall isolation: run 52203800855.
- Tenant isolation/privacy contracts, recovery documentation invariants and Round118/Round123 recovery artifact integrity: run 52203800881.

## Post-merge verification

All post-merge checks passed:

- PHP 7.4, 8.2, 8.3, 8.4, 8.5 and 8.6 plus disposable WordPress runtime: run 52204103658.
- Tenant isolation/privacy contracts, recovery documentation invariants and Round118/Round123 recovery artifact integrity: run 52204103557.

## Scope boundary

This is input-normalization hardening only. It does not add connected AMMB accounts, authenticated APIs, member-data synchronization, multisite acceptance, accessibility/localization acceptance or production readiness. Production remains **NO-GO**.
