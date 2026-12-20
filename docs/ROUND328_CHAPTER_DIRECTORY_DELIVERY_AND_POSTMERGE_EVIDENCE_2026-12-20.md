# Round328 — chapter service directory delivery and post-merge evidence

**Date:** 20 December 2026  
**Chapter lifecycle merge:** PR #294 at `ca7054b0d07f64f56dc2092c2b490ae2a9313855`  
**Agent kill-switch merge:** PR #296 at `22aaba573f32da99c91ed31f776c54ec663966e3`  
**Release posture:** **NO-GO** — both changes are domain contracts, not live operational services.

## 1. Chapter service directory lifecycle

PR #294 adds:
- `frontend/src/chapterServiceDirectoryLifecycle.mjs`
- `frontend/src/chapterServiceDirectoryLifecycle.test.mjs`

Lifecycle capabilities:
- Draft listing creation, owner edits, submission, independent review and publication.
- Change requests, suspension, safety-gated reinstatement, owner withdrawal and expiry.
- Active-member, directory-enable and explicit member-consent gates.
- Tenant/chapter scope and independent reviewer separation.
- Opaque content/contact references rather than raw personal contact data.
- Owner verification, content scan/moderation and contact-reference validation before public publication.
- Private visibility on suspension, withdrawal and expiry.
- Mandatory audit references and versioned owner edits.

Review hardening before merge:
- Every transition now requires a non-empty actor ID; system/staff transitions cannot create records with missing actor identity.
- Submission rejects listings whose expiry has passed.
- System expiry handles draft, submitted, changes-requested, published and suspended listings, preventing expired unpublished listings from remaining indefinitely active.
- Regression tests cover missing actor identity, expired submission and system expiry of unpublished records.

### PR-head CI evidence

Final PR #294 head: `1186b0bee7d51caeee8a39fb50f1eae592786880`.
- Frontend navigation #50682262816 — **success**.
- Frontend build/tests #50682262823 — **success**.
- Recovery governance #50682262812 — **success**.

Merged by squash as `ca7054b0d07f64f56dc2092c2b490ae2a9313855`. Post-merge:
- Frontend build/tests #50682332173 — **success**.
- Recovery governance #50682332231 — **success**.

### Remaining service-directory runtime

This is a pure domain contract, not a live service directory. Still required:
- Authenticated chapter/member APIs and real role/tenant/chapter authorization.
- Secure content and contact storage; opaque refs must resolve only through authorized accessors.
- Real moderation and malware/content scanning; trusted owner verification.
- Transactional persistence and audit/outbox.
- Public search indexing that excludes suspended, withdrawn, expired, non-consented and non-public records.
- Consent revocation propagation, expiry worker, notifications, abuse reporting and appeal path.
- Country-specific legal review of provider listings, counselling/legal-information categories, advertising/endorsement and consumer disclosures.

## 2. Agent emergency kill-switch correction — post-merge evidence

PR #296 corrected the inverted kill-switch condition and added fail-closed malformed approval expiry validation.

PR-head CI:
- Frontend navigation #50682004778 — **success**.
- Frontend build/tests #50682004772 — **success**.
- Recovery governance #50682004738 — **success**.

Post-merge CI on `22aaba573f32da99c91ed31f776c54ec663966e3`:
- Frontend build/tests #50682071075 — **success**.
- Recovery governance #50682071074 — **success**.

This confirms the merged pure contract and selected governance/frontend checks. It does not prove atomic kill-switch enforcement in a distributed worker, fencing, durable queue state, tool sandboxing or real provider side effects.

## 3. Round326 and Round327 documentation post-merge evidence

- Round326 global ecosystem research PR #293 merged as `332cfcca854a2f58727fd4cf697678a407e8cbdd`; post-merge recovery governance #50681952082 — **success**.
- Round327 kill-switch documentation PR #297 merged as `412386d34fca70537d214310b2bafec85daaa158`; post-merge recovery governance #50682199672 — **success**.
- Round325 documentation PR #291 merged as `a54304ea8d4f319616f350896e2710d386b35051`; post-merge recovery governance #50681632528 — **success**.

## 4. Current release boundary

Production remains **NO-GO**. The repository has an expanding set of focused, CI-verified domain contracts. These are not a complete integrated root application, authenticated API/worker runtime, durable provider-backed service or fully demonstrated end-to-end member journey.

No secrets or member personal data are committed.
