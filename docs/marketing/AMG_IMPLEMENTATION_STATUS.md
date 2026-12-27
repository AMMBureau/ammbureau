# AMG implementation status

**Tracking:** [Issue #662](https://github.com/AMMBureau/ammbureau/issues/662)  
**Architecture:** [AMG advertising platform architecture](./AMG_ADVERTISING_PLATFORM_ARCHITECTURE.md)

## Current delivery boundary

| Capability | Status | Evidence / limitation |
|---|---|---|
| Product boundary and security architecture | Documented | PR #663; provider-independent and manual-first |
| Manual campaign draft policy | Implemented — PR #828 merged | Pure validation only; non-string currency coercion rejected; no persistence or authorization |
| Aggregate audience constraints | Implemented in policy helper — PR #828 test coverage extended | Fixed market, language and broad campaign-context dimensions; member-level and sensitive targeting rejected |
| Campaign registry and calendar UI/API | Not implemented | Requires canonical identity, tenant and persistence integration |
| Creative and asset library | Not implemented | Rights, version digest and approval binding remain outstanding |
| Review and approval workflow | Not implemented | No role or separation-of-duties enforcement in this policy helper |
| UTM and aggregate attribution | Not implemented | Consent, aggregation thresholds and retention contracts required |
| Provider adapters | Not implemented | Disabled; no external calls or credentials |
| Budget ledger, spend caps and kill switch | Not implemented | Draft budget fields do not reserve or spend funds |
| MAC secret lifecycle | Blocked | No credentials or secret values are handled here |
| WordPress publishing integration | Not implemented | AMMB Connect remains a separate public publishing surface |

## Safety boundary

The campaign policy helper accepts only a closed set of non-sensitive aggregate dimensions and returns drafts only. It does not persist records, authorize actors, write audit events, publish content, call providers, reserve budgets or spend money. It is not a substitute for server-side authentication, tenant authorization, consent review, durable audit or an approval workflow.

No member profiles, religious affiliation, match preferences, relationship details, private messages, Wali/family data, verification evidence, safety reports, identity documents, member identifiers or CRM exports may enter campaign targeting or provider payloads.

## Next implementation gates

1. Reconcile this helper with canonical identity, tenant, privacy, audit and MAC contracts.
2. Add persistence only behind authenticated tenant-scoped service boundaries and durable audit/outbox behavior.
3. Add campaign state-transition and approval policies with separation of duties.
4. Add creative version digests, public-destination review and claim/safeguarding gates.
5. Add aggregate-only UTM/measurement contracts, consent/withdrawal and small-cell suppression.
6. Add mock/read-only provider adapters with outbound field allowlists; keep write capabilities disabled.
7. Add budget reservation concurrency, caps, alerting and kill-switch tests before any provider write path.

**Release status:** development candidate only; no provider integration, publication or spend is enabled.


## Round623 — campaign input integrity hardening (27 December 2026)

PR #828 merged at `22d01a43680321d8508e2df115b98d98b7fbff61`. Currency input is now explicitly required to be a string before regular-expression validation, preventing attacker-controlled coercion hooks. Added regression coverage for hostile currency conversion, array Proxy prototype-reflection traps and descriptor-reflection traps. Exact-head AMG policy, frontend build/tests and recovery governance passed (runs 52160896275, 52160896290 and 52160896349). This remains pure policy validation; campaign persistence, authenticated authorization, approvals, audit/outbox, provider delivery and budget execution are not implemented. See [Round623](../ROUND623_AMG_CAMPAIGN_INPUT_INTEGRITY_2026-12-27.md).
