# Round362 — account-abuse signal prototype and accessor hardening — 21 December 2026

## Delivery

PR [#362](https://github.com/AMMBureau/ammbureau/pull/362) merged to `main` at `d819a17b7c7377984667a6df9885ffd5efe1eb86`.

Changed:
- `server/accountAbuseRiskPolicy.mjs`
- `scripts/account-abuse-risk-policy-tests.mjs`

The policy now accepts only plain signal records and requires own data properties for `code`, `corroborated` and `evidenceRef`. Inherited properties, accessor-backed values and class instances are rejected before scoring. Regression coverage exercises inherited-field attempts, `Object.prototype` pollution, accessor getter side effects and non-plain instances.

## Verification

Exact final PR head: `ec5b764a1d498037fe00c91d4573074ca4184f3a`.
- Account-abuse policy workflow: PASS — https://github.com/AMMBureau/ammbureau/actions/runs/50783876455
- Recovery governance workflow: PASS — https://github.com/AMMBureau/ammbureau/actions/runs/50783876458

Post-merge main:
- Account-abuse policy workflow: PASS — https://github.com/AMMBureau/ammbureau/actions/runs/50783964219
- Recovery governance workflow: PASS — https://github.com/AMMBureau/ammbureau/actions/runs/50783964443

The first test attempt exposed an overly specific assertion about which fail-closed validation ran first. The test was corrected to reflect the stricter plain-record boundary and supplemented with direct `Object.prototype` pollution coverage; the final exact-head and post-merge workflows passed.

## Scope and safety boundary

This remains a pure, dependency-free risk-triage contract. It recommends human review and never automatically blocks, suspends, verifies or penalizes a member. It is not integrated into authenticated registration, durable tenant-scoped evidence storage, reviewer authorization, appeals, moderation, audit/outbox transactions or live fraud detection. No adverse action may be based solely on this score.

All 97 requirements remain UNVERIFIED — NOT ACCEPTED. The complete authenticated application, reproducible whole-project build, live agent/MAC services and production acceptance remain outstanding. Production remains **NO-GO**.
