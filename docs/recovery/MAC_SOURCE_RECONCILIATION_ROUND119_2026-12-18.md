# MAC Source Reconciliation — Round20 vs Round23 vs Iteration16

**Date:** 2026-12-18  
**Scope:** Selected MAC-relevant source files only; this is a targeted comparison, not completion of the full 143-path archive conflict register.

## Exact file identity results

Round20 and Round23 are byte-identical for the selected core files below. Iteration16 has a distinct implementation in four of those files; the Tenant model is byte-identical across all three.

| File | Round20 SHA-256 | Round23 SHA-256 | Iteration16 SHA-256 |
|---|---|---|---|
| `src/App.tsx` | `e55c5dd16207d0d931abd635fd2d25c27200d5b0d79a2bb7a682205dafa82c3f` | same | `50351a39d68451fefea83a5696edf5a0c8dd45ef45cf1e2fb0e32ab189d6afc6` |
| `server/index.ts` | `0e00d003725faf2ef461b97b289eb599cade47aba7988dfc9dd16d2eb32eeda0` | same | `4f89acd9d068ba6387f8b16af0d38dabfa1f91f1e6dd81be770a129c130d3522` |
| `server/tenantContext.ts` | `4275596bf8cf7712251e19e2739daeeb8a82246934e4f5f76fe8761035ed552b` | same | `332717aba74c8c8d38f37bc53bc9517aafe75c94d1e5c6a91893a57c6283d122` |
| `server/authorization.ts` | `fadab0457e1310f82bf71fa28fd9a518389fbc502102733f525153dfd9ff67ff` | same | `0e83b554290f8217d40845a11b2ebf87fd52c16cc824a5457667c3211c59c742` |
| `server/models/Tenant.ts` | `c076643682ba5ba9a21d6a5e7df9cf957da1c5ff550e285137af10e2737f7782` | same | same |

## Material divergences requiring explicit reconciliation

### Frontend (`src/App.tsx`)

The Round20/Round23 frontend includes the Moderation Workspace route and UI, MFA setup/recovery-code flow, moderation appeal submission, and step-up prompts for sensitive actions. The inspected Iteration16 version omits those corresponding UI flows. This does not mean every Round20 implementation is correct or runtime verified; it means these Round20 capabilities must not be lost when reconciling Iteration16.

### Server (`server/index.ts`)

The inspected Iteration16 server differs substantially from Round20/Round23. The diff shows missing MFA/TOTP security imports and flows, moderation appeal decision handling, multiple step-up guards, authentication throttling middleware, and moderation lifecycle worker/migration functions. These differences require route-by-route security and behavior reconciliation, not a wholesale replacement with Iteration16.

### Tenant context (`server/tenantContext.ts`)

Iteration16 contains potentially important hardening that must be preserved or explicitly superseded only with equivalent tests:
- Rejects update pipelines for tenant-owned collections.
- Disables replacement updates and replacement query operations.
- Rejects nested tenant/demo metadata mutation.
- Server-stamps tenant and demo metadata for inserts/upserts.
- Uses an explicit prohibited aggregation-stage guard.

Round20/Round23 use a different tenant-query safety helper and different update/replacement handling. A security review must establish whether the later Round20 logic retains equivalent or stronger guarantees across every Mongoose operation before choosing the final implementation.

### Authorization (`server/authorization.ts`)

Iteration16 and Round20/Round23 contain materially different role-permission catalogs. The selected diff indicates that Round20/Round23 includes broader explicit permissions, including moderation and other operational capabilities, while Iteration16's catalog is narrower. Preserve deny-by-default behavior and verify every route's role and resource scope; do not simply copy either permission array without endpoint-level tests.

### Tenant model

The selected `Tenant.ts` file is byte-identical across the three candidates. This is useful provenance evidence but does not establish that all model schemas or migrations are aligned.

## Reconciliation decision

- Use the byte-identical Round20/Round23 selected files as one provenance group, not as two independent implementations.
- Do not overwrite Round20/Round23 with Iteration16 wholesale: the frontend/server diff would lose visible MFA and moderation capabilities and server-side security/operational flows.
- Do not discard Iteration16 tenant-context hardening: carry forward its stricter metadata/replacement protections where compatible, or prove an equivalent protection in the chosen implementation.
- Reconcile the complete route and middleware inventory, role matrix, tenant query/write coverage, audit ordering, MFA/step-up, moderation appeals, migration/worker lifecycle, and test contracts before integration.
- This targeted comparison does not resolve the remaining historical Round72–Round76 patch chain or all 143 divergent normalized paths.

## Telegram/MAC consequence

None of the selected candidates contains a real MAC secret-vault implementation or Telegram provisioning. The partial MAC UI and platform administration routes are not sufficient to provision credentials. Vault integration and the independent provisioning endpoint remain separate implementation work after the source baseline and authorization model are reconciled.

**Status:** targeted provenance comparison completed; full MAC source reconciliation and runtime acceptance remain open. Production remains NO-GO.
