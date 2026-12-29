# Round773 — Developer OAuth refresh credential state consistency

**Date:** 29 December 2026  
**Status:** Policy and model-validation correction; live refresh remains disabled.

The refresh decision policy now requires the explicit credential lifecycle status to agree with consumed/revoked timestamps. Active credentials must be unconsumed and unrevoked; consumed credentials require a consumption timestamp; revoked credentials require a revocation timestamp. A consumed token may subsequently be revoked during family-wide reuse response, with final status `revoked`.

Regression tests cover inconsistent states, consumed-token reuse and consumed-plus-revoked family evidence. Developer application CI includes the refresh policy suite.

No refresh endpoint, token lookup, credential minting, atomic CAS, family-revocation executor or raw-token persistence is added. OAuth issuance/refresh remains non-operational pending transactional runtime implementation and concurrency testing.
