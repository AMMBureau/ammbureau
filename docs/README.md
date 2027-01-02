# AMMB Documentation Library

## Latest Round892 update

- PR #1261 merged ACC intake cancellation checkpoints: cancellation is observed before/after the bounded replay lookup and before/after record persistence; transaction rollback preserves intake/audit atomicity. Exact-head FMP policy suite passed 151/151.
- PR #1262 merged caller cancellation and bounded authorization/period verifier deadlines for shadow journal append/reversal. Exact-head FMP policy suite passed 153/153; frontend build, tenant/privacy, recovery and Round118/Round123 checks passed.
- MongoDB lookups remain bounded but are not forcibly interrupted by caller cancellation. ACC intake is not verified receipt; shadow journal is not live ledger posting. No live funds or payouts enabled.
- Previous Round890 automated corpus baseline: 776 text files, 750/750 catalogue entries, 1,118 local links, zero unresolved links and zero high-confidence credential-pattern findings; 24 public pages and four official destinations validated. This update triggers a new scan; human semantic/legal/privacy review remains open.
- Round892 report is indexed below. Production remains NO-GO.

## Previous Round890 update

- PR #1259 merged shadow finance journal verifier deadlines and caller cancellation as `c3df31ee02d2079cb6302c9e16a05e22a67b981a`. The service validates optional AbortSignal before session acquisition, bounds authorization/period verifiers, and checks cancellation after verifiers, idempotency lookup and shadow journal creation with transactional rollback.
- Exact-head FMP policy suite passed 149/149; tenant-query safety, frontend build, tenant/privacy and recovery checks passed; all six canonical-main checks passed. This is shadow-only cooperative cancellation, not live posting or complete end-to-end latency acceptance.
- Round889 canonical corpus scan: 775 text files; 749/749 catalogue entries; 1,114 local links; zero unresolved; zero high-confidence credential-pattern findings; 24 public pages and four official destinations validated. This Round890 docs PR triggers a fresh scan. Human semantic/legal/privacy review remains open.
- The searchable catalogue will contain **751** indexed files after this report is included. Production remains NO-GO.

## Previous Round889 update

- PR #1256 merged caller cancellation through the FMP agreement lifecycle as `a6f97bc6028ecc158a372d02503043c1645cce60`. Native AbortSignal is validated before session acquisition and propagated to authorization/governance/signature/evidence/activation verifier stages; cancellation is checked after verifiers, agreement lookup and compare-and-set.
- Exact-head FMP policy tests passed 141/141; frontend build, tenant/privacy and recovery checks passed; all five canonical-main post-merge checks passed. This is cooperative service-layer cancellation, not forced MongoDB command interruption, complete request deadlines or measured end-to-end latency.
- Round888 canonical corpus validation passed: 774 text files; 748/748 catalogue entries; 1,106 local links; zero unresolved links; zero high-confidence credential-pattern findings; 24 public pages and four official destinations validated. See [Round888](./ROUND888_ACC_RECONCILIATION_CANCELLATION_CHECKPOINT_2027-01-02.md).
- The searchable catalogue will contain **749** indexed files after this report is included. Human semantic/legal/privacy review remains open. Production remains NO-GO.

## Previous Round888 update

- PR #1253 merged ACC reconciliation cancellation checkpoints as `854c19e8045d2466def0c52e9ea47e0da2690cf2`. Caller cancellation is checked before and after both bounded tenant-scoped lookups, before/after statement-evidence verification, and after decision persistence; two regression tests prove later verification does not start after cancellation.
- All five exact-head checks and all five canonical-main checks passed: tenant-query safety, tenant isolation/privacy, frontend build, recovery documentation invariants and Round118/Round123 artifact integrity. This remains cooperative service-level cancellation, not a complete ACC lifecycle or measured end-to-end backend latency.
- Current canonical tree at source merge: 1,255 entries, including 780 `docs/` paths, 92 `frontend/` paths and 219 `server/` paths. The Round888 report will add one eligible catalogue item.
- Round888 PR-head run [53333046715](https://github.com/AMMBureau/ammbureau/actions/runs/53333046715) and canonical-main post-merge run [53333138907](https://github.com/AMMBureau/ammbureau/actions/runs/53333138907) both passed: 774 text files scanned; 748/748 eligible files and unique catalogue paths; 1,106 local links checked; zero unresolved links; zero high-confidence credential-pattern findings; 24 public pages and four official destinations validated. Human semantic/legal/privacy review remains open. Production remains NO-GO.
- The searchable catalogue will contain **748** indexed files after this report is included.

## Previous Round887 update

- PR #1251 merged caller cancellation through tenant-scoped CP support-package version recording. Pre-aborted requests are rejected before database session acquisition; cancellation propagates through the shared tenant transaction and package-management authorization adapter; package query/persistence is not started after cancellation is observed.
- Exact-head FMP tests passed 136/136; frontend tests passed 1,330/1,330; tenant/privacy and recovery checks passed. All canonical-main post-merge checks passed. This is cooperative service-layer cancellation, not full package publication, live contribution acceptance or end-to-end backend latency acceptance.
- Round886 remains the latest completed unchanged-docs scan (772 files; 746/746 catalogue entries; 1,099 links; zero unresolved links; zero high-confidence secret findings; 24 public pages and four official destinations). This documentation PR triggers a new scan. Human semantic/legal/privacy review remains open. Production remains NO-GO.
- The searchable catalogue will contain **747** indexed files after this report is included.

## Previous Round886 update

- PR #1249 merged caller cancellation through notification outbox claim and worker authorization; pre-aborted claims are rejected before database session acquisition, cancellation is passed into the shared tenant transaction and authorization adapter, and the outbox query is not started after cancellation is observed. The dispatcher only propagates the caller signal to claim; post-claim failure and completion remain independent for lease recovery and durable delivery completion.
- Exact-head worker tests passed 92/92, frontend tests passed 1,330/1,330, tenant/privacy and recovery checks passed; all canonical-main post-merge checks passed. This remains cooperative cancellation, not full ingress-to-response deadlines or measured backend latency.
- Round886 updates the current source, inventory and parallel programme. The latest completed unchanged-docs scan is Round885 (771 files; 745/745 catalogue entries; 1,096 links; zero unresolved links; zero high-confidence secret findings; 24 public pages and four official destinations). This documentation PR triggers a new scan. Human semantic/legal/privacy review remains open. Production remains NO-GO.
- The searchable catalogue will contain **746** indexed files after this report is included.

## Previous Round885 update

- PR #1247 merged bounded JSON response streaming as `904a8267dc3c975b2aafcb38e4bf78a1d1e91cc2`; exact-head frontend build/navigation, tenant/privacy, recovery documentation and Round118/Round123 artifact checks passed, as did all canonical-main post-merge checks. Native Fetch response streams are limited to 1 MB decoded bytes and cancelled on oversize. This is a transport safeguard, not complete server response limiting, authenticated frontend acceptance or end-to-end performance proof.
- Round885 refreshes the tree inventory and corrects stale landing/index/implementation/audit/global-register pointers. The latest completed unchanged-docs scan remains Round884 (770 files; 744/744 catalogue entries; 1,093 links; zero unresolved links; zero high-confidence secret findings; 24 public pages and four official destinations); this documentation PR triggers a new scan. Human semantic/legal/privacy review remains open. Production remains NO-GO.
- The searchable catalogue will contain **745** indexed files after this report is included.

## Previous Round884 update

- PR #1244 merged cooperative caller cancellation through notification email message loading and provider transport; exact-head and canonical-main worker/frontend/tenant/recovery checks passed. The Round884 report records the current tree inventory and triggers a fresh full-corpus integrity workflow. Round884 exact-head and canonical-main corpus scans now pass: 770 files, 744/744 catalogue entries, 1,093 local links, zero unresolved links, zero high-confidence secret-pattern findings, 24 public pages and four official destinations (runs 53327576452 and 53327674524). Human semantic/legal/privacy review and complete backend/frontend runtime acceptance remain open. Production remains NO-GO.
- The searchable catalogue will contain **744** indexed files after this report is included.


## Latest Round883 update

- PR #1240 is merged as `cac1fb9b3a4ce61897d47b9a937fa6473c4dca22`; all three exact-head checks passed. Round883 records the canonical-main correction, current frontend transport/responsive inspection and remaining parallel programme.
- The Round883 documentation PR triggers a fresh corpus integrity workflow. Its catalogue, byte-size, link and credential-pattern results must be reported only after CI completes; Round881 remains the latest completed whole-corpus baseline until then. Human semantic/legal/privacy review remains open.
- The searchable catalogue will contain **743** indexed files after this report is included.

## Previous Round881 update

- Round881 records PR #1235's data-rights caller-cancellation checkpoints and PR #1236's short-landscape viewport fallback, both merged with exact-head and canonical-main checks passing. Cancellation remains cooperative; viewport source-contract tests are not physical-device acceptance. See [Round881](./ROUND881_PARALLEL_RESPONSIVENESS_AND_DATA_RIGHTS_CHECKPOINT_2027-01-02.md).
- Latest completed whole-corpus scan: Round881 exact-head run [53305623954](https://github.com/AMMBureau/ammbureau/actions/runs/53305623954), confirmed by canonical-main run [53305847911](https://github.com/AMMBureau/ammbureau/actions/runs/53305847911): 768 files; 742/742 catalogue entries; 1,089 local links; zero unresolved links; zero high-confidence secret-pattern findings; 24 public pages and four official destinations validated. Recovery-governance runs 53305623983 and 53305847920 passed. Human semantic/legal/privacy review remains open.

## Previous Round879 update

- Round879 records PR #1232, merged caller-cancellation support for append-only MAD cleanup receipt recording, exact-head validation and remaining parallel release gates. It does not execute destructive cleanup. Round879 canonical-main documentation integrity passed in run [53301170229](https://github.com/AMMBureau/ammbureau/actions/runs/53301170229): 767 files, 741/741 catalogue entries, 1,085 local links, zero unresolved links, zero high-confidence secret-pattern findings, 24 public pages and four official destinations validated. Recovery governance run [53301170292](https://github.com/AMMBureau/ammbureau/actions/runs/53301170292) passed. See [Round879](./ROUND879_MAD_RECEIPT_CALLER_CANCELLATION_AND_PARALLEL_ENGINEERING_2027-01-02.md).

## Previous Round878 update

- Round878 records PR #1230, merged caller-cancellation propagation through the trusted erasure-preview inventory collector, and exact-head tenant/privacy, audit/data-rights, frontend and recovery checks. Cancellation remains cooperative; privacy execution remains disabled. The latest whole-corpus scan remains the Round877 canonical-main result (765 files, 739/739 catalogue entries, 1,077 local links, zero unresolved links and zero high-confidence secret-pattern findings); Round878 itself has not yet been included in a subsequent whole-corpus scan. See [Round878](./ROUND878_ERASURE_PREVIEW_CALLER_CANCELLATION_AND_PARALLEL_ENGINEERING_2027-01-02.md).

## Previous Round877 update

- Round877 records PR #1228's merged correction to the frontend dynamic viewport implementation and reconciles stale Round876 pointers. The app shell, fixed drawer and nested country-results viewport now receive feature-detected `100dvh` sizing with legacy fallbacks. Exact-head frontend, navigation and recovery checks passed; post-merge frontend and recovery checks passed. The exact-branch Round877 documentation-integrity workflow passed: 765 documentation files scanned; 739/739 eligible catalogue entries validated; 1,077 local links checked with zero unresolved links; zero high-confidence secret-pattern findings; 24 public pages and four official destinations validated. This is automated integrity/link/credential-pattern evidence, not a complete human semantic, legal or privacy review. Authenticated product journeys, browser/device and full backend request/runtime acceptance remain open. See [Round877](./ROUND877_CANONICAL_MAIN_RESPONSIVE_CORRECTION_AND_DOC_RECONCILIATION_2027-01-02.md).

## Previous Round876 update

- Round876 records PR #1226's data-rights caller-cancellation and rollback tests plus PR #1225's dynamic mobile viewport correction.

## Previous Round875 update

- Round875 records PR #1221's shared tenant transaction cancellation and PR #1223's ACC intake cancellation wiring. PR #1221 exact-head tenant-query-safety passed 355/355 tests; PR #1223 exact-head tenant-query and FMP tests passed, and canonical-main tenant-query, frontend, FMP and recovery checks passed. The pre-report tree contained 1,242 entries / 1,205 files (762 docs, 88 frontend, 218 server, 24 integrations). Round875 documentation-integrity CI validated 737/737 catalogue entries, scanned 763 documentation files, checked 1,069 local links with zero unresolved links and zero high-confidence credential-pattern findings, and validated 24 public pages plus four official destinations. Cancellation remains cooperative, not a full database/HTTP deadline. See [Round875](./ROUND875_TENANT_TRANSACTION_CANCELLATION_AND_ECOSYSTEM_AUDIT_2027-01-02.md).

## Previous Round874 update

- Round874 records PR #1218's caller-cancellable ACC statement-evidence verifier, exact-head tenant-query/frontend/recovery CI, current inventory, semantic documentation corrections and remaining full-request/runtime gates. The indexed tree contains 1,242 entries / 1,205 files, including 762 docs files; the searchable catalogue contains 736 eligible entries. Post-merge documentation-integrity and recovery-governance checks passed. The corpus scan covered 762 files and 1,064 local links, with zero unresolved links and zero high-confidence secret-pattern findings; 24 public pages and four official destinations validated. See [Round874](./ROUND874_ACC_CALLER_CANCELLATION_AND_SEMANTIC_DOC_AUDIT_2027-01-02.md).

## Previous Round873 update

- Round873 records PR #1216's responsive drawer focus-restoration fix, 1,291/1,291 frontend tests, passing navigation/recovery checks and passing canonical-main post-merge workflows. The current tree contained 1,240 entries / 760 docs files before indexing Round873; the searchable catalogue moved from 734 to 735 eligible entries after indexing that report. The preview-shell, backend runtime, security and production acceptance boundaries remain explicit. See [Round873](./ROUND873_RESPONSIVE_DRAWER_FOCUS_RESTORATION_AND_POSTMERGE_AUDIT_2027-01-02.md).

## Round872 update

- Round872 reconciles canonical main `0f409f26bb4b8f6c0df2119a315a7460fed774e6`, the ACC evidence-verifier deadline and abort/rollback tests, passing ACC tenant-query/frontend/recovery workflows, passing current-main documentation/recovery workflows, and the refreshed 1,239-entry tree / 759-docs-file inventory. The searchable catalogue moves from 733 to 734 eligible entries after this report is indexed. The preview-shell, backend runtime, FMP and 97-requirement acceptance boundaries remain explicit; production remains NO-GO. See [Round872](./ROUND872_CURRENT_MAIN_ACC_DEADLINE_AND_ECOSYSTEM_AUDIT_2027-01-02.md).

## Previous Round871 update

- Round871 reconciles canonical main `fd40fea58a595fcad9f00afe67eab10075197beb`, the exact-main passing documentation-integrity and recovery-governance workflows, the 1,238-entry tree/758 docs-path inventory, and a high-impact semantic batch. It corrects the implementation-ledger opening, supersedes the older Round869 source baseline, and preserves the incomplete FMP, 97-requirement, historical-recovery and production gates. PR-head corpus validation passed: 759 text files, 733/733 catalogue entries, 1,050 local links, zero unresolved links and zero secret-pattern findings; 24 public pages and four official destinations validated.

## Previous Round870 update

- PR #1209 fixes the mobile-to-desktop drawer transition: crossing above 760px now clears mobile modal state, releases the focus trap and restores document/body scrolling. Exact-head frontend build/tests, navigation tests, tenant/privacy and recovery checks passed; canonical-main frontend and recovery checks passed. Browser/device acceptance remains open. See [Round869](./ROUND869_ERASURE_INVENTORY_DEADLINE_AND_PARALLEL_ENGINEERING_2027-01-02.md).

## Previous Round869 update

- Round869 records PR #1202 (erasure-inventory deadline), PR #1204 (FMP agreement verifier deadlines) and PR #1206 (mobile Help & support drawer dismissal). The backend services use a default 10-second per-operation deadline, bounded 1–30-second server-side configuration and AbortSignal cancellation. Exact-head and canonical-main post-merge audit/data-rights, FMP policy, frontend, tenant/privacy and recovery checks passed. The mobile navigation regression and frontend/recovery post-merge checks also passed. Trusted adapters must honor cancellation; live replica-set, production adapter, browser/device and entitlement acceptance remain open. Round869 whole-corpus integrity passed: 758 files scanned, 732/732 catalogue entries, 1,046 local links, zero unresolved links, zero secret-pattern findings, 24 public pages and four official-link destinations. See [Round869](./ROUND869_ERASURE_INVENTORY_DEADLINE_AND_PARALLEL_ENGINEERING_2027-01-02.md).

## Previous Round868 update

- Round868 records PR #1199 (tenant-query workflow trigger coverage) and PR #1200 (expanded Discover country-list height/scroll fix for short landscape). Exact-head tests passed; PR #1199 tenant-query safety passed 332/332 tests; PR #1200 frontend build/navigation and recovery checks passed, and canonical-main post-merge checks passed. Round868 PR-head documentation integrity passed: 757 files scanned, 731/731 catalogue entries, 1,044 local links, zero unresolved links, zero secret-pattern findings, 24 public pages and four official-link destinations. Browser/device geometry and live backend runtime acceptance remain open. See [Round868](./ROUND868_RESPONSIVE_FRONTEND_AND_FINANCE_QUERY_CI_2027-01-02.md).
## Previous Round867 update

- Round867 records PR #1196 merged at `09d98d815a0fe36ff7a9eb4ca76b910dc01878b9`: synthetic ROI snapshot replay and latest-version reads use explicit projections and lean execution while retaining tenant filters, transaction session and 10-second deadlines. Exact-head frontend, tenant-query, FMP and recovery checks passed; tenant-query executed 332/332 tests. Post-merge documentation integrity passed: 756 files scanned, 730/730 catalogue entries, 1,042 local links, zero unresolved links, zero secret-pattern findings, 24 public pages and four official-link destinations. No live performance or financial activation is claimed. See [Round867](./ROUND867_ROI_SHADOW_SNAPSHOT_QUERY_BOUNDS_2027-01-02.md).

## Previous Round866 update

- Round866 records PR #1194 and the whole-ecosystem documentation audit. The live documentation tree contains 755 files (714 Markdown, 26 HTML, 12 JSON, 2 CSV and 1 patch), and its PR-head integrity scan validated 729/729 catalogue entries, 1,040 local links, zero unresolved links and zero secret-pattern findings. It also validated 24 public pages and four official-link destinations. See [Round866](./ROUND866_FINANCE_JOURNAL_QUERY_AND_WHOLE_ECOSYSTEM_AUDIT_2027-01-02.md).

## Previous Round864 update

- Round864 narrows the tenant-scoped ACC intake replay lookup to the four required fields and a lean result, retaining its 10-second deadline and transaction session. Exact projection/deadline/lean and fail-closed adapter tests are included in tenant-query CI; this is a query-path optimisation, not measured end-to-end latency.

## Previous Round863 update

- Round863 adds short-landscape responsive drawer hardening and source-contract tests. It distinguishes CSS contract coverage from real browser/device acceptance; see [Round863](./ROUND863_SHORT_LANDSCAPE_RESPONSIVE_DRAWER_HARDENING_2027-01-02.md).

## Previous Round862 update

- Round862 records PR #1153 merged at `2817b03c6b4e832cddd012d67a66fbafb8da54a2`. Exact-head workflow `53248216441` passed the disposable WordPress multisite runtime, uninstall preservation assertions, PHP 7.4–8.6 checks and deterministic package artifact generation. This closes the scoped multisite uninstall defect only; directory readiness and full ecosystem operation remain open.

## Previous Round861 update

- Round861 records PR #1187: the MAD demo-cleanup receipt idempotency lookup now projects tenantId, idempotencyKey and receiptHash and uses a lean read, retaining tenant scoping, transaction session and 10-second maxTimeMS. The service test is part of tenant-query CI. Exact-head tenant-query (310 tests), MAD (29 tests), frontend build, privacy and recovery checks passed. Live MongoDB/object-store cleanup acceptance remains open.

## Previous Round860 update

- Round860 records PR #1185: ACC reconciliation reads now use explicit projections and Mongoose lean results while retaining tenant filters, session and 10-second maxTimeMS. This reduces payload and hydration work on this path; no measured latency or ecosystem-wide responsiveness claim is made. Exact-head CI passed; live replica-set/load evidence remains open.

## Previous Round859 update

- Round859 adds a tenant-scoped append-only ACC reconciliation-decision model and transaction-backed recording service. It requires an independent reviewer, an exact linked evidence reference/version/digest verified through an injected verifier contract, and exact source/currency/minor-unit matching. The decision and audit are atomic; intake remains unchanged and receipts, entitlements, ledger posting and payouts remain disabled. Exact-head CI passed (303 tenant-query tests and 1,274 frontend contract tests). The full-corpus automated scan covered 748 text files, 722 catalogue entries and 1,031 local links with zero unresolved links or high-confidence credential findings. Production evidence-verifier/API/UI wiring, human semantic/legal review and live replica-set/provider tests remain open.

## Previous Round858 update

- Round858 records PR #1181's merged frontend JSON preflight bounds and exact-head CI closeout, refreshes the responsiveness acceptance boundary, and records the ACC next-safe-slice and parallel engineering priorities. The subsequent Round859 scan refreshed whole-corpus automated integrity evidence; human semantic review and runtime acceptance remain open.

## Previous Round857 update

- Round857 records the ACC intake/reconciliation source boundary and frontend/backend responsiveness reinspection. The first catalogue validation identified a missing entry, then a stale byte size and README inventory count; these catalogue/inventory defects are being corrected before revalidation. Recovery governance passed. The report does not claim whole-corpus human semantic completion or runtime acceptance.

The searchable web documentation portal is [index.html](./index.html).

## Latest audit and engineering checkpoint

- FMP status authority now records PRs #1175–#1176: ACC policy and tenant-scoped immutable intake persistence are merged, with idempotency, append-only records, transactional audit and MAD retention disposition. Evidence verification, reconciliation persistence, authenticated routes and live funding remain outstanding.

- Round856 integration also updates MAD's model cleanup registry: immutable FMP contribution intake records are explicitly retained as financial audit evidence, and the registry test now requires this disposition for every canonical Mongoose model.

- Round856 adds tenant-scoped immutable ACC intake persistence with same-transaction audit, payload-hash idempotency, unique tenant indexes and bounded MongoDB replay lookup. It records an intake claim only; evidence verification, reconciliation, receipts, entitlements, ledger posting and payouts remain disabled.

- Round855 adds ACC evidence-backed intake, exact independent reconciliation and append-only reversal policy tests. This remains a pure policy foundation; persistence, provider evidence verification, authenticated routes and real-funds acceptance are not enabled.

- Round852 records the fresh recursive source inventory (741 documentation text files, separate from the searchable catalogue), a five-document semantic review, PR #1170 CP policy merge and current frontend/backend responsiveness boundaries. The full-corpus human semantic audit remains open; a fresh automated scan is required after this report is catalogued.

- Round850 semantic-review batch 2 covers five security, privacy, jurisdiction and runtime-governance documents; ten critical finance/public/security documents have now been reviewed across two focused batches. The full-corpus human semantic audit remains open.
- Round850 records PR #1166's tenant audit-metadata resource limits (64 KiB UTF-8 / 2,000 nodes), 107/107 FMP policy tests and post-merge checks, plus the fresh 741-file documentation scan (715/715 catalogue, 1,024 links, zero unresolved links and zero high-confidence secret-pattern findings). Human semantic review remains incomplete.
- Round849 records PR #1164's merged narrow-viewport overflow hardening and post-merge frontend/recovery checks, plus a focused five-document semantic review of FMP contribution/return/wallet specifications and public-facing disclosures. The complete human semantic audit of the documentation corpus remains open.
- Round846 records merged frontend notched-device viewport correction (PR #1151): viewport-fit=cover plus mobile top/bottom safe-area insets. Exact-head and canonical-main frontend, navigation, tenant/privacy and recovery checks passed; physical-device acceptance remains outstanding.
- Round845 records merged Developer OAuth token-family query/cardinality bounds and static source review coverage across 79 server `.mjs` modules and 36 server TypeScript files. Latest completed corpus scan (Round844): 736 text files, 710/710 catalogue entries, 1,017 local links, zero unresolved links and zero high-confidence secret-pattern findings.
- Round844 records canonical-main post-merge validation: 735 text files, 709/709 eligible catalogue entries, 1,014 local links, zero unresolved links and zero high-confidence secret-pattern findings; 24 public pages and four official destinations validated.
- Round843 records five merged backend query/aggregation deadline remediations across FMP, member profile, member safety and active-request preflight. Latest verified corpus scan (Round842 exact PR head): 734 text files, 708/708 catalogue entries, 1,012 local links, zero unresolved links and zero high-confidence secret-pattern findings.
- Round842 records canonical-main post-merge validation: 733 text files, 707/707 eligible catalogue entries, 1,010 local links, zero unresolved links and zero high-confidence secret-pattern findings; 24 public pages and four official destinations validated.
- Round841 records the merged WooCommerce webhook receipt lookup deadlines; canonical-main post-merge checks are pending. The latest completed whole-corpus scan (Round840) covered 732 text files, 706/706 catalogue entries, 1,008 local links, zero unresolved links and zero high-confidence secret-pattern findings.
- Round840 records the merged OAuth authorization-code and refresh-token lookup deadlines; canonical-main post-merge checks are pending. The latest completed whole-corpus scan remains Round839: 730 text files, 704/704 catalogue entries, 1,004 local links, zero unresolved links and zero high-confidence secret-pattern findings.
- Round839 records canonical-main post-merge validation: 730 text files, 704/704 eligible catalogue entries, 1,004 local links, zero unresolved links and zero high-confidence secret-pattern findings; 24 public pages and four official destinations validated.
- Round838 records the merged MAD receipt idempotency-query deadline and exact-head validation. Round837's canonical-main whole-corpus scan covered 729 text files, 703/703 catalogue entries, 1,002 local links, zero unresolved links and zero high-confidence secret-pattern findings; a fresh scan is required after this Round838 catalogue update.
- Round837 records the bounded erasure-preview legal-hold result set and exact-head validation; the prior Round836 documentation corpus scan remains the latest full corpus evidence until Round837's catalogue update is rescanned.
- Round836 records the merged data-rights query deadline remediation and next parallel engineering workstreams. The Round835 corpus scan is the last completed whole-corpus baseline; Round836 requires a fresh scan after its new documentation file is catalogued.

## Inventory snapshot

- **743** indexed files in the searchable library catalogue (excluding the portal and separately navigable HTML pages).
- Per-file byte sizes are maintained in the searchable catalogue; this aggregate is intentionally omitted until recomputed from the complete current corpus.
- Categories are computed from the current repository paths and document names. Every indexed file is included exactly once.
- Existing physical directories: `architecture/`, `frontend/`, `marketing/`, `recovery/`, `recovery/patches/`, and `status/`, alongside the `docs/` root.

## Features

- Search-as-you-type across document titles, paths and categories.
- Category navigation, tabbed collections and responsive multi-card results.
- Desktop collapsible sidebar; icon rail remains visible while collapsed.
- Mobile-first slide-in navigation with backdrop and Escape-key dismissal.
- In-page document reader, direct source links and per-document print actions.
- Print stylesheet hides application chrome and formats the selected document for paper.
- No third-party JavaScript or CSS dependencies; the portal and index are static.

## Use

1. Open `docs/index.html` in a browser or host the repository's `docs/` directory on a static web host.
2. Search or choose a category.
3. Select **Read document** to open the reader, or **File** for direct file access.
4. Select **Print** to print the selected document.

### Local-file note

Some browsers restrict JavaScript `fetch()` when an HTML file is opened using the `file://` protocol. In that case, the reader offers the GitHub-rendered source and direct local-file links. For full in-page preview and print, serve the repository through GitHub Pages or another static HTTP server.

## Organization and no-omission policy

The portal is a discovery and presentation layer; it does not move or rename the existing source documents. All eligible Markdown, JSON, CSV and patch documents are indexed exactly once. The 24 HTML pages under `public/` form a separate public-information site; the standalone parallel-engineering HTML report and `index.html` portal are also intentionally outside the searchable Markdown-oriented catalogue. Physical reorganization is deliberately kept separate: moving hundreds of historical records without first rewriting and validating their relative links, evidence references, workflow paths and recovery lineage could break the canonical record. The searchable portal is the authoritative file catalogue; `INDEX.md` is a curated chronological engineering index, not an exhaustive file listing. CI also scans every text file under `docs/` for high-confidence credential values and checks repository-relative Markdown/HTML link candidates, counting valid and unresolved targets separately. Never delete or overwrite historical evidence to make the folder structure look cleaner.

## Accessibility

Semantic landmarks, labelled controls, keyboard-operable buttons, Escape-key dismissal, live search result counts, visible focus states, reduced-motion support and responsive navigation are included. Print layout is provided by the `@media print` stylesheet.

## Current corpus scan note

Round880 remains the latest completed whole-corpus scan until Round881's documentation PR exact-head CI completes. Automated integrity metrics do not replace human semantic, factual, legal, privacy or security review of historical material and archives.

Round875 post-merge ACC intake evidence is recorded above; the complete corpus scan remains the automated integrity baseline, not a substitute for ongoing human semantic review.
