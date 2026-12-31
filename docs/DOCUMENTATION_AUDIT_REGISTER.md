# AMMBureau Documentation Audit Register

**Audit snapshot:** 2 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Branch checked:** `main`  
**Purpose:** Track source-document coverage, evidence hierarchy, contradictions, and follow-up needed to maintain a single truthful project record.

## 1. Audit scope and coverage statement

The project Library contains original UMMB source documents, AMMB master requirements, architecture/research, implementation and security specifications, status/backlog documents, test logs, audit reports and many ZIP snapshots.

The inventory includes (not an exhaustive claim about the contents of every archive):
- Original UMMB: About document, FAQ PDF, Terms and Conditions, Wise Sayings.
- Product: AMMB master documentation in DOCX/Markdown.
- Research/architecture: global ecosystem research, reusable ecosystem catalog, multi-tenancy architecture.
- Engineering: implementation backlog/status, authentication/security, authorization permissions, platform lifecycle, tenant configuration/entitlements.
- Privacy/operations: consent ledger, notification preferences/dispatcher, demo data/autonomous testing, deployment/API/security documentation.
- Evidence: offline verification reports, per-round build/preflight/test/focused/syntax/route-audit/zip-check logs, Round 17 and Round 20 audit reports.
- Snapshots: initial scaffold, research packages, implementation/remediation rounds, Iteration 16 recovery, and additional no-omission/release-gate archives.

The Library listing shows multiple overlapping snapshots and duplicate document formats. Full pairwise archive manifests and content diffs have **not** been completed. Therefore this register does not claim that every page of every file and every member of every archive has been individually inspected. Continue by inventorying archive members, hashes, duplicate content and supersession relationships.

## 2. Evidence hierarchy

Use this order when resolving conflicting statements:

1. Current canonical GitHub source and its verified commit.
2. Fresh reproducible CI/runtime evidence produced from that exact commit.
3. Latest dated audit report/log tied to a known source snapshot.
4. Current canonical master requirements, backlog and implementation status.
5. Earlier implementation handoffs and dated DOCX/Markdown reports.
6. Original UMMB source documents for historical operating practices and mission context.
7. Older ZIP snapshots and prototype descriptions.

A newer date alone does not prove that an archive contains a more complete or correct source tree. Compare manifests, checksums, commit identifiers and changes.

## 3. Material contradictions and reconciliation decisions

| Conflict / ambiguity | Correct handling |
|---|---|
| Early master doc says prototype only; later handoffs describe extensive implementation | Preserve early document as historical; derive current status from canonical source plus fresh evidence |
| Older backlog says feature planned while later reports say source implemented | Update status only after verifying code and tests in canonical source |
| Historical UMMB FAQ includes youth membership categories | Never interpret this as permission for minors in marriage discovery; AMMB master requires adult/18+ validation |
| UMMB FAQ says no background checks | Do not repeat this as AMMB's safety standard; disclose exact verification scope and limitations |
| Historical event prices/cancellation windows | Treat as historical policy examples, not AMMB defaults |
| MAC and MAD sometimes conflated | MAC is operational controls; MAD is analytics/overview |
| Region/dataRegion metadata could be mistaken for residency | Metadata is not geographic storage enforcement |
| Consent preference records could be mistaken for active marketing/analytics | Only active provider/event wiring and lawful purpose enable collection/delivery |
| Offline test pass could be mistaken for runtime/production pass | Report source-contract, unit, build, DB, API, browser and production evidence separately |
| Multiple ZIP rounds and Iteration 16 archive | Do not merge snapshots; establish canonical package using manifests/checksums and commit linkage |
| Original organisation's broad objectives | Do not convert unrelated objectives into AMMB product modules without an explicit product decision |

## 4. Latest located technical evidence

The Round 20 audit report records:
- Offline suite: **244 passed, 0 failed, 0 skipped**.
- Focused evidence compensation: 7 passed.
- Focused report/case creation: 7 passed.
- Evidence storage tests: 10 passed.
- Build blocked by missing `vite/client` type definitions.
- Dependency preflight: 0/15.
- Live database/runtime tests remain open.
- Compensation is best-effort and not transactional/crash-recoverable.
- Durable evidence reconciliation and audit fail-closed review remain open.
- Production remains **NO-GO**.

These are dated report claims, not fresh execution on 2 December 2026. Re-run against the verified canonical GitHub commit.

## 5. GitHub state observed during this audit

At the time of this audit:
- Repository `AMMBureau/ammbureau` exists and is public.
- Default branch is `main`.
- Connected account has repository push/admin permissions.
- Root contains `.gitignore`, `README.md`, `RECOVERY_STATUS.md` and `docs/`.
- The `docs/` directory was initially empty.
- Open pull request list returned empty.
- Repository metadata reported size 4 KB and last push on 29 November 2026.
- The complete recovered application source has **not been verified in GitHub** by this audit.

Two documentation files have now been committed directly to `main`:
- `docs/UMMB_LEARNINGS_AND_AMMB_PRODUCT_REQUIREMENTS.md`
- `docs/DOCUMENTATION_AUDIT_REGISTER.md`

These commits do not constitute importing the application source.

## 6. Document governance rules

Every canonical project document should state:
- Document owner / accountable role.
- Last updated date.
- Status: draft, current, superseded, or archived.
- Source revision or commit when describing implementation.
- Whether facts are requirements, proposals, source implementation, tests, runtime verification or production approval.
- Links to dependent documents and acceptance evidence.

Maintain one canonical copy of each of:
- Master product requirements.
- Architecture and security baseline.
- Implementation backlog.
- Implementation status and module counts.
- Roadmap.
- API catalogue.
- Deployment/release runbook.
- Privacy, retention and data-rights policy.
- Document index.

Keep historical evidence; do not silently overwrite audit history. Superseded documents should link to their successor and be labelled accordingly.

## 7. Required next audit passes

### Pass A — Archive completeness
- List every ZIP member and compute SHA-256.
- Compare manifests between all numbered rounds and remediation archives.
- Identify additions, deletions and changed files.
- Determine whether Round 20 is the latest source, or whether later archives exist.
- Flag divergent snapshots and source files that cannot be reconciled.
- Select one canonical source package and record its hash.

### Pass B — Documentation reconciliation
- Compare DOCX and Markdown variants.
- Reconcile every backlog row with source and test evidence.
- Create stable requirement IDs.
- Calculate module totals only from the reconciled canonical backlog.
- Update roadmap phase progress without implying production completion.
- Update index and supersession links.

### Pass C — Source and runtime verification
- Import source into GitHub.
- Establish reproducible lockfile/dependency install.
- Run lint/typecheck/build/offline tests.
- Run MongoDB staging and migration rehearsal.
- Run tenant isolation and permission negative tests.
- Run privacy export/deletion, evidence storage, moderation, event concurrency and notification delivery tests.
- Run browser E2E, accessibility and UAT.
- Perform backup/restore, incident and security exercises.

## 8. Release decision

**Production status remains NO-GO** until the complete source is present in the canonical repository, source revision is identified, build and runtime tests pass, and security/privacy/operational release gates are evidenced.

Do not mark this register or the broader documentation audit as 100% complete until Pass A and Pass B have been completed and independently checked.


---

## Round812 — repository-wide documentation inventory and reconciliation (30 December 2026)

The recursive `main` tree at baseline `7fb8c631cab52ff9b6e9f46d36f1cd2a91d8937f` contained 1,161 entries and 705 files under `docs/`. Excluding the portal itself, there were 704 files: 664 Markdown, 26 HTML, 12 JSON, 2 CSV and 1 patch. The 24 `docs/public/` HTML pages and the standalone parallel-programme HTML report are intentionally separate from the searchable Markdown-oriented library; the remaining corpus is 680 eligible files after this audit's report is added.

The pre-audit searchable catalogue had 668 entries and omitted 11 eligible Markdown files added in recent rounds. This was corrected, along with two stale byte-size fields and the README's contradictory 668/667 counts. A validator and dedicated workflow now enforce catalogue completeness, unique paths, file existence, size/extension agreement and README count. The current public pages were retrieved and triaged; the home, services, roadmap, financial-transparency, privacy, safeguarding, verification, Wali/family, FAQ, participation, partner and trust pages were reviewed in detail. The privacy notice and terms remain drafts, and the financial-transparency page makes no solicitation or return promise.

This update supersedes the inventory snapshot above for current repository counts. The original 2 December findings and historical statements are retained as historical evidence. The semantic review of every historical round report, recovery manifest and archived handoff remains in progress; do not mark it complete until each file has been reconciled against source, CI and issue evidence. See [Round812 whole-ecosystem documentation audit](./ROUND812_WHOLE_ECOSYSTEM_DOCUMENTATION_AUDIT_2026-12-30.md).


---

## Round814 — full documentation corpus security and link scan (30 December 2026)

Added `scripts/audit-docs-corpus.mjs` and wired it into the documentation integrity workflow. The scanner reads all text files under `docs/`, including public pages and standalone HTML, detects high-confidence credential-value patterns without printing matched values, and checks relative Markdown/HTML links. Credential matches fail CI; unresolved links are warning-only and must be triaged before any bulk repair. The first exact-head workflow passed on PR #1084 (merge commit `1d521cbf67c50e9adfc25a79596b399a51030a03`); the credential scanner found no high-confidence matches. The local-link scan is warning-only and its count/examples remain to be triaged from the Actions step summary; no zero-link claim is made.


---

## Round816 — recovery status and source-lineage reconciliation (30 December 2026)

Corrected the recovery status ledger's stale Round150–Round153 “latest candidate” ceiling to reflect Round161–Round163 follow-on candidate work. Round161 is the last separately hash-identified frontend package; Round162/163 are documented follow-on changes without a separate combined package hash. Distinguished the original Round20 source archive hash from the separate recovered Round20 candidate ZIP hash and the Round23 patch archive. Later Round371/Round388/Round441 comparisons use 114 shared paths (48 identical, 66 divergent); Round83's alternate 111-path count remains a historical normalization discrepancy. Round72–Round76 and the separate 322-file Round68 payload remain unrecovered; Round118/Round123 CI proves identity, not replay. The 97 requirements remain UNVERIFIED — NOT ACCEPTED. See [Round816](./ROUND816_RECOVERY_STATUS_LEDGER_RECONCILIATION_2026-12-30.md).


---

## Round817 — FMP connected-domain/agreement status correction (30 December 2026)

Reconciled the stale Round699–Round702 report against GitHub PR and exact merge-commit check-run evidence. PR #961 (Round699) merged at `aa94d84440cd91d66c7948bba6ded3cdecc4a165`; PR #962 (Round700) merged at `d4cc51266529afb40d5276df33039a10b4f0ec00`; PR #963 (Round702 synthetic XIRR) merged at `aa3c2ded8d6bb29238f2f5649f85951b052d9eb0`. Each merge commit had five exact-head checks completed successfully. These are pure policy/synthetic-shadow changes and do not implement a production agreement service, identity/authorization, durable audit coupling, payment, payout or legal approval. See the corrected [Rounds 699–700 report](./ROUND699_700_FMP_CONNECTED_DOMAIN_AND_AGREEMENT_GUARDS_2026-12-29.md).


---

## Round818 — FMP agreement lifecycle service foundation (30 December 2026)

Added `server/fmpAgreementLifecycleService.mjs` and service tests. The injected service composes the pure transition policy with the shared tenant transaction helper, tenant-scoped reads, optimistic compare-and-set, actor authorization, governance/signature/evidence verifiers, an activation gate and append-only audit. It does not sign, accept funds, post journals or pay partners. No model schema, authenticated route or composition-root mount is added; the service is not operational. In-memory tests do not establish MongoDB replica-set or production runtime acceptance. See [Round818](./ROUND818_FMP_AGREEMENT_LIFECYCLE_SERVICE_FOUNDATION_2026-12-30.md).


---

## Round820 — whole-ecosystem status and Telegram provisioning reconciliation (30 December 2026)

Corrected stale current-status wording in the root README and Telegram/MAC provisioning guide. FMP is now described accurately as partially implemented but non-operational; Developer OAuth refresh rotation is recorded as an injected/unmounted foundation. The Telegram guide now reflects partial frontend/server/integration source on main while distinguishing it from a complete authenticated runtime, MAC vault adapter and write-only provisioning route. No secret values were accessed or provisioned; Telegram remains disabled. All 97 requirements remain unaccepted and production remains NO-GO. See [Round820](./ROUND820_WHOLE_ECOSYSTEM_STATUS_AND_TELEGRAM_PROVISIONING_RECONCILIATION_2026-12-30.md).


---

## Round820 — live source-truth and documentation inventory recheck (30 December 2026)

**Verified canonical `main` HEAD:** `a3b0edaab4c6b1bceb91f8ec606152cf114a4d29`  
**Scope:** recursive `docs/` inventory, current frontend/server source boundary, recovery-status contradiction check, and merged OAuth refresh-rotation evidence.

### Inventory snapshot

- Files beneath `docs/`: **711** (including `docs/index.html`).
- Markdown files: **670**.
- Eligible searchable Markdown/JSON/CSV/patch documents: **685**.
- Numbered `ROUND*` report/manifest files: **516**.
- The 685-entry portal catalogue remains consistent with `docs/README.md`; public HTML and portal exclusions remain intentional.

### Material contradiction found and corrected

The opening section of `docs/recovery/RECOVERY_STATUS.md` incorrectly described the canonical main branch as having no frontend workspace/lockfile and repeated the old Round163 build blocker as current. The live tree now contains `frontend/package.json`, `frontend/package-lock.json`, `frontend/src/App.tsx`, `frontend/src/main.tsx`, lifecycle modules and tests. The frontend README records a React/Vite preview shell, `npm ci` workflow, successful isolated build and 10/10 frontend tests at its referenced merge head. The Round819 merged commit also passed the frontend build workflow.

The correction is deliberately bounded: the frontend is still a preview/contracts workspace, not the recovered complete Round23 application; account/tenant/role labels are not authentication or authorization; no live member API workflow is established. The root has no root `package.json`/lockfile or integrated application entrypoint, and no conventional server bootstrap/route entrypoint was found in the current `server/` file inventory. Thus the older Round163 candidate build blocker is historical candidate evidence, not the status of the present isolated frontend workspace.

### Round819 merge evidence

PR [#1089](https://github.com/AMMBureau/ammbureau/pull/1089) is merged. Merge commit: `a3b0edaab4c6b1bceb91f8ec606152cf114a4d29`. The exact merge-commit push workflows for frontend build/tests, Developer application registration policy, documentation library integrity, tenant query safety and recovery governance all completed successfully. This confirms those workflows only; it does not mount OAuth refresh rotation behind a production endpoint or establish MongoDB replica-set acceptance.

### Semantic audit coverage and remaining work

This pass rechecked the current canonical register, implementation status, FMP status, documentation README/index/portal, Round812/Round814/Round816/Round819 reports, the 97-requirement register, global ecosystem research register, monetization architecture, MAC architecture, Round803 source-boundary report and recovery status. It found and corrected the recovery-status contradiction above. The recursive inventory includes 516 numbered Round report/manifest files; this pass has **not** semantically reconciled every one of those files, every recovery archive member, or every historical handoff. No-omission semantic review remains open and must proceed in recorded batches, with each document reconciled to source, exact-head CI, issues and newer evidence. Do not mark the audit complete on the basis of inventory or automated scans alone.

### Release boundary

The 97 requirements remain **UNVERIFIED — NOT ACCEPTED**. Authenticated application bootstrap/routes, recovered frontend parity, tenant/runtime acceptance, privacy erasure execution, full FMP/Developer Platform/MAC/MAD workflows, legal/jurisdictional approval and production operations remain open. Production remains **NO-GO**.


### Round820 corpus scan rerun — exact PR-head evidence

On exact branch head `dff9842a84e1e5edb8d931a274a46f468d6a5a53`, the documentation-integrity workflow completed successfully:

- Text files scanned: **711**.
- High-confidence credential-pattern findings: **0**.
- Local Markdown/HTML link candidates checked: **959**.
- Unresolved local links: **0**.
- Catalogue entries / eligible repository documents / unique paths: **685 / 685 / 685**, with no validator errors.

The earlier first-run seven warnings were triaged. Two documentation links incorrectly prefixed a repository-relative path with `docs/`; these were corrected. The Round186 checksum link used an obsolete filename and was corrected to the actual `-rebuilt.zip.sha256` artifact. The missing Round412 research report is now described as a historical reference rather than linked as if the file existed. The portal's dynamic `$2` replacement token is excluded as a non-path placeholder, and embedded relative references in historical `.patch` artifacts are no longer treated as live repository links. The scanner's local-link counter was also corrected to count all candidates, not only unresolved paths.

This is a successful credential-pattern and relative-link scan, not proof that no secret of any form exists or that the content of all documents is accurate. The semantic reconciliation of the 516 numbered Round reports/manifests and every recovery archive member remains open.