# Round348 — autonomous-agent approval/idempotency binding

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Implementation PR:** [#322](https://github.com/AMMBureau/ammbureau/pull/322)  
**Merge commit:** `b12b57b2b705b0149b72c2c858f9debb0aac09a2`

## Finding

Agent approvals were bound to tenant, request, actor, tool and risk, but not to the operation idempotency key. A persisted approval record could therefore be replayed against a different operation key if request identity were reused or persisted data were corrupted.

## Change merged

PR #322:

- Stores the run idempotency key in the approval record created by the lifecycle state machine.
- Rejects an approval whose idempotency key differs from the run during worker start.
- Rejects mismatched approval idempotency keys during system approval expiry/reconciliation.
- Extends policy-evaluator approval scope to include the action idempotency key.
- Adds lifecycle and policy regression tests for replay across different operation keys.

The exact PR head was `42a5b52bc2000e32f09a7d8310c100a58f655c4c`. All five PR-head checks passed: frontend build, recovery documentation invariants, tenant isolation/privacy contracts, Round118/Round123 recovery artifact integrity and frontend navigation tests. The change was squash-merged as `b12b57b2b705b0149b72c2c858f9debb0aac09a2`.

## Runtime boundary

This is a pure policy/state-machine contract improvement. It does not itself provide cryptographic approval signatures, authenticated approver identity, durable transactional persistence, an atomic idempotency ledger, distributed fencing or enforcement at every external side effect. Those remain required in the authenticated agent service and worker runtime.

## Whole ecosystem release status

The global research baseline remains Round326/Round333, with implementation audit Round344 and security/recovery reports Round346/Round347. The 97-requirement traceability register remains UNVERIFIED — NOT ACCEPTED until row-level source, test and runtime evidence is accepted. Production remains **NO-GO** pending complete frontend/source integration, reproducible full-app build, authenticated API/workers, tenant/security/privacy runtime verification, MAC vault/provider adapters, end-to-end testing, accessibility/localization, backup/restore and staging evidence.

No secrets, credentials or private member data are included.
