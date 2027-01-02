# AMMB live repository engineering checkpoint — 1 January 2027

**Repository:** https://github.com/AMMBureau/ammbureau  
**Base branch:** `main`  
**Audit branch:** `audit/2027-01-01-live-repository-engineering-checkpoint`  
**Scope:** Live tree and selected source/documentation inspection. This is a checkpoint, not a claim that the full ecosystem has passed exhaustive semantic or runtime acceptance.

## 1. Verified live repository baseline

A fresh GitHub recursive-tree request for `main` returned a non-truncated tree. The repository currently contains first-class `frontend/`, `server/`, `policy-engine/`, `integrations/`, `recovery/`, `scripts/`, `.github/workflows/`, and `docs/` areas. This corrects older audit statements that described the canonical repository as lacking application source.

The frontend contains `frontend/package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/`, and `tests/`. Its package scripts define Vite development/preview, a TypeScript-plus-Vite production build, and a Node test suite spanning frontend and server tests. The main React entry point is `frontend/src/App.tsx`.

The server directory contains policy, model and service modules alongside test files. The workflow directory contains dedicated frontend build/navigation workflows and multiple policy/security workflows, including FMP, tenant-query safety, recovery governance, privacy, MAC secret-injection, MAD cleanup and WooCommerce webhook security.

## 2. Important status boundary

Presence of source files, test files or workflows is not proof of operational end-to-end product behaviour. This checkpoint does not claim that:
- frontend production build or responsive browser acceptance passed on the current head;
- backend services are deployed or connected to production data/providers;
- live database, cross-tenant, browser E2E, accessibility or provider-sandbox tests passed;
- all 97 requirements have acceptance evidence;
- all documentation and every archive member have received human semantic review;
- the FMP five-component lifecycle is operational.

The 1 January five-component gap audit remains the current scoped FMP finding: CP and AROC have partial foundations; ACC is incomplete; AROCC is synthetic/shadow-only; ADW is readiness-policy-only. Production remains NO-GO pending end-to-end, jurisdictional, custody/provider, security and runtime gates.

## 3. Immediate parallel engineering workstreams

1. **Frontend responsiveness and UX:** inspect mobile/tablet/desktop layouts, navigation drawer and focus behaviour, overflow, forms, country/discovery filters, loading/error/empty states, accessibility and reduced-motion behaviour. Verify with browser E2E at defined viewport sizes; do not treat preview-only UI as live functionality.
2. **Backend/API:** map every route and service to authentication, authorization, tenant scope, consent, validation, idempotency, audit/outbox, failure handling and tests. Add negative cross-tenant tests and real MongoDB replica-set integration coverage where infrastructure is available.
3. **FMP parallel delivery:** CP/ACC intake and reconciliation; AROC agreement entitlements; AROCC production calculation and payable-instruction boundaries; ADW beneficiary/provider/finality/reconciliation. Preserve shadow-only separation and never enable real payouts without legal, custody, provider and security approvals.
4. **Platform modules:** continue MAC/MAD, chapters/events/services, developer platform, WordPress/WooCommerce, privacy/data rights, notifications, moderation/appeals, billing/entitlements and observability as independently testable workstreams.
5. **Recovery and source lineage:** reconcile Round20/Round23/Iteration16 and later candidate evidence against current canonical source; do not import historical snapshots without manifest, checksum, parent-lineage and semantic review.
6. **Documentation governance:** reconcile dated status claims against current source and fresh CI; maintain a supersession map; inventory archives and verify hashes; preserve historical records rather than silently rewriting them.

## 4. Required evidence before status promotion

For each module, record separately:
- source implementation and exact commit;
- unit/property/contract tests;
- build/typecheck/lint results;
- database/migration and concurrency results;
- authenticated API and tenant-isolation results;
- browser E2E and responsive/accessibility results;
- provider sandbox and reconciliation results where applicable;
- staging, operational monitoring, backup/restore and rollback evidence;
- legal, privacy, jurisdiction and security approvals where required.

A test that has not run on the exact candidate revision is not a pass. A policy-only or mock-only test is not runtime proof. Missing infrastructure or credentials must be reported as a blocker, never simulated as success.

## 5. Current checkpoint conclusion

The live repository has materially advanced beyond the old source-absence description: frontend and backend source, tests and extensive workflows are present. However, the available evidence does not justify declaring the ecosystem fully operational or production-ready. Continue with parallel workstreams and promote implementation status only on reproducible evidence.

**Decision:** Production remains **NO-GO** until all applicable release gates are evidenced.
