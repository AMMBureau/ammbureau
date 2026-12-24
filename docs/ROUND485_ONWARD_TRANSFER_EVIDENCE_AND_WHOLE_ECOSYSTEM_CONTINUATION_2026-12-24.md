# Round485 — onward-transfer evidence graph and global ecosystem continuation

**Date:** 24 December 2026  
**Main implementation commit:** `47f8b1d396271dfd00f694bba4cac6cb7bb5697e`  
**PR:** [#505](https://github.com/AMMBureau/ammbureau/pull/505)

## Summary

PR #505 is merged. It adds a bounded, strict evidence policy for each onward-transfer recipient edge and integrates it into `CrossBorderTransferAssessment` model validation.

Each edge must identify destination country, recipient, transfer instrument, legal basis, legal rule-set version, safeguard evidence, approver and approval time. When the current counsel-reviewed jurisdiction rule evaluation says explicit consent is required, the edge must also carry a consent record, notice version and capture time no later than approval.

The model persists an `onwardTransfers` collection and validates it during document validation. The helper rejects duplicate destination/recipient pairs, same-origin destinations, unknown fields, sparse/accessor-backed collections, missing evidence and inconsistent consent evidence. The policy does not itself decide applicable law: `requiresExplicitConsent` must come from a current counsel-reviewed rule evaluation.

## Exact-head verification

PR head: `69505f29a8d3681fbba90ad7286843d8ce94d504`

- Frontend build and tests — run 51588679363: success.
- Recovery governance — run 51588679335: success.
- Tenant query safety — run 51588679218: success.

## Post-merge verification

Main commit: `47f8b1d396271dfd00f694bba4cac6cb7bb5697e`.

At report preparation, the following post-merge workflows had been created and were queued:
- Frontend build and tests — run 51588760161.
- Tenant query safety — run 51588759987.
- Recovery governance — run 51588759985.

Do not treat post-merge verification as complete until all three runs report success.

## Regulatory research delta

PR #504 merged the Round484 addendum into the canonical Round482 research document. It records:
- Kenya ODPC September 2026 guidance on transfer instruments, recipient countries, onward-transfer restrictions, audit, deletion/return and DPIAs.
- Kenya–EU adequacy technical talks as concluded but formal adoption steps still outstanding in the source reviewed; no adequacy status is assumed.
- UK ICO's November 2026 update using the statutory term data protection test for relevant transfer risk assessments.
- EU onward-transfer safeguard developments as secondary-source research requiring primary-source verification.
- African regional developments as research leads rather than presumed binding rules.

## Implemented versus outstanding

Implemented foundations now include:
- Cross-border transfer policy and assessment adapter.
- Tenant-scoped assessment model and consent lifecycle validation.
- Per-onward-transfer evidence records and model-level validation.
- Isolated policy regression tests wired into recovery governance CI.

Still outstanding:
- Authenticated assessment creation, review, approval, suspension and revocation routes.
- Trusted tenant-scoped database loading and transaction boundary.
- Current counsel-reviewed jurisdiction rule engine and source-version lifecycle.
- Derivation of `requiresExplicitConsent` from trusted rule evaluation rather than caller input.
- Recipient identity verification and vendor due diligence.
- Durable audit/outbox events and independent reviewer workflow.
- Transfer execution hook and universal egress interception, including cloud, logs, backups, analytics, support and AI providers.
- Expiry/revocation propagation and operational monitoring.
- Live adversarial MongoDB tenant tests and staging acceptance.

## Whole ecosystem status

The 18 research domains remain: global Muslim marriage market and bureau economics; competitors; African bureau operations; African expansion; diaspora markets; marriage governance; identity/security; profiles/privacy; matching/discovery; introductions/Wali/family; verification/moderation/appeals; communications/media; payments/subscriptions; multi-tenant SaaS/chapters; autonomous AI governance; tenant-scoped RAG; MAC/MAD deployment and demo-data lifecycle; accessibility/localization/operations/recovery.

The frontend remains partially implemented and preview-oriented. Full authenticated runtime, complete frontend integration, data-rights export/erasure, MAC vault/provider provisioning, MAD lifecycle, AI agent/Telegram, historical source reconciliation and production operations remain unverified.

All 97 original requirements remain **UNVERIFIED — NOT ACCEPTED**. Production remains **NO-GO**.
