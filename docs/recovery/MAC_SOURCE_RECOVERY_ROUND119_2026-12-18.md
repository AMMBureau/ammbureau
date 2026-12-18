# MAC Source Recovery — Round119 Direct Archive Verification

**Date:** 2026-12-18  
**Scope:** Direct file-level verification of preserved Round20, Round23, Iteration16 and the 85-archive handoff bundle.  
**Status:** PARTIAL MAC FOUNDATION RECOVERED; complete MAC/vault source NOT RECOVERED.  
**Release decision:** NO-GO.

## Exact archives verified

| Artifact | SHA-256 | Result |
|---|---|---|
| Round20 application candidate | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 ZIP entries; application source present |
| Round23 recovery candidate | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 250 ZIP entries; application source present |
| Iteration16 recovery archive | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 176 ZIP entries; application source present |
| Complete handoff bundle | `86a89c83fd876396d5eadb708fc816469b84731081b740684976225f20d29171` | 89 outer entries; 85 nested project archives |

The archive files were materialized from the AMMB Library into an isolated recovery workspace. ZIP contents were read without overlaying candidate trees or changing canonical `main`.

## Direct source findings

- Round20 contains MAC-related UI in `AMMBureau_app/src/App.tsx` and platform/tenant/demo-data administration routes in `AMMBureau_app/server/index.ts`.
- Round23 contains the corresponding MAC UI and platform administration route foundations in `ammb-round21-next/src/App.tsx` and `ammb-round21-next/server/index.ts`.
- Iteration16 contains MAC-related code in `src/App.tsx`, `server/index.ts`, and `server/tenantContext.ts`.
- These are partial platform administration and demo-data controls. They are not a complete MAC configuration platform or secret vault.
- A scan of 85 nested ZIP archives covered 7,943 source/documentation files. It found no implementation of `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, a vault adapter, a secret-store API, or a Telegram webhook integration.
- The words “secret manager” occur in historical backlog/security documentation as a planned operational capability; this is not evidence of executable vault code.
- The scan is bounded to the preserved handoff bundle and the three exact candidates above. It does not prove that no separately held MAC/MAD deliverable exists outside this recovery set.

## Reconciliation decision

1. Retain Round20, Round23, and Iteration16 as distinct immutable recovery inputs.
2. Do not select one candidate as the complete MAC source solely because it is newer or has more offline tests.
3. Reconcile overlapping MAC UI, route handlers, tenant context, authorization, audit semantics, and all later security changes by file-level provenance and tests.
4. The Round118 MAC demo-data lifecycle reconstruction is candidate-only and must be kept distinct from historical Round72–Round76 patch recovery. Its README records 254 offline tests and 71 syntax checks, but build blocked and runtime preflight 0/15. Its docs are not a substitute for verifying every patch payload and parent hash.
5. Do not promote any candidate source to `main` until the complete source manifest and conflict resolution are reviewed, dependencies are reproducible, and runtime/security checks can run.

## Telegram provisioning gate

The following capabilities remain absent/unverified in the inspected source:

- MAC-designated encrypted secret vault and its real API/adapter.
- Owner-authenticated, MFA step-up, write-only provisioning channel.
- UI-independent bootstrap/provisioning route.
- Telegram secret metadata, rotation and revocation lifecycle.
- Telegram webhook adapter and shared-agent routing.
- Live authenticated end-to-end staging acceptance.

No Telegram credential values were read, generated, copied, or stored during this audit. No webhook was registered. Do not substitute GitHub repository secrets, plaintext files, ordinary database fields, or deployment variables for the designated MAC vault.

## Updated six-step status

| Step | Verified status |
|---|---|
| 1. Recover and reconcile MAC source | **Partial source recovered; complete lineage and vault absent from inspected candidates.** |
| 2. Implement secure vault-connected provisioning | **Blocked: no actual vault implementation/API recovered.** |
| 3. UI-independent secure provisioning route | **Not implemented; depends on step 2.** |
| 4. Provision both Telegram secrets | **Not done; secure vault write channel unavailable.** |
| 5. Test authentication, rotation, revocation and audit | **Not run; no provisioning implementation or vault runtime.** |
| 6. Connect shared agent and verify live lifecycle | **Not connected or verified.** |

**Production remains NO-GO.** This report records source recovery evidence only; it is not an implementation, deployment, or live acceptance claim.
