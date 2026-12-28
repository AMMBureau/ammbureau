# Round665 — parallel engineering execution: FMP safe foundations — 28 December 2026

## Execution baseline

- Repository: `AMMBureau/ammbureau`
- Base: `main` at `4933dbdf3ca6382890df858b753ea7b7a1f2bd45`
- Work branch: `feature/fmp-safe-foundations-round665`
- Scope: isolated, pure policy primitives and Node test coverage for issue #910.
- No production configuration, partner records, personal data, credentials, wallet destinations, provider connections or funds were accessed or changed.

## Implemented on the feature branch

1. `server/partnerSupportPackagePolicy.mjs`
   - Separates donation, grant, sponsorship, in-kind and recoverable-grant classification.
   - Rejects investment from the non-return package path and rejects financial-return promises.
   - Requires documented repayment terms for recoverable grants.
   - Rejects partner entitlements that grant member-data access or influence over safety, moderation, verification or matching.
   - Uses exact own-data snapshots and fails closed on accessor-backed/hostile input.

2. `server/financeLedgerPolicy.mjs`
   - Validates balanced double-entry journals using integer minor units and a single ISO-style currency code.
   - Requires each fund class to balance independently, preventing cross-fund netting.
   - Rejects malformed, sparse, accessor-backed, duplicate, non-positive, floating-point and overflowing entries.
   - Returns immutable defensive snapshots.
   - This is a validation primitive only; it is not a persistent ledger, transactional posting service, period-close process or audit outbox.

3. `server/roiShadowCalculationPolicy.mjs`
   - Implements deterministic capped revenue-share accrual arithmetic in integer minor units.
   - Explicitly labels results `synthetic_shadow_only` and always returns `payoutInstructionCreated: false`.
   - Rejects invalid currency, rate, amounts and untrusted record shapes.
   - It does not calculate an approved investment return, determine eligible receipts, create a payable, or initiate a transfer.

4. Added focused tests:
   - `server/partnerSupportPackagePolicy.test.mjs`
   - `server/financeLedgerPolicy.test.mjs`
   - `server/roiShadowCalculationPolicy.test.mjs`

## Verification status

- Source and tests are committed to the isolated branch.
- Added `.github/workflows/fmp-policy-tests.yml` to run the three focused Node test files on every relevant push and pull request.
- Replaced floating-point intermediate multiplication in the shadow calculator with exact `BigInt` integer arithmetic and added a near-maximum-safe-integer regression test.
- Exact-head FMP policy CI was triggered after these changes; result remains pending until GitHub Actions completes.
- No test pass is claimed until the exact-head workflow reports success.
- No live route, database persistence, authenticated partner portal, double-entry posting, independent audit, or payout adapter has been implemented in this slice.
- FMP remains non-operational and synthetic-only. ROI-bearing products, partner wallet registration, custody, provider payout activation and automated payments remain **NO-GO**.

## Parallel work still outstanding

- Continue full frontend and historical source recovery (#91, #160, #47, #54, #30) without merging incomplete lineage.
- Continue complete reproducible build and authenticated server graph work (#6).
- Continue independent data-rights review/erasure and universal cross-border egress enforcement (#420, #453).
- Continue transactional audit/outbox recovery and implementation (#32, #37).
- Continue Developer Platform OAuth persistence/token lifecycle (#728).
- Continue WooCommerce durable webhook inbox/outbox, tenant-bound store lifecycle and privacy integration (#729).
- Continue WordPress release/accessibility/compatibility acceptance (#646, #654).
- Continue MAC/MAD vault, provider adapters and demo-data lifecycle (#3, #4, #110).
- Continue agent runtime and Telegram secret-provisioning prerequisites (#90, #103).
- Continue Phase 2 monetization validation and country/provider/funder due diligence (#911).

## Acceptance and release decision

This is a bounded implementation slice, not completion of issue #910 or the wider engineering programme. Merge only after exact-head tests and review. Production remains **NO-GO**; no production deployment, destructive cleanup, real funds, investor solicitation, secrets or wallet payouts are authorized by this change.
