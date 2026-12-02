# AMMB Round 32 — Moderation Evidence Access Audit Coverage

**Date:** 2 December 2026  
**Scope:** Isolated recovery candidate only. No application source was merged into canonical `main`.

## Finding

The moderation evidence download endpoint verified tenant-scoped metadata, malware-clear status and SHA-256 integrity, but successful file downloads were not recorded as access events. The restricted evidence metadata-list endpoint likewise had no explicit read-access event. For sensitive moderation evidence, upload and scan audit events alone are insufficient to reconstruct who accessed evidence.

## Remediation

- Added a fail-closed `moderation.evidence_download` audit event after integrity verification and before response transmission. The event records case ID, evidence ID, byte count and MIME type; it does not record file contents, storage keys or hashes.
- Added a fail-closed `moderation.evidence_list` audit event for successful restricted metadata-list access, recording case ID and result count. Response projection continues excluding `storageKey` and `sha256`.
- Added two route-contract regression tests and wired them into `npm run test:offline`.
- Documented the endpoints and event names in the candidate API reference.

## Verification

- Full offline suite: **271 passed, 0 failed, 0 skipped**, both in the working tree and after applying the patch to a clean Round31 candidate extraction.
- Focused access-audit tests: **3 passed, 0 failed**.
- JavaScript syntax checks: passed.
- Runtime preflight: **0/15 passed; 15 blocked** (project dependencies/lockfile unavailable, registry DNS ECONNREFUSED, Docker/Podman/MongoDB/ClamAV unavailable).
- Build: blocked by `TS2688: Cannot find type definition file for 'vite/client'`.

## Limitations and release decision

Evidence-list and download access events use a separate fail-closed database write before sensitive data is returned. If persistence fails, the route errors and withholds the file/metadata. This does not provide a transactional outbox for every audit workflow; operational alerting, retention policy and live authorization tests remain required.

**Production decision: NO-GO.** Source remains candidate-only and is not merged to canonical `main`.
