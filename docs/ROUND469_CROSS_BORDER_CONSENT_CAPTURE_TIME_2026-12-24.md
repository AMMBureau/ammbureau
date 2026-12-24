# Round469 — reject future-dated cross-border transfer consent

**Date:** 24 December 2026  
**Base:** `93c4e99e913b2cb9509b3b8c2aa86cfc4c5061df`

## Finding
The cross-border transfer policy required explicit-consent evidence, checked its status/scope/revocation flag and validated the capture timestamp's ISO representation. It did not ensure that consent had actually been captured by the time the transfer authorization was evaluated. A future-dated capture record could therefore satisfy the consent-specific branch if all other conditions passed.

## Change
- Parse `consentCapturedAt` once through the existing strict timestamp validator.
- Reject timestamps later than the already-validated policy evaluation time with `TRANSFER_CONSENT_NOT_YET_CAPTURED`.
- Add a regression test with a future-dated consent capture and a fixed evaluation clock.

## Validation boundary
The policy function remains a pure decision helper. This change does not establish that the caller loads the assessment from trusted persistence, authenticates the executor, binds the actual destination/recipient, or enforces the decision at every data egress point. No legal sufficiency conclusion is made about consent as a transfer instrument. Counsel and jurisdiction-specific transfer review remain required.

CI must pass on the exact PR head before merge. Production remains NO-GO.
