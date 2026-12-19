# MAC and application recovery — exact payload availability matrix

**Recorded:** 2026-12-19  
**Status:** source recovery in progress; no production promotion authorized.

## Why this matrix exists

The recovery records contain both exact patch payloads and reports that merely describe missing patches. These are not interchangeable. This matrix records what was fetched from GitHub and what can or cannot be replayed safely.

## Verified available artifacts

| Artifact | Exact evidence | Replay disposition |
|---|---|---|
| Round23 full application candidate | Archive SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | Available in isolated recovery workspace; candidate baseline, not canonical main |
| Round118 MAC demo lifecycle | Five payload parts under `recovery/patches/round23/`; concatenated compressed representation SHA-256 `f34f1aa3b7960d8596e9aee7b7d1a5757d316588c1273cf8e64330c1f8d78229`; decoded patch SHA-256 `75231d450d2f0e3b20fbdaf6c25662369e29cdd68e22b0ee4e067295bcd98163` | Exact payload is preserved and the prior isolated clean replay is recorded; do not treat as integrated |
| Round123 Iteration16 tenant hardening | `recovery/round118/ROUND123_ITERATION16_TENANT_HARDENING.patch`, blob SHA `65dd39c0e7a0cb53684dcebfe0845155a4bd283a` | Exact patch text fetched; it tightens tenant/demo metadata writes, replacement updates, dotted-path mutation and tests. Parent applicability and full runtime regression still need independent verification |
| Round61 CSRF source patch | `recovery/patches/ROUND61_CSRF_SOURCE_PATCH.diff` | Exact GitHub artifact exists; parent chain must be verified before replay |
| Round63 session claim patch | `recovery/patches/ROUND63_SESSION_CLAIM_HARDENING.diff` | Exact GitHub artifact exists; parent chain must be verified before replay |
| Round67 tenant demo metadata patch | `recovery/patches/ROUND67_TENANT_DEMO_METADATA_HARDENING.diff` | Exact GitHub artifact exists; parent chain must be verified before replay |
| Round35 frontend inventory/MAC access patch | `docs/recovery/patches/ROUND35_FRONTEND_INVENTORY_AND_MAC_ACCESS.patch` | Exact GitHub artifact exists; its Round34/parent lineage must be verified before replay |

## Missing payloads — hard stop for sequential replay

- Exact Round30 source candidate archive is missing; Round31 declares required SHA-256 `a9df069e7f199c67efbda1f13078e8df3a3127967a57e426e95c9030b5d71210`.
- Exact Round24 and Round25 patch ZIPs are missing, despite manifests and test reports.
- Exact Round26–Round30 source patch payloads are not recovered as a complete sequential chain.
- Exact Round72, Round73, Round74, Round75 and Round76 patch bytes are not present in the completed Library inventory or the inspected 85-archive handoff bundle.
- Round118 is a newly named reconstruction from Round23; it is not a replay of Round72–Round76.
- Round68, Round129–Round131 and other later evidence reports are not their source payloads.

Do not synthesize source files from reports, reuse old hashes for reconstructed files, or replay a later delta on an unrelated tree.

## MAC vault evidence boundary

Round42's report describes a candidate implementation of an allowlisted environment catalog, AES-256-GCM encrypted values, write-only UI/API, MFA step-up and mocked Vercel synchronization. However, the directly inspected Round20/Round23/Iteration16 candidates and the 85-archive bundle did not provide an independently identified, complete vault source module that can be promoted as the real MAC vault. The Round42 document is implementation evidence, not the executable source bytes or live runtime proof.

Round84 records the correct bootstrap boundary: the initial database URI, encryption root key and provider authorization must be provisioned outside the database-backed vault they unlock. No populated credentials belong in this repository.

## Mandatory replay protocol

For every recovered payload:

1. Record its original immutable artifact, byte length, SHA-256 and source branch/commit.
2. Verify its declared parent archive/tree hash exactly.
3. Apply to a fresh copy of that exact parent with a clean patch check.
4. Compare every changed file with the patch manifest.
5. Run the full offline suite and relevant targeted security tests.
6. Review semantic conflicts against all overlapping source changes, especially tenant context, authorization, MFA, audit, moderation and worker lifecycle.
7. Only then add the resulting candidate to the reconciliation manifest.

A passing offline suite does not establish a successful build, live API/database, browser, provider or production deployment.

## Next implementation gates

1. Recover missing parent artifacts and finish the full Round20/Iteration16/security reconciliation.
2. Reconstruct the full application candidate and restore deterministic dependency installation, lockfile, typecheck and production build.
3. Reconcile and implement the MAC vault from exact source if it exists; otherwise create a newly named, reviewed implementation against the recovered application baseline.
4. Implement provider-neutral registry, disconnected dry-run, capability-negotiated adapters, scoped environment synchronization and durable release orchestration.
5. Implement UI-independent secure provisioning only after the actual vault and owner/MFA authorization are verified.
6. Complete disposable MongoDB/API/browser security tests, then authenticated staging, backup/restore and rollback drills.

**Release decision: NO-GO.** No missing patch was fabricated or applied. No credentials, external provider accounts, Telegram webhook or production data were changed.
