# Round470 — reject future-dated Wali consent activation

**Date:** 24 December 2026  
**Base:** `0ea89960ac7577965d35f6aaa70b42a3fefbd9dd`

## Finding
The backend Wali relationship helper failed closed for missing/invalid consent dates, expired consent, invalid tenant/status and unrequested/ungranted scopes. It did not reject a `consentAt` timestamp later than the helper's evaluation time.

## Change
- Reject a consent activation timestamp later than the validated evaluation clock.
- Add a regression assertion to the Wali model contract test.
- Preserve the existing expiry, tenant and requested/granted scope checks.

## Boundary
This is model-level policy hardening, not authenticated route authorization, MongoDB transactional enforcement, consent renewal/migration, or expiry/revocation worker propagation. Callers must still bind the member, Wali, tenant and requested action to trusted server-side identity. Legacy records without explicit expiry require a controlled migration or renewed consent.

CI must pass on the exact PR head before merge. Production remains NO-GO.
