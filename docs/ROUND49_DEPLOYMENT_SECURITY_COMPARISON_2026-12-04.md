# Round 49 — deployment and security configuration comparison (4 December 2026)

**Candidates:** Round20 full-project snapshot and Iteration16 recovery snapshot.  
**Decision:** preserve Round20 deployment hardening as the stronger baseline for these infrastructure concerns; do not declare either full source archive canonical.

## Static validation

Both Compose files parsed successfully as YAML. Referenced Dockerfiles exist in both candidates. Round20's MongoDB initialization script bind mount exists. This is static validation only; no Docker daemon, image build, container startup, database connection or API health check was run.

| Configuration item | Round20 | Iteration16 |
|---|---|---|
| Compose services | MongoDB, ClamAV, API, web | MongoDB, API, web |
| MongoDB API credentials | Dedicated application user/password | Root MongoDB user/password |
| App-user bootstrap script | Present and mounted read-only | Absent |
| ClamAV service | Configured; API depends on it | Absent |
| Evidence encryption key | Required by Compose | Not declared |
| Evidence storage volume | Dedicated persistent volume | Not declared |
| API host port | Published on loopback only (127.0.0.1:4000) | No host port published |
| Web host port | 8080 | 8080 |
| Server-side MJS files | 20 | 3 |
| build:server copy behavior | Copies server/*.mjs | Explicitly copies three named modules |

Round20 has stronger controls in least-privilege database access and moderation evidence handling. Iteration16 does not publish the API port to the host, which is also a restrictive exposure choice; do not describe it as publicly exposed. The comparison is specific to the committed Compose files and does not establish runtime security.

## Build pipeline implication

The candidates have materially different server-side JavaScript module inventories. Round20's wildcard copy includes its 20 server `.mjs` files; Iteration16 explicitly copies its three current `.mjs` files. The copy commands must be reconciled with the final selected server module set and generated output before building a merged application.

Both candidates still lack a committed npm lockfile. The previously observed TS2688 missing `vite/client` error remains unresolved. No container image build or runtime verification is claimed.

## Integration recommendation

1. Carry forward Round20's separate MongoDB application account, read-only init script mount, ClamAV integration, evidence encryption requirement and dedicated evidence volume as security requirements for the integration design.
2. Retain Iteration16's newer security/privacy tests and source-audit work for compatibility review.
3. Preserve Iteration16's non-published API port behavior unless a documented deployment requirement justifies a different exposure model.
4. Reconcile module-copy rules with the actual merged server module inventory.
5. Generate and commit a lockfile only after a clean install using the selected manifest and a known package registry/cache.
6. Validate with Docker Compose, disposable MongoDB, ClamAV, API health checks, evidence upload/quarantine tests and tenant-scoped negative tests before release approval.

## Release accounting

No application source was merged into GitHub `main`. The requirements inventory remains **97 rows**; production-certified remains **0/97**. Production remains **NO-GO**.
