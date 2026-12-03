# AMMB MAC, MAD and Environment Governance

**Round 42 candidate architecture — 2 December 2026**

## Product boundary

**Master Admin Console (MAC)** is the operational command centre. It manages configuration, administrators and permissions, tenants and chapters, verification, matchmaking rules, subscriptions, moderation, notifications, localization, security/audit, privacy, deployment environment variables and demo-data lifecycle.

**Master Admin Dashboard (MAD)** is the executive analytics and reporting surface. It measures registrations, verification throughput, introductions and matches, Wali/matchmaker engagement, chapter and regional performance, subscriptions/revenue, services/events, moderation trends and system health.

**MAC manages; MAD measures and reports.**

## Environment-variable control plane

The isolated Round42 candidate adds an allowlisted MAC catalog covering every key in `.env.example`. Values are write-only in the UI and encrypted at rest with AES-256-GCM. The API returns configuration and synchronization status, never stored secret values.

Eligible variables synchronize to Vercel Production, Preview and Development targets. Exact target matches are updated; missing variables are created; duplicate or overlapping target conflicts fail closed. MAC exposes pending/failed/synced/local-only status and a retry-all operation.

Local Docker Compose credentials are catalogued but not sent to Vercel. Bootstrap root-of-trust values—`PLATFORM_ENV_ENCRYPTION_KEY`, `VERCEL_TOKEN`, `VERCEL_PROJECT_ID`, and optional `VERCEL_TEAM_ID`—are visible as bootstrap-only and must be provisioned through the hosting secret manager. The initial `MONGODB_URI` must also be provisioned before the database-backed vault can load.

Writes and Vercel synchronization require Platform Admin authorization and MFA step-up. Audit intent is recorded before mutation. Routine MAC edits cannot enable privacy erasure execution/policy approval or legacy tenant backfill. Database URI and JWT rotations require typed confirmation; evidence-key rotation is blocked until versioned keyring and file re-encryption support exist.

Vercel environment changes update project settings for **new deployments**; they do not change already-running deployments. Redeploy and verify health/readiness after changes.

## Demo-data controls

MAC provides three independent tenant controls:
1. Enable/disable synthetic generation (`Tenant.demoDataEnabled`, default false).
2. Show/hide demo records from ordinary tenant queries (`Tenant.demoDataVisible`, default false).
3. Remove a selected synthetic batch through batch-scoped cleanup.

Disabling generation does not delete existing batches. Hiding does not delete data. Removal is a separate confirmed and audited action. The deployment-level `DEMO_DATA_ENABLED` switch remains a hard safety gate.

## Verification and release status

Round42 offline suite: **300 passed, 0 failed, 0 skipped**, including a clean-extraction retest. Vercel API tests use mocked HTTP responses only. No live Vercel API request, Atlas connection, database mutation or deployment was performed.

Runtime preflight remains **0/15 passed; 15 blocked**. The build remains blocked by missing `vite/client` types. The application source remains isolated in a recovery candidate and is not merged into canonical `main`. Production remains **NO-GO**.
