# Round331 — agent approval expiry and cancellation safety

**Audit date:** 20 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Release decision:** **NO-GO**

## Verified change — Round330 / PR #300

PR #300 was merged to `main` as `bda5aa9873ab5f3731585ba66e50b2725d8790d8` after all three exact PR-head workflows passed:
- AMMB frontend build and tests
- AMMB frontend navigation tests
- AMMB recovery governance checks

The running-task cancellation transition now records `cancel_requested`, retains the lease, rejects completion/failure after the request, and requires the owning worker to acknowledge at a safe checkpoint while the lease remains valid. Queued and approval-waiting runs may be cancelled immediately.

This is a source-level state-machine contract. It does not provide durable distributed cancellation, process interruption, fencing, timeout/reaper behavior or a live worker runtime.

## Round331 candidate — PR #301

PR #301 proposes:
- a system-only `expire-approval` transition for approved runs that remain queued after the approval deadline;
- terminal `expired` status and expiry metadata;
- fail-closed behavior for non-system callers, malformed or unexpired deadlines, and unapproved runs;
- regression tests for expiry boundary and invalid states.

PR: https://github.com/AMMBureau/ammbureau/pull/301  
Head: `96cfa15ea912a7c9dfdbabca642dafe69fd3c14e`

At report creation, the PR is open and mergeable. No workflow runs were returned by the repository workflow-run query for the PR head; therefore the change is **not CI-verified and must not be merged yet**.

## Remaining operational work

1. Invoke approval expiry from a trusted durable scheduler/reaper.
2. Persist run state, approval state and audit events transactionally.
3. Enforce server-derived tenant identity and system-service authorization.
4. Ensure expired approvals cannot be consumed by delayed queue deliveries or stale workers.
5. Add idempotent scheduler retries, observability and dead-letter/recovery behavior.
6. Verify worker fencing, cancellation deadlines and recovery of workers that disappear before acknowledging.
7. Exercise the full lifecycle against a disposable database/queue and authenticated API.

## Ecosystem boundary

The agent remains a source-level foundation, not a live authenticated autonomous agent. Provider/model routing, governed memory, authorised RAG, sandboxed tool execution, multi-agent delegation, human handoff, durable budgets, cost limits, redacted observability and authenticated UI/API integration remain open.

The whole AMMB ecosystem remains **NO-GO for production** until the complete frontend and API are reconciled, clean builds are reproducible, security/privacy/accessibility checks pass, and authenticated staging proves the member, Wali, staff, MAC/MAD and agent journeys.

No secrets or member data are recorded here.
