# Round187 — Round186 candidate archive integrity correction

**Date:** 2026-12-19  
**Scope:** Artifact recovery and independent re-verification of the Round186 isolated candidate.

## Finding

The archive later supplied at the earlier Round186 filename was 48,392 bytes and failed ZIP central-directory/integrity validation. Its SHA-256 was `f74c03d60be2fdd1ef9a22c429dda63931cf94f5f6c88536e47e3c212a271615`, which did not match the previously recorded Round186 candidate digest. It must not be used as a valid recovery archive.

## Recovery

The complete candidate was reconstructed from the preserved workspace at `round185-review/ammb-round20-baseline`. The workspace's three Round186 source files were re-hashed and match the committed manifest:
- `server/tenantContext.ts`: `90cb30d07fe7f19d34752149016e6d3c1d802b83b3c9ae282901844276790102`
- `scripts/tenant-boundary-contract-tests.mjs`: `eaaa2a6e5c28e39fff5b3673e2eecc7c40cc64c2655bcd0cafd1fe7780dfec41`
- `scripts/demo-data-safety-tests.mjs`: `ebc9b606d959be87bc34010090ec22227da00c43e0ee3090c84653f9e6962c74`

Replacement archive:
- File: `AMMB_round20_security_reconciliation_candidate_2026-12-19-round186-rebuilt.zip`
- SHA-256: `f8b76324127c5335fde9975d7928fe36f0f3b868ad635d21391616f7f30ed137`
- Size: 1,367,617 bytes
- Entries: 250 files
- ZIP integrity test: passed
- Sensitive-file-name scan: no `.env`, `.env.local`, `.env.production`, `.pem`, `.key` or `.p12` files found.

## Fresh verification

From the preserved workspace, `npm run test:offline` was rerun:
- **266 passed**
- **0 failed**
- **0 skipped**
- Exit code 0

`npm run build` was rerun and remains blocked at:
`TS2688: Cannot find type definition file for 'vite/client'.`

No fake Vite type shim or fabricated lockfile was added.

## Repository evidence correction

The Round186 manifest and report now reference the replacement archive digest and filename. The checksum sidecar has been replaced with a checksum for the verified rebuilt archive. The invalid supplied file is explicitly recorded as rejected evidence, not treated as a valid ZIP.

## Integration boundary

This archive is still an isolated Round20-derived recovery candidate. Its source is not fully integrated into canonical application source. The tenant middleware/model foundation from PR #87 is merged, but complete frontend/backend integration, semantic reconciliation, reproducible dependency installation, live database/API, authenticated browser E2E, MAC vault/provider operations and backup/restore acceptance remain outstanding.

**Production remains NO-GO.**
