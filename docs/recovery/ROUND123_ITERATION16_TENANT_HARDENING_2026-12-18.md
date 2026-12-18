# Round123 — Iteration16 tenant hardening reconciled with Round118 MAC lifecycle

Date: 18 December 2026

## Scope and provenance

This is a candidate-only reconciliation of the Round118 MAC demo-data lifecycle patch against the independently preserved Iteration16 tenant-isolation implementation. It does not claim that the historical Round72–Round76 patch chain has been recovered.

- Exact Round23 candidate archive SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`
- Round118 decompressed patch SHA-256: `75231d450d2f0e3b20fbdaf6c25662369e29cdd68e22b0ee4e067295bcd98163`
- Reconciliation patch SHA-256: `79a7b1a03e2c2b2308a812ed87bb254db36ec43666f605856c9c11c0e3602b00`
- Round118 patch applies cleanly to the extracted Round23 candidate (11 files).
- This reconciliation patch applies cleanly on top of the Round118 candidate (4 files).

## Security delta found

The Round118 tenant middleware preserved demo visibility filtering but was weaker than Iteration16 in several important areas:

1. Replacement updates were permitted and stamped, rather than denied. A replacement could erase or overwrite server-owned metadata.
2. Update validation protected direct `tenantId` fields but did not comprehensively protect nested paths or `demoBatchId` / `isDemoData`.
3. Insert/save stamping only ran when a demo batch was present, leaving caller-supplied synthetic metadata insufficiently normalized for ordinary tenant inserts.
4. The query safety helper did not consistently reject dotted protected paths or rename destinations into protected paths.

## Reconciliation changes

- Deny replacement updates for tenant-owned collections.
- Protect `tenantId`, `demoBatchId`, and `isDemoData` across dotted update paths and both sides of rename operations.
- Reject caller-supplied protected metadata in upsert fields and server-stamp all three fields in `$setOnInsert`.
- Always stamp new document and `insertMany` records with server-derived demo metadata, including explicitly clearing demo tags for non-demo contexts.
- Retain Round118's tenant-scoped hidden-demo filtering and MAC visibility behavior.
- Add contract coverage for nested paths, rename targets and normal safe updates.

## Independent candidate verification

On the exact extracted Round23 archive with Round118 patch and this reconciliation patch applied:

- Round118 patch dry-run: passed (11 files).
- Round118 patch apply: passed (11 files).
- Reconciliation patch dry-run: passed (4 files).
- Reconciliation patch apply: passed (4 files).
- Offline contract suite: **255 passed, 0 failed**.
- JavaScript module syntax checks: **71 passed, 0 failed**.
- No `node_modules` installation was required for these offline tests.

## Remaining limits

- These are candidate/offline checks, not a live MongoDB/API/browser test or a production build.
- The full historical 143-path reconciliation and exact Round72–Round76 lineage remain outstanding.
- The candidate source is not integrated into canonical `main`.
- No MAC secret-vault implementation/API has been recovered or connected.
- No Telegram credentials were accessed or provisioned; no webhook was registered.
- Authentication/rotation/revocation/audit tests for Telegram provisioning and the shared-agent lifecycle have not been run.

Production remains **NO-GO**. This patch is a security reconciliation candidate and must not be mistaken for live MAC or Telegram readiness.
