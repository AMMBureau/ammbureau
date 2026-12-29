# Round749 — MAC disconnected deployment dry-run planner

**Date:** 29 December 2026  
**Workstream:** Multi-provider Admin Console (MAC); issue #110  
**Status:** Deterministic disconnected plan policy added; no provider adapter, vault resolution or remote deployment execution.

## Change

Adds `buildMacDeploymentDryRunPlan` on top of the existing evidence-backed provider capability evaluator.

- Validates a provider-neutral workload profile, provider descriptor and deployment target.
- Requires capability evidence for supported declarations and preserves unknown/unsupported required capabilities as blockers.
- Accepts only explicit configuration key names and opaque `vault-ref:` identifiers; raw secret values and unknown fields are rejected.
- Fingerprints the normalized workload, provider version, target, capability results and secret-reference identities deterministically.
- Returns a redacted reference-presence summary without exposing vault reference IDs or secret values.
- Always reports `remoteExecutionAuthorization: not-authorized`, `remoteSideEffectsPerformed: false`, `secretValuesRead: false` and `secretReferencesResolved: false`, even when the provider connection is validated.
- Keeps production approval unevaluated; a dry-run-ready result is never a deployment-ready or release-approved result.

Recovery-governance CI runs the dry-run policy tests.

## Boundary

The planner does not connect to Vercel, Namecheap, Bluehost or another provider; resolve a MAC vault reference; inspect real provider capabilities; persist environment/target state; synchronize variables; create release jobs; or deploy/rollback. It does not verify that a supplied vault reference exists. No credentials are required or stored.

## Remaining MAC work

- Reconcile MAC application source and existing vault contract before implementing runtime adapters.
- Add durable tenant-scoped environment, target and workload-profile registries.
- Implement write-only vault provisioning, reference existence checks, rotation and redacted drift-aware sync.
- Add verified provider-specific adapters, release orchestration, approvals, health checks, rollback and backup/restore.
- Complete authenticated staging E2E and production release acceptance.

Production remains NO-GO.
