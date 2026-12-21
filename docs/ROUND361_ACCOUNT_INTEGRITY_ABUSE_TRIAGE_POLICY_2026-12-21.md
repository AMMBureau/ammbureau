# Round361 — account-integrity abuse triage policy — 21 December 2026

## Delivery

PR #360 merged at `6a69f95ecb3e6b4db522bf87ada0c218c2d0e01f`.

Added:
- `server/accountAbuseRiskPolicy.mjs`: explainable, allowlisted account-integrity signal scoring.
- `scripts/account-abuse-risk-policy-tests.mjs`: dependency-free regression suite.
- `.github/workflows/account-abuse-risk-policy.yml`: dedicated Node 22 test workflow.
- Updated `.github/workflows/recovery-governance.yml` to execute the new policy suite.

## Safety properties

- Only explicitly allowlisted signal codes are accepted.
- Each signal must be corroborated and include an opaque evidence reference.
- Duplicate copies of one signal family contribute only once.
- Protected characteristics and inferred personal characteristics are excluded.
- Member-reported allegations alone are not accepted as signals.
- Output is a review recommendation only. The policy never blocks, suspends, verifies or penalizes an account.
- High scores recommend expedited trained human review, evidence preservation and an opportunity for member response.

## Verification

Exact PR head: `08f0d5ec1befecfed71caf0d278e7282fd9a3bc9`.
- Dedicated account-abuse risk policy workflow: PASS.
- Recovery governance: PASS, including the new account-abuse policy test step, tenant/privacy contracts, model registration, active-request index preflight and recovery artifact integrity.

Post-merge main recovery governance run: https://github.com/AMMBureau/ammbureau/actions/runs/50782307038 (status pending at time this report was drafted).

## Integration boundary

This is a pure policy module and CI-tested contract, not a live fraud-detection service, registration API integration, durable evidence store, or automated moderation system. Server callers must authenticate the signal source, bind evidence and processing to the correct tenant/account, enforce access control and route recommendations to trained human reviewers. No adverse account action may be taken solely from this score.

## Remaining work

Integrate the policy into authenticated account-security and safety-case workflows only after source lineage and API bootstrap are reconciled. Add tenant-scoped durable evidence, reviewer authorization, appeal/response handling, false-positive monitoring, bias assessment, audit/outbox coupling and live browser/runtime acceptance. Production remains **NO-GO**; the 97 requirements remain UNVERIFIED — NOT ACCEPTED.
