# AMMB Autonomous Jurisdiction Intelligence & Policy Engine
## Operational architecture and enforceable decision contract

**Version:** 1.0.0 | **Date:** 30 December 2026  
**Status:** Architecture specified. Source implementation, runtime enforcement, legal approval and production readiness are NOT VERIFIED.

## 1. Mandate

Every AMMB action that affects a person, organisation, asset, transaction, service, data subject, legal relationship or public representation must be evaluated against the relevant jurisdictions and current policies before execution. This is a shared ecosystem control plane, not a Finance-only feature.

**Fail safely:** missing material facts, unknown jurisdiction, stale/unsigned policy, evaluation failure, conflicting requirements or missing evidence must produce HOLD or DENY for material actions. Never infer legal permission, licence, consent, eligibility or clearance.

## 2. Mandatory coverage — no module exclusions

Policy enforcement is required for: identity/authentication/registration/recovery/MFA/passkeys; profiles/preferences/search/discovery/matching/introductions; Wali/family/guardian workflows; verification/identity/biometrics/fraud; messaging/media/notifications/email/SMS/social/community; safety reports/moderation/complaints/appeals; chapters/events/local communities; services/directories/marketplace; billing/subscriptions/pricing/refunds/entitlements/tax; Finance, Monetization & Partnerships (CRM, due diligence, packages, contribution capture, agreements, funding, revenue attribution, ledger, return eligibility/calculation, wallets, payouts and reporting); WooCommerce and commerce extensions; developer platform/APIs/SDK/OAuth/webhooks; Marketing & Growth/advertising/analytics/cookies; autonomous agents and AI workflows; hosting/storage/backups/monitoring/incident response/export/erasure/MAC/MAD; workforce, contractors, vendors and institutional partners.

A new module cannot launch without declaring policy domains, data classes, jurisdiction inputs, enforcement hooks, evidence and tests.

## 3. Jurisdiction resolution

### 3.1 Context facts

Use only necessary and lawfully obtained facts, with source, confidence, timestamp and purpose:
- Tenant/entity establishment and operating locations.
- User/member/data subject residence or service location where relevant and reliably known.
- Counterparty, guardian, beneficiary, sponsor, seller or payout recipient location.
- Place where service, solicitation, event, contract, transaction or regulated activity occurs.
- Collection, access, storage, processing, disclosure and transfer locations for data.
- Hosting, processor, payment, wallet, network, marketplace and provider footprint.
- Governing-law clauses, mandatory local-law constraints and binding orders.
- Age/capacity/consumer or professional status only where necessary and lawfully verified.

Do not infer nationality, religion, ethnicity, legal status, age or precise location from weak signals. Use coarse location where sufficient. Do not retain raw geolocation by default.

### 3.2 Jurisdiction graph

Resolve actors, establishments, service locations, data locations, providers, assets and legal relationships into potentially applicable jurisdictions. Record territorial scope, connecting factors, mandatory rules, cross-border restrictions and unresolved conflicts. A contract's chosen governing law does not displace mandatory law.

### 3.3 Unknown/conflicting rules

Missing material facts → HOLD/DENY. Conflicting rules → preserve conflict and escalate qualified interpretation; apply protective compatible controls provisionally without claiming the conflict is legally resolved. Unverified licence/permission → do not offer regulated activity. Stale/expired high-risk rule → fail closed. Unsupported market → disable affected feature. Emergency exception must be narrow, logged, least-privilege, time-limited and retrospectively reviewed.

## 4. Components

1. Jurisdiction Registry: codes, scope, relationships, effective dates, authoritative sources, owner and review status.
2. Policy Registry: versioned policies/rules, scope, dependencies, priority, effective dates, approvals and tests.
3. Context Resolver: purpose-limited facts and jurisdiction graph.
4. Policy Decision Point (PDP): deterministic, explainable evaluation.
5. Policy Enforcement Points (PEPs): API gateway, services, queues, UI actions, data access, payment/provider adapters and agent tools.
6. Evidence Service: consent, notice, identity/eligibility, legal basis, contract versions, screening and provider evidence.
7. Change Monitor: authoritative-source tracking, expiry, provider restrictions and drift; unreviewed changes are not auto-promoted.
8. Exception/Case Management: holds, appeals, legal review, expiry and re-evaluation.
9. Audit/Observability: tamper-evident decisions, metrics, alerts and simulation.
10. Release Governance: signed bundles, shadow tests, canary, rollback and effective-time scheduling.

## 5. Decision API contract

Request fields: decision_id, request_id, tenant_id, actor/service identity, action, resource type/id, module, purpose, counterparty roles, jurisdiction facts with provenance/confidence/timestamps, data classes and destinations, transaction details where relevant, contract/notice/consent/evidence references, requested execution time and policy bundle version.

Response fields: effect; stable reason codes and explanation; applicable jurisdictions and unresolved facts; policy IDs/versions/effective dates; obligations and required controls; evidence references; timestamp; expiry/re-evaluation time; risk tier; escalation route; audit correlation ID.

Effects:
- PERMIT: all requirements satisfied for this exact actor/action/resource/purpose/tenant/time.
- PERMIT_WITH_CONTROLS: only after PEP verifies all listed controls.
- HOLD: unresolved facts/evidence/rule; no irreversible side effect.
- DENY: prohibited or ineligible; no retry absent material change or successful appeal.
- INDETERMINATE: internal state; translate to HOLD for material/high-risk actions.

Timeout, malformed response, missing bundle, signature failure or registry outage must never mean permit. A permit is scoped and expires; it is not global reusable clearance.

## 6. Policy precedence

Operational evaluation includes mandatory law/binding orders; binding regulatory conditions; valid applicable contracts; AMMB global baseline; jurisdiction overlays; tenant settings; module/workflow rules. This is not a legal conclusion resolving conflicts between legal systems. Escalate unresolved legal conflicts. Tenants cannot weaken mandatory privacy, security, safety, anti-fraud or compliance baselines.

## 7. Mandatory global policy domains

Governance/entity authority; jurisdiction availability; privacy/data protection/transparency/lawful basis/purpose/minimisation/rights/retention/erasure/transfers; security/identity/access/secrets/encryption/vulnerability/incident response; eligibility/age/capacity/safeguarding; consent/notices/cookies/communications; consumer protection/pricing/subscriptions/refunds/accessibility; content/moderation/IP/harassment/appeals; marriage matching/introductions/Wali privacy/fairness; verification/biometrics/fraud; financial promotions/contributions/donations/sponsorship/financing/returns/payments/wallets/custody/sanctions/AML/tax/accounting; marketplace/sellers/product safety; workforce/vendors/procurement; developer/API/app scopes/webhooks; AI/automated decisions/agent governance; records/legal holds/law enforcement; marketing/advertising/analytics; continuity/backups/residency/subprocessors.

## 8. Enforcement lifecycle

1. Caller requests action.
2. PEP authenticates caller, tenant and resource scope.
3. Resolver gathers only necessary permitted facts/evidence.
4. Jurisdiction graph and freshness are evaluated.
5. Signed, effective policy bundle is selected.
6. PDP evaluates all applicable policies.
7. PEP enforces deny/hold or all conditions.
8. Permitted action executes with idempotency key and bounded authority.
9. Outcome, evidence, versions and side effects are audited.
10. Monitor expiry/drift/change; re-evaluate before irreversible steps.

Long-running permits expire. Re-evaluate before payout submission, data disclosure/transfer, account restriction, contract activation and other high-impact steps.

## 9. Autonomous agents

Each agent requires named identity/owner, tenant scope, purpose, least-privilege allowlisted tools, budget/rate/time/transaction limits, per-side-effect policy evaluation, audit provenance, expiry/revocation and kill switch. Agents cannot self-grant permissions, edit policies, approve themselves, fabricate evidence, claim legal clearance, disclose secrets or bypass controls through delegation/retry/alternate tools. Human escalation is mandatory for legally ambiguous, high-impact or reserved decisions. Agent-generated text is not legal authority.

## 10. Privacy and security constraints

Minimise jurisdiction facts; segregate sensitive identity, relationship, finance and safeguarding data; enforce tenant isolation and purpose-bound access; encrypt data; store secrets only in an approved vault; never commit secrets/private keys/seed phrases; retain tamper-evident audit evidence only under a validated schedule; reconcile erasure with lawful retention/legal holds; prohibit sensitive-trait profiling unless specifically lawful, necessary and reviewed.

## 11. Registry lifecycle

Every jurisdiction/policy record includes: ID, title, scope, domain, owner, authoritative source references, checked-at, effective-from/to, review-due, version, status, risk tier, approval references, machine rule/test references, supersedes and change summary.

Statuses: DRAFT, IN_REVIEW, APPROVED, SCHEDULED, ACTIVE, SUSPENDED, EXPIRED, RETIRED. Draft/in-review is never production legal permission. Expiry cannot silently leave a rule active. Emergency temporary rules require named authority, reason, narrow scope, expiry and retrospective review.

## 12. Regulatory change operations

Monitor official legislation, gazettes, regulators, courts and provider notices for every active market/domain. Record source URL, publication/effective dates, retrieval time, affected policy and confidence. Automated alerts create cases; qualified reviewers classify impact. Test adversarially; shadow compare; stage rollout; observe false permits/denials; preserve rollback. Protective restriction may be expedited under documented authority; widening permission requires review. Never auto-update legal rules from news, summaries or model output alone.

## 13. Metrics and critical alerts

Measure decision latency/volume; permit/deny/hold rates by jurisdiction/policy; unknown jurisdiction; stale evidence/bundle; PEP coverage; bypass attempts; errors/timeouts; unresolved case age; overdue reviews; rule-change lead time; false decisions; audit completeness; agent violations; cross-border holds.

Critical alerts: PEP bypass; unsigned/missing bundle; permit on evaluation failure; unbounded permit; stale high-risk rule; unexplained rule change; tenant-boundary violation; secret exposure; screening failure; duplicate/unauthorised payment; audit loss.

## 14. Acceptance gates — operational means verified

Not operational until evidence proves:
1. Registry schemas and source ownership.
2. Signed versioned bundles and effective-time selection.
3. Jurisdiction resolution with provenance/confidence/conflict handling.
4. Deterministic explainable PDP.
5. PEP coverage across every module/API/worker/integration/agent side effect.
6. Safe failure; no fail-open material action.
7. Evidence and immutable audit.
8. Proof of consent/legal basis/contract/notice version at decision time.
9. Change monitoring, cases and expiry alerts.
10. Simulation, staged rollout, rollback and emergency restriction.
11. Tenant isolation and authorization tests.
12. Privacy minimisation, retention and deletion tests.
13. Agent enforcement, revocation and kill-switch tests.
14. Cross-border data/payment/marketplace scenarios.
15. Signed coverage declarations and test evidence from every module owner.
16. Independent security and qualified legal/compliance review for each launch market.
17. Staging drills for hold, deny, appeal, re-evaluation, rollback and incident response.

## 15. Delivery phases and truthful status

A. Inventory modules/flows; define schemas, IDs, risk tiers, PDP/PEP contracts and owners.  
B. Implement registry, resolver, PDP, signed bundles, audit and case management.  
C. Integrate PEPs into identity, data access, messaging, matching, commerce, finance, API gateway, providers and agents.  
D. Research/review each intended market; encode effective-dated jurisdiction packs and tests; disable unsupported functions.  
E. Adversarial testing, independent reviews, staged deployment, monitoring, recovery and signed acceptance.

**This repository document records architecture only. It does not claim source-code implementation, runtime enforcement, legal approval, market clearance or production deployment.**

## 16. Accountability

Each policy has business and technical owners and relevant privacy/security/safeguarding reviewers; legal interpretation requires qualified jurisdictional review. High-risk policy authors cannot self-approve. Preserve approvals, exceptions and superseded versions.

**Principle: autonomy is conditional on verified permission. Automate lawful decisions and enforcement, never assumptions.**