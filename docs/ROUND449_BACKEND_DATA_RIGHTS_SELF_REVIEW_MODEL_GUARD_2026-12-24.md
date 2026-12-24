# Round449 — backend data-rights self-review model guard

**Date:** 24 December 2026  
**Base:** `main` at `80c813b9d544408667077624d21085aa38dbb93d`  
**Scope:** narrow Mongoose model-level defence in depth  
**Related issue:** [#420](https://github.com/AMMBureau/ammbureau/issues/420)  
**Release status:** Production NO-GO

## Change

The canonical `server/models/DataRightsRequest.ts` model now records `reviewedBy` and `approvedBy` separately. Validation rejects a request subject reviewing or approving their own request, rejects the same account acting as both reviewer and approver, requires a recorded reviewer when an approver is present, and requires approver identity plus timestamp whenever status is `approved`. The frontend lifecycle contract now mirrors the independent approval requirement and records approval actor/time metadata.

A dependency-free governance test asserts the model guard is present. The existing `server/dataRightsReviewPolicy.mjs` separately rejects self-review and cross-tenant reviewer context using a strict plain-object identity contract.

## Security boundary

This is not a complete backend data-rights workflow. The repository still lacks a verified authenticated route/service/worker graph that derives actor, tenant and subject identities from trusted server state. This schema guard does not independently enforce:
- reviewer role authorization and server-derived reviewer/approver identities;
- self-processing by workers or service actors;
- durable transactional audit/outbox;
- legal holds, expiry, retry orchestration or backup propagation;
- MongoDB runtime behavior or authenticated API acceptance.

The Mongoose model is not compiled or executed by the current dependency-free governance workflow. MongoDB-backed tests and a reproducible backend build remain required.

## Acceptance follow-up

Continue Issue #420: recover and reconcile the authentic route/service/worker graph, implement server-side authorization, atomic audit evidence, legal-hold enforcement, worker identity controls and adversarial tenant tests. Keep production NO-GO until full API, database and E2E evidence passes.
