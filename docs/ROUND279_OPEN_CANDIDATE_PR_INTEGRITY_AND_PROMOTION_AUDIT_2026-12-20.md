# Round279 — open candidate PR integrity and promotion audit

**Date:** 20 December 2026  
**Repository:** AMMBureau/ammbureau  
**Scope:** inspect the open recovery candidate PRs before promoting any source artifact.  
**Decision:** none of the reviewed candidates is safe to merge as application source.

## PR #37 — audit-integrity transactional-outbox design

- Draft and documentation-only.
- Describes a sound target architecture: transaction/outbox coupling, idempotency, bounded retry, tenant isolation, redaction, crash recovery and failure-injection acceptance tests.
- Does not modify application source and does not resolve issue #32.
- Disposition: retain as design guidance; implement only after an authoritative application source lineage is reconstructed.

## PR #43 — Round29 partial evidence

- Draft and explicitly incomplete.
- Preserves 2 of 8 manifest-declared changed files.
- Exact Round28 parent archive is missing; the test depends on a parent source file not included in this fragment.
- Files are deliberately under `recovery/partial-source/round29/`.
- Disposition: retain as evidence only; do not promote to application paths.

## PR #59 — Round130 durable audit intents

- Draft and documentation/evidence-only.
- Candidate scope covers tenant settings update, privileged MFA enrollment confirmation and privileged MFA disablement.
- Candidate report records 284 offline tests passing and 8 focused tests, but these results are candidate-specific.
- The legacy audit helper still swallows failures at other call sites; business mutation and intent completion are not transactionally coupled; there is no automatic reconciler or live MongoDB/browser verification.
- Depends on the Round129 patch and its exact parent lineage.
- Disposition: retain as partial evidence; not global audit-integrity remediation.

## PR #60 — Round131 audit source-lineage conflict

- Draft and documentation-only.
- Correctly records that Round98 and Round130 claims about audit-helper failure behavior cannot be treated as the same source lineage without exact source replay.
- The required Round97/98 and Round129/130 source payloads remain necessary to settle the conflict.
- Disposition: keep the conflict explicitly unresolved; do not infer a fix.

## PR #149 — Round221 CSRF patch artifact recheck

The PR's latest report claims the repository patch was replaced with exact replay-tested bytes:
- claimed SHA-256: `1e009aebd912951dc7b33048cc20581803b3cf85fc76c876add241780d999c73`;
- claimed size: 6,726 bytes;
- claimed Git blob SHA: `a6ff6640abca6a70a9264959730df199e24f6b6a`.

A fresh GitHub fetch of `recovery/patches/ROUND221_ROUND219_EXPRESS_CSRF_MIDDLEWARE_TESTS.patch` from `refs/pull/149/head` returned Git blob SHA `8457dd6245cc83f4dc0ba41081559fdc237c2e85`, which does not match the report's claimed blob SHA. Therefore the latest fetched repository bytes are not proven to be the exact replay-tested patch described by the report.

The fetched patch contents show the expected Round221 CSRF middleware changes, but content similarity is not byte identity. The patch must be exported from the exact replay-tested working tree, committed, fetched back, and hash-checked before the PR can be considered merge-ready. Its candidate-specific 255/255 offline result is not live HTTP or production acceptance.

## Cross-PR promotion decision

- Do not merge PRs #37, #43, #59, #60 or #149 as application-source changes.
- Preserve the Round29, Round130, Round131 and Round221 candidate evidence without overlaying it on canonical `main`.
- Resolve exact parent/source payloads and replay complete chains before porting behavior into a single coherent application integration branch.
- Keep production **NO-GO** until reproducible install/build, live authenticated API/browser, MongoDB transaction/outbox, tenant-isolation, CSRF/session/MFA, privacy-erasure, autonomous-agent and MAC/MAD deployment acceptance all pass.

## Next implementation sequence

1. Recover and hash exact Round24–Round30, Round97–Round98, Round129–Round131 and Round219–Round221 parent/payload chains.
2. Reconcile audit helper behavior and every privileged mutation across verified trees.
3. Reconcile CSRF middleware and direct middleware tests against the selected canonical server source.
4. Implement transactional audit/outbox behavior in the coherent integration candidate, not in isolated fragments.
5. Repair reproducible dependency installation and build before live runtime acceptance.
