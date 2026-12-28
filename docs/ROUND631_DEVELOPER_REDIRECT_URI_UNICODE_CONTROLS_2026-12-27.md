# Round631 — Developer Platform OAuth redirect URI Unicode controls — 27 December 2026

## Merged increment

- PR #844 merged as `5f1f2f4bec142ff4e9edafb6243b0967128ab309`.
- Developer application draft validation now rejects C1 controls, explicit bidirectional formatting controls, and Unicode line/paragraph separators in redirect URI input, in addition to the existing C0/DEL, whitespace and percent-encoded control/backslash checks.
- The denylist is precise; it does not reject every Unicode format character or broadly prohibit legitimate zero-width joiners in international text.
- Regression tests cover C1, bidi and line/paragraph separator characters.

## Exact-head verification

All six exact-head checks for commit `03f8dbb612b231d70fbd3b8f1f28e0ff616b11b0` passed:

- Developer application policy: runs 52202859411 and 52202851377.
- Frontend build: run 52202859326.
- Tenant isolation/privacy contracts, recovery artifact integrity and recovery documentation invariants: run 52202859336.

## Scope boundary

This hardens the pure developer-application draft policy only. It does not provide authenticated OAuth routes, persistent app registration, client credential issuance, MAC vault integration, live authorization-server redirect registration, or production app approval. Developer Platform remains a draft policy foundation. Production remains **NO-GO**.
