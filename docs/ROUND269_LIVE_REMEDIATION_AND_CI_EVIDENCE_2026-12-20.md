# Round269 — Live remediation and CI evidence

Date: 2026-12-20
Canonical repository: https://github.com/AMMBureau/ammbureau
Default branch at audit: `main`
Starting main commit: `fc587fcd712edae97efeeac987e601141c702a64`

## Verified change merged

Pull request [#200](https://github.com/AMMBureau/ammbureau/pull/200) was merged by squash after the corrected head passed all three workflows.

Merge commit: `fc587fcd712edae97efeeac987e601141c702a64`

Files changed:
- `frontend/src/App.tsx`: accessible conditional clear action for navigation search; clears the query and returns focus to the search input.
- `frontend/src/styles.css`: compact clear-action styling.
- `frontend/tests/accessibility-contract.test.mjs`: regression contract for the labelled action and focus restoration.

The initial PR head exposed a malformed regular expression in the new test. The CI logs were inspected, the test assertion was corrected in a follow-up commit, and the final head was retested. No failing test was suppressed or skipped.

## Final PR-head verification

Final PR head: `2fecea9a985a5ad06ee7254b33ec15a586b60887`

| Workflow | Result | Evidence |
|---|---|---|
| Frontend build, TypeScript/Vite build and contract tests | PASS | [Run 50588316597](https://github.com/AMMBureau/ammbureau/actions/runs/50588316597) |
| Frontend navigation unit tests | PASS | [Run 50588316579](https://github.com/AMMBureau/ammbureau/actions/runs/50588316579) |
| Recovery documentation invariants | PASS | [Run 50588316555](https://github.com/AMMBureau/ammbureau/actions/runs/50588316555) |

The final merge was performed only after these checks passed and with the expected PR head SHA supplied.

## Current repository protection status

The GitHub branches API reports `main.protected=false` at the audit. The connected integration receives HTTP 403 for the dedicated branch-protection endpoint and exposes no branch-protection write action. This remains an administrator-only action. Do not treat this report or a passing PR as a substitute for branch protection.

Required administrator configuration:
- Require pull requests before merging to `main`.
- Require the recovery-governance workflow and relevant build, test and security checks.
- Require conversation resolution.
- Block force pushes and branch deletion.
- Configure approving reviews according to team policy.
- Require signed commits if supported by the repository's signing policy.

## Outstanding P0/P1 gates — not resolved by PR #200

- [Issue #1](https://github.com/AMMBureau/ammbureau/issues/1): protect `main`; administrator action required.
- [Issue #91](https://github.com/AMMBureau/ammbureau/issues/91): recover, reconcile and operationalise the complete AMMB frontend. The current React/Vite workspace remains a preview, not the complete authenticated product frontend.
- [Issue #160](https://github.com/AMMBureau/ammbureau/issues/160): independently locate and verify the distinct Round68 322-file payload and remaining Round129–131 / Round161–163 / Round72–76 payloads; do not infer availability from manifests or summaries.
- [Issue #6](https://github.com/AMMBureau/ammbureau/issues/6): reproducible full application dependency graph and production build. Passing the isolated frontend workspace does not satisfy root app/server build acceptance.
- [Issue #47](https://github.com/AMMBureau/ammbureau/issues/47): map all 97 requirements to source paths, hashes, candidate lineage and acceptance evidence.
- [Issue #54](https://github.com/AMMBureau/ammbureau/issues/54): complete route-level concurrency/security integration and disposable MongoDB migration validation; no production indexes were applied by the preflight helper.
- [Issue #90](https://github.com/AMMBureau/ammbureau/issues/90): implement and verify the autonomous AI agent runtime, governed memory, RAG, tool approvals, handoff, provider adapters and authenticated lifecycle.
- [Issue #110](https://github.com/AMMBureau/ammbureau/issues/110): implement MAC's provider-independent deployment control plane, vault references, adapters, synchronization and release orchestration.

## Release decision

**PRODUCTION: NO-GO.**

The merged change is a limited navigation usability improvement. It does not certify complete frontend recovery, server/API integration, authenticated tenant workflows, messaging, Wali and family flows, verification, moderation, MAC/MAD, autonomous agent lifecycle, backup/restore, live deployment, or production security acceptance.

Do not commit credentials, secret values, private member data or production connection strings. Maintain secret names and handling procedures only in repository documentation; store values in the approved vault.
