# Round184 — nested `$setOnInsert` tenant metadata hardening

**Date:** 2026-12-19  
**Candidate lineage:** isolated Round20-derived recovery candidate  
**Status:** candidate-only; not integrated into canonical application source.

## Finding

The prior `hasUnsafeTenantUpdate` helper deliberately exempted `$setOnInsert` because tenant middleware validated and stamped its root ownership fields. However, that exemption also admitted dotted paths such as `profile.tenantId` and nested object payloads such as `profile: { tenantId: ... }`. A regular tenant upsert could also supply `demoBatchId` or `isDemoData` in `$setOnInsert`; the previous middleware stamped those fields only for demo scope and otherwise left caller-supplied values intact.

## Remediation

- `$setOnInsert` must be a non-array object; malformed values fail closed.
- Direct root `tenantId`, `demoBatchId` and `isDemoData` keys may pass the helper only because tenant middleware overwrites/removes them.
- Dotted protected paths and nested object keys containing any protected ownership field are rejected recursively.
- Tenant middleware always stamps `tenantId` from the authenticated tenant scope.
- Demo scope stamps the server-owned `demoBatchId` and `isDemoData=true` values.
- Non-demo scope removes caller-supplied `demoBatchId` and `isDemoData` from `$setOnInsert`.
- Cyclic update objects fail closed in the nested inspection helper.

## Regression coverage

Added cases for:
- direct root ownership keys accepted for middleware stamping;
- dotted `profile.tenantId` rejected;
- nested `profile.tenantId` rejected;
- nested `flags.isDemoData` rejected;
- middleware source contract confirms caller-supplied demo fields are removed outside demo scope.

Focused tenant test run: **12 passed, 0 failed**.  
Full `npm run test:offline`: **264 passed, 0 failed, 0 skipped** (exit 0).

## Remaining verification boundary

`npm run build` remains blocked with TypeScript `TS2688` because `vite/client` definitions are unavailable. This candidate has no `node_modules` directory or package lockfile; no fake shim or lockfile was created. No live database, authenticated browser E2E, production deployment, or live MAC operation is claimed. Production remains **NO-GO**.
