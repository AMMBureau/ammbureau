# Round674 — live parallel engineering audit and continuation — 28 December 2026

## Canonical baseline

- Repository: `AMMBureau/ammbureau`
- Default branch: `main`
- Exact inspected main commit: `1ba5384917b72962dc10b7915ebf3b758c8849bc` (PR #928, external partnership prospectus).
- Recursive Git tree: 897 tracked entries; response not truncated.
- Main branch protection: disabled (`protected=false`, required status-check enforcement off). The connected GitHub integration does not provide the repository-administration capability needed to enable it.
- Root has no `package.json`. The isolated React/Vite workspace is `frontend/` with its own `package.json` and `package-lock.json`.
- `frontend/` contains `src/`, `tests/`, Vite and TypeScript configuration. Its README explicitly classifies it as a preview/navigation/accessibility foundation, not the recovered complete product frontend.
- `server/` contains selected policy modules, tests, models and tenant/lifecycle helpers. The inspected tree does not establish a complete authenticated server bootstrap, route graph, service layer or worker graph.
- `integrations/wordpress/` and `integrations/woocommerce/` exist; their presence is not proof of live API-connected integrations.
- The current main push workflow for `1ba5384` (recovery governance, run 52463060053) completed successfully. The latest observed frontend build/test success is on main commit `3dd21e0` (run 52461522217); do not attribute that build result to the later documentation-only commit without a corresponding run.

## Open pull requests and handling

Live open-PR inventory:
- #907 — Round664 documentation checkpoint. Its recorded baseline predates the current main head and the later FMP/prospectus merges; reconcile before merge. Do not treat its old tree counts or baseline as current.
- #149 — Round221 Express CSRF recovery tests; draft/evidence only.
- #60 — Round131 audit-integrity lineage reconciliation; draft/evidence only.
- #59 — Round130 durable audit-intent candidate; draft/partial evidence only.
- #43 — Round29 partial source evidence; draft/incomplete parent chain.
- #37 — transactional audit/outbox design candidate; draft/design only.

No recovery/evidence draft is promoted to canonical application source by this checkpoint. Preserve the exact artifact/hash/parent requirements before any replay or merge.

## Live issue priorities

The current open issue inventory includes:
- #91 complete frontend recovery and operationalisation (P0).
- #160 historical source archive recovery and SHA-256 verification (P0).
- #1 main branch protection before canonical source integration (P0).
- #6 reproducible full-application dependency installation/build (P1).
- #54 Round20/Iteration16 concurrency and security reconciliation (P1).
- #32 durable audit integrity / transactional outbox (P1).
- #420 independent privacy review in data-rights workflows (P1).
- #453 authenticated cross-border assessment registry and universal egress enforcement.
- #728 Developer Platform; #729 WooCommerce; #646/#654 WordPress/AMMB Connect.
- #110 MAC deployment control plane; #3/#4 MAD demo-data lifecycle.
- #90/#103 shared agent and Telegram integration.
- #910/#911 FMP foundations and global partner/funder diligence.

## Parallel engineering lanes

| Lane | Verified repository boundary | Next executable work and acceptance gate |
|---|---|---|
| Source recovery and complete frontend (#91, #160, #30, #47, #54) | A preview frontend and selected backend policies are in main. Round20, Iteration16, Round23 and historical patch artifacts remain separate lineage inputs. | Recover exact source bytes; independently hash and replay from verified parents; produce a path-level provenance and security disposition matrix. Do not overlay candidates onto main. |
| Full build and application runtime (#6) | Frontend-only package and lockfile exist; no root application package manifest or complete server bootstrap is verified. | Establish the authentic full application dependency graph from recovered source, then clean install, typecheck, server build, frontend production build and browser E2E. Do not fabricate a root manifest or server entrypoint. |
| Tenant, auth and concurrency (#54) | Tenant-safety policies and active-request index preflight helpers/tests exist. | Reconcile them with actual recovered route/model contracts; run disposable replica-set migration preflight and concurrent request tests before any index write. |
| Audit and outbox (#32, #37, #59, #60) | Audit model middleware and partial intent/outbox evidence exist; #37 is design-only. | Recover complete mutation call graph; implement transactional business-write plus audit/outbox intent in bounded source-backed slices; verify replica-set transaction, crash, retry, redaction and tenant isolation. |
| Data rights (#420) | Selected data-rights, erasure, legal-hold and reviewer policy/model foundations exist. | Wire independent reviewer identity and trusted actor/tenant/subject derivation into authenticated handlers; implement legal-hold registry and bounded erasure execution with durable receipts and backup propagation. |
| Cross-border transfer (#453) | Assessment adapter, consent-state and onward-transfer policies exist; #915 and subsequent hardening are policy-level. | Implement tenant-scoped authenticated assessment lifecycle, independent approval/revocation, expiry workers and enforcement at every actual egress adapter; add processor-specific runtime tests and counsel-reviewed configuration. |
| Developer Platform (#728) | Registration/OAuth policy primitives and PKCE tests exist; registration remains non-persisted and non-operational. | Add authenticated tenant/owner authorization, persistent app lifecycle, reviewer separation, scoped credentials through MAC vault references, sandbox, webhook lifecycle, SDKs and monitoring. |
| WooCommerce (#729) | Plugin foundation and webhook signature/context policy exist; policy does not persist deliveries. | Add authenticated store binding, durable unique inbox/dedupe, outbox, idempotent effects, retry/dead-letter and store disconnect/privacy lifecycle; verify against disposable real WooCommerce runtime. |
| WordPress / AMMB Connect (#646/#654) | Public CTA/shortcode/block and security/compatibility foundations exist; no authenticated member API integration is claimed. | Complete supported-version/multisite matrix, Plugin Check/PHPCS, package/upgrade/uninstall tests, accessibility/RTL/localization and release ZIP. Gate member API connection on backend readiness. |
| MAC/MAD (#110, #3, #4) | Architecture and isolated candidate evidence exist; operational vault, provider adapters and secure provisioning route are not verified. | Recover exact MAC/MAD source and vault contract; implement authenticated, audited, write-only provisioning, provider registry/adapters, dry-run, environment sync, rotation/revocation, release/rollback and demo lifecycle. |
| Member/community product | Preview screens and selected lifecycle/domain contracts exist; most journeys are not connected to authenticated persisted APIs. | Reconcile each module—registration, profile, discovery, introductions, Wali/family, verification, moderation, safety, chapters, events, messaging/media, notifications, billing—to trusted API, tenant/consent/audit and worker contracts. |
| Shared agent and Telegram (#90/#103) | Bot identity and requirements recorded; no vault provisioning, webhook activation or staging E2E verified. | Wait for MAC's secure vault/write-only provisioning prerequisite; then implement authenticated webhook, replay protection, least privilege, human approval, rotation/revocation, audit and staging acceptance. |
| FMP and global participation (#910/#911) | Safe package/domain foundations and external prospectus are merged; no live contribution acceptance, ledger, ROI entitlement or payout capability is established. | Continue jurisdiction-by-jurisdiction legal/tax/regulatory/Sharia review, partner due diligence and ledger reconciliation foundations. No solicitation, payout, custody or return promise before approvals and operational controls. |

## CI and release evidence

- Successful main workflow evidence exists for the FMP merges and prospectus merge. The prospectus merge's push-triggered recovery-governance run is successful.
- The frontend build/test workflow passed on main commit `3dd21e0c372b4ce99814a4014718844bbb24dd81`; this is isolated frontend workspace evidence only.
- The current `main` commit `1ba5384917b72962dc10b7915ebf3b758c8849bc` has a successful recovery-governance run. No corresponding frontend build is asserted here.
- CI success is not authenticated application runtime, live MongoDB, WordPress/WooCommerce runtime, staging or production acceptance.

## Controls and release decision

- Production remains **NO-GO**.
- Main branch protection remains disabled and requires repository-admin action.
- No live database migration, destructive cleanup, production deployment, external integration activation, Telegram webhook registration, MAC vault write or real-money FMP activity is performed by this checkpoint.
- Never commit secret values, credentials, member personal data or private evidence.
- Do not close issues based only on policy helpers, preview UI, documentation, offline candidate tests or CI.
- Continue parallel, bounded implementation wherever exact source contracts and dependencies permit. Where source lineage or runtime prerequisites are missing, recover evidence and build the prerequisite rather than inventing an interface or claiming completion.

## Next checkpoint exit criteria

1. Refresh source archive inventory and exact SHA-256/parent-chain evidence for Round20, Iteration16, Round23 and missing historical payloads.
2. Produce a reproducible candidate branch only after provenance reconciliation and conflict/security review.
3. Establish clean, deterministic build of the complete recovered application, not just the frontend preview workspace.
4. Implement authenticated service slices backed by verified models and route contracts; add focused tests at each boundary.
5. Obtain disposable MongoDB replica-set and browser E2E evidence for tenant isolation, auth, audit, privacy and lifecycle operations.
6. Record each result with exact commit, workflow run, test scope and residual blockers. Keep production NO-GO until all release gates pass.
