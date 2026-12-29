# Round743 — MAC provider capability negotiation and disconnected-mode policy

**Date:** 29 December 2026  
**Workstream:** Management & Administration Console; issue #110  
**Status:** Pure policy implementation and CI coverage added; provider adapters, persistence and UI remain outstanding.

## Implementation

Added `server/macProviderCapabilityPolicy.mjs` with a deterministic `evaluateProviderCompatibility` function. It evaluates a portable workload profile against a normalized provider descriptor without importing provider SDKs, making network requests or reading credentials.

The policy:
- Accepts only explicit, granular capability declarations with adapter version and evidence references.
- Distinguishes `supported`, `supported-with-constraints`, `unsupported` and `unknown`.
- Treats missing or unknown required capabilities as blockers, never as support.
- Reports constrained support and unavailable optional capabilities as warnings.
- Rejects duplicate declarations, contradictory constraints, malformed evidence, invalid versions and hostile/accessor-backed inputs.
- Allows deterministic offline/dry-run compatibility analysis while disconnected.
- Keeps remote execution authorization explicitly `not-evaluated`; a validated connection is not itself deployment approval.
- Reports remote actions blocked while the provider is disconnected, unverified or revoked.
- Performs no remote side effects.

Added adversarial tests in `server/macProviderCapabilityPolicy.test.mjs` and wired them into recovery-governance CI.

## Deliberately not implemented

This increment does not add provider-specific Vercel, Namecheap or Bluehost adapters, provider connection storage, credential/vault integration, environment/target models, deployment plan persistence, release orchestration, approval routes, DNS changes, artifact uploads or remote deployment.

The current MAC source-recovery issue #110 remains open. The policy is a reusable control-plane foundation, not a working MAC product or deployment system. Live provider capability declarations must be supported by current adapter evidence; no capability is inferred from a brand name. Production deployment remains NO-GO.
