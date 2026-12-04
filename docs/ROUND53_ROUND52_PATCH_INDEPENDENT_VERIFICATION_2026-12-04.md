# Round 53 — independent verification of Round52 demo cleanup patch

Date: 4 December 2026

## Reproducible verification

The Round52 patched ZIP was freshly extracted into an isolated workspace and its actual contents were inspected. The complete command `npm run test:offline` completed successfully:

- **249 tests passed**
- **0 failed**
- **0 skipped**
- Exit code 0

This confirms the Round52 test addition is present in the patched ZIP. An earlier check against the unpatched Round20 baseline returned 244/244; that was a different workspace and must not be confused with the patched candidate result.

The five added cases cover:
1. Purgeable records/evidence removal and retained compliance-record reporting.
2. No destructive work if durable cleanup intent cannot be written.
3. Stop before database-row deletion if evidence storage deletion fails.
4. Reject malformed batch identifiers before querying/deleting.
5. Fail closed when purge leaves tagged records behind.

## Second-stage source audit

The demo cleanup registry contains 20 model entries. Each is a tenant-owned Mongoose model using `tenantIsolationPlugin`. That plugin adds `demoBatchId` and `isDemoData` schema paths when absent, and tags newly saved/inserted documents when a demo batch is present in tenant context. Therefore the absence of those fields from individual model source files is expected; the plugin supplies them centrally.

Moderation cases, evidence and appeals are explicitly included in the purge registry. Encrypted evidence files are deleted using the existing `deleteEvidence` storage adapter before their metadata rows are removed. Audit logs, erasure legal holds, erasure plans and erasure receipts are separately inventoried as retained records.

## Remaining technical findings

- The offline suite is source-level contract verification; it is not a live MongoDB, API, object-storage, tenant-boundary or browser end-to-end test.
- A fresh `npm run build` attempt in the patched workspace stops at **TS2688: cannot find type definition file for `vite/client`**. The workspace has no `node_modules` and no package lockfile. No lockfile was fabricated.
- Runtime MAC enable/disable and hide/unhide remain unimplemented; issue #3 remains open.
- The Round20/Iteration16 canonical-source decision remains unresolved. Round52 cleanup code is still a candidate patch, not mainline application code.
- The 97-row candidate requirements inventory is unchanged; production-certified remains **0/97**. Production remains **NO-GO**.

## Evidence

- Patched candidate ZIP: `AMMB_Round52_Round20_candidate_patched.zip`
- Patch: `AMMB_round52_demo_cleanup.patch`
- Patch SHA-256: `b98d5a8f9de10a572b2a28b1da11624587a4f4883d04decb4c1444e0a37cbf0b`
- Full offline test command: `npm run test:offline`
