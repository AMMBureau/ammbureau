# MongoDB Atlas runtime onboarding and safe verification

Date: 2 December 2026

## Credential incident and immediate action

A MongoDB Atlas database password was pasted into a ChatGPT conversation. Treat that credential as exposed:
1. Rotate the password in Atlas immediately; do not reuse it.
2. Do not commit credentials, paste them into issues/PRs/chat, include them in logs, or place them in this document.
3. Review Atlas Database Access and Network Access activity after rotation.
4. Prefer a dedicated application database user with only `readWrite` on the AMMB validation database. Do not use an Atlas Admin account as the application runtime identity.
5. Keep an administrative identity separate for approved database migrations and maintenance.

## Atlas connection details (non-secret)

- Cluster hostname: `cluster0.75fcydl.mongodb.net`
- Intended validation database: `ammbureau_validation`
- Atlas SRV connection format:

```text
mongodb+srv://<application-user>:<URL-ENCODED-ROTATED-PASSWORD>@cluster0.75fcydl.mongodb.net/ammbureau_validation?retryWrites=true&w=majority
```

Use the exact database name after the hostname. URL-encode reserved characters in the rotated password. Do not use the old exposed password.

## Network access

- Keep Atlas Network Access restricted to the actual trusted outbound IP address of the machine running AMMB.
- The IP shown during Atlas setup is not proof that the current execution environment has that same public egress IP.
- Do not use `0.0.0.0/0` as a troubleshooting shortcut.
- Recheck the allowlist whenever the app is moved to a new host/deployment environment.

## Configure AMMB locally

1. From the full recovery candidate root, copy `.env.example` to `.env` without overwriting an existing local file.
2. Set `MONGODB_URI` to the validation URI above, with the rotated secret stored only in the local environment file or secret manager.
3. Restrict `.env` permissions (for example, mode `0600`) and verify it is ignored by Git.
4. Never include the URI in command-line arguments, shell history, screenshots, diagnostic output or logs.
5. Start only against the isolated validation database, never the production database, for the first connection test.

## Migration and startup hazards

AMMB startup is not a read-only connectivity probe. The current candidate startup path:
- connects with Mongoose;
- creates the default tenant if missing;
- runs legacy tenant inventory/backfill checks (and can write tenant IDs when explicitly enabled);
- bootstraps the initial admin if configured;
- creates/verifies model indexes;
- migrates legacy reports into moderation cases;
- starts background workers.

Therefore:
- Use a new, empty validation database for first runtime verification.
- Do not point the candidate at an existing production database.
- Do not set `ALLOW_LEGACY_TENANT_BACKFILL=true` until ownership has been reviewed, a verified backup exists, and a controlled migration plan is approved.
- Do not assume index creation is harmless; review duplicate-key risks and the AuthToken tenant-scoped index migration runbook before using a populated database.
- Verify backup/restore and capture a pre-migration inventory before any production migration.

## Verification sequence

1. Rotate the exposed password and create the least-privilege validation user.
2. Confirm Atlas allowlist from the actual host where AMMB will run.
3. Configure local `MONGODB_URI` for `ammbureau_validation`.
4. Install dependencies from a committed lockfile once network access is available; do not fabricate a lockfile.
5. Run static/offline tests, then build.
6. Start the API against the empty validation database and verify `/api/health` and `/api/ready`.
7. Run tenant isolation, chapter authorization, demo visibility, moderation evidence, worker idempotency and negative cross-tenant API tests.
8. Capture logs with secrets redacted; verify no connection URI/password is logged.
9. Only after disposable-environment success, plan backup, migration, index transition, rollback and restore drills.

## Current status

The Atlas host and a database username were supplied by the project owner, but the exposed password is intentionally not retained here. No connection has been made from this environment and no database has been modified. This environment has not demonstrated Atlas network reachability or authenticated access. Runtime preflight/build blockers documented in the implementation status remain open. Production remains **NO-GO**.
