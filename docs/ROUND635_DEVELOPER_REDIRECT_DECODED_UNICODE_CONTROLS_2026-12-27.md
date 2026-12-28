# Round635 — Developer Platform decoded OAuth redirect Unicode controls — 27 December 2026

## Merged increment

- PR #853 merged as `f77147fa2e2877046ff3d12fe8d019c712062c67`.
- OAuth redirect validation now decodes the URL path and applies the same C0/C1, bidirectional-formatting, and Unicode line/paragraph separator denylist used for raw URI input.
- Malformed percent-encoded UTF-8 is rejected by the URL decoding error path. The implementation inspects decoded content instead of blanket-rejecting percent-encoded continuation bytes, preserving valid percent-encoded non-ASCII text.
- Regression tests cover percent-encoded C1, Arabic Letter Mark, bidi overrides/isolates and Unicode line/paragraph separators.

## Exact-head verification

All six exact-head checks passed for PR head `46125901bc21be7713ec99d652f1d4b527a42822`:

- Developer application policy: runs 52204074564 and 52204086104.
- Frontend build: run 52204086101.
- Tenant isolation/privacy contracts, recovery documentation invariants and Round118/Round123 recovery artifact integrity: run 52204086092.

## Scope boundary

This hardens the pure developer-application draft policy only. It does not provide authenticated OAuth endpoints, persistent app registration, client credential issuance, MAC vault integration, live authorization-server redirect registration, or production app approval. Developer Platform remains a draft policy foundation. Production remains **NO-GO**.
