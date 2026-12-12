# Round 116 — P0/P1 remediation candidate integration matrix (2026-12-12)

## Purpose
Consolidate the live issue blockers with the already documented Round23 candidate remediations. This matrix prevents two opposite errors: redoing work that has a recorded candidate patch, and marking a candidate-only change as integrated or operational.

**Repository integration state:** none of the application source changes below is in canonical `main`. The active PRs #85/#87/#88 are separate draft branches; the Round125–Round129 patch payloads are not part of those PRs. Candidate evidence is not runtime acceptance.

## Remediation matrix

| Priority / issue | Finding | Existing candidate evidence | Candidate validation | Remaining integration / acceptance |
|---|---|---|---|---|
| P0 #1 — protect `main` | Branch protection is disabled; connected integration receives HTTP 403 for protection administration | Issue #1 records the live API finding | Not applicable | Repository owner/admin must enable a ruleset: PR required, review, conversation resolution, required CI, no force-push/deletion. Recheck branch API after admin action. |
| P0 #47 — 97 requirements | Requirement evidence is not complete at row-level acceptance | Register: 97 unique rows, 26 workstreams, 7 phases. Round123 structural QA; Round124 reports 90/90 candidate file hashes verified against Round23 archive | Structural QA and archive/hash verification are recorded; 45 requirements explicitly lacked dedicated acceptance tests in Round123 | Add 45 requirement-specific acceptance tests; validate every mapping against selected source lineage; retain all 97 as UNVERIFIED until risk-appropriate runtime acceptance. |
| P1 #54 — Iteration16 drift | Round20-derived candidate lacks selected concurrency, CSRF, aggregation, proxy/CSP and audit controls from Iteration16 | Round125 active-request uniqueness; Round128 cookie-CSRF Origin/Referer guard; Round121 static drift audit. Round127 adds conditional appointment transitions and explicit permission gate. Round129 strengthens demo lifecycle cleanup/audit | Round125: 256 offline tests; Round127: 258; Round128: 268; Round129: 276. These are sequential candidate claims, not live DB/browser tests | Recover exact patch bytes and replay from immutable parent; reconcile 66/69 divergent shared paths; add replica-set race/index tests, CSRF HTTP/browser tests, aggregation adversarial tests, proxy spoofing tests and CSP browser tests. Review one-active-Wali policy against multi-guardian requirements. |
| P1 #32 — global audit integrity | Shared audit helper can swallow persistence failure while privileged mutations succeed | Round129 adds fail-closed audit intent/completion/rollback for demo seed/cleanup only; Round76 candidate notes describe a narrow MAC settings intent pattern | Round129 reports 276 offline tests and failure-injection contracts for demo lifecycle | Global mutation inventory and transaction/outbox still outstanding. Do not infer that demo lifecycle hardening fixes tenant settings, plans/status, provisioning, MFA, moderation, role/chapter or other privileged routes. Add durable outbox, failure-injection, replica-set transaction tests and operator reconciliation. |
| P1 #6 — reproducible build | Dependencies/lockfile unavailable; npm registry DNS refused | Round115 records 0/15 runtime preflight | Local offline suite passes; dependency-backed build does not | Restore trusted registry/mirror or verified cache; install from authoritative manifest, generate real lockfile, run clean frontend/backend builds. |
| P1 #4 — demo cleanup | Linked records/evidence/legal holds may escape cleanup; audit must fail closed | Round129 describes linked inventory, legal-hold blocking, evidence-first deletion, retry and strict seed/cleanup audit | Candidate offline suite 276/276; focused failure-injection contracts | Recover patch bytes into selected source; run disposable MongoDB + object-storage integration, legal-hold and retry tests. Never run destructive cleanup on production during recovery. |
| P1 #3 — MAC demo controls | Enable/disable/hide/remove lifecycle not canonical/runtime verified | Round118/24/25/26/129 docs describe candidate lifecycle and visibility work | Candidate/offline evidence only | Integrate complete MAC routes/UI, server-enforced visibility in query/aggregation paths, audit, and live lifecycle/browser tests. |
| P0 source integration | Canonical `main` has no application source roots | Round114 live tree recheck; PR #85 is a shell foundation only | Governance checks pass on PR branches | Transfer exact selected source with provenance through a dedicated reviewed PR after branch protection and source reconciliation. |

## Round125–Round129 patch provenance currently documented
- Round125 active-request uniqueness: `22edc10121f87d4a874c99366d5813124df81bf33ea1ec686cf094539eb619e2`.
- Round126 predecessor referenced by Round128: `e2ff8bcacd1e19544d4aa29b2847a06fe78a69373eaaf8a00531f84a8fdad448`.
- Round127 appointment concurrency/authorization: `1ee20ab0c2cdd436fac95f9b432b4342a12c0ed0b408935f6b469200a65eb604`.
- Round128 cookie-CSRF Origin/Referer guard: `0452305156a6faa9a9a5cac7425253d27d51e626b326a3431d47dba8943f4fe4`.
- Round129 demo lifecycle cleanup/audit hardening: `e2d735db1a7d55162078781b05fadbedbb639ad9c194f7f2744ec8cfe9fca7e0`.
- Parent Round23 archive SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.

The hashes above are recorded provenance claims from the candidate reports. They are not independently recomputed in this document. The exact patch byte streams must be retrieved and re-hashed before replay; a hash string alone is not a patch artifact.

## Execution order to minimize rework
1. **Repository governance:** administrator protects `main`; verify actual ruleset and required checks.
2. **Source artifact recovery:** retrieve exact Round23 archive and Round125–Round129 patch bytes; verify hashes; replay sequentially into a new named candidate; preserve Round20 and Iteration16 independently.
3. **Security reconciliation:** port Iteration16-only aggregation/proxy/CSP/source-audit controls without losing Round20 update-pipeline and tenantId mutation protections; resolve all divergent shared files in the ledger.
4. **Critical runtime integrity:** global audit transaction/outbox, unique-index duplicate preflight and race tests, CSRF middleware HTTP tests, tenant-boundary tests, demo lifecycle and evidence storage tests.
5. **Frontend/backend integration:** transfer full Round23 frontend and selected backend; wire API/session/tenant/consent; complete missing product workflows; keep preview-only roles non-authoritative.
6. **Build and acceptance:** restore trusted dependencies and genuine lockfile; clean build; disposable MongoDB replica-set/API; browser E2E/accessibility; backup/restore; non-production deployment smoke tests.
7. **Release:** production remains NO-GO until all P0/P1 gates and all 97 requirement acceptance records pass.

## Current decision
The candidate reports show meaningful remediation work exists and should be recovered rather than rewritten. They do not show that those patches are in the active PR branches, canonical `main`, or a live runtime. Keep PRs draft and all 97 requirements UNVERIFIED — NOT ACCEPTED until the above evidence is delivered.
