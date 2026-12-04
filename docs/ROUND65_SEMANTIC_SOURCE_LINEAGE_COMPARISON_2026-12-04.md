# AMMB Round65 — semantic source-lineage comparison

**Date:** 4 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Branch:** `recovery/round65-semantic-lineage-audit`  
**Scope:** byte-exact and targeted semantic comparison of the recovered Round20 and Iteration16 source archives.  
**Decision:** preserve both as separate candidate lineages; do not import either wholesale.

## 1. Inputs and provenance

| Candidate | Local archive | Bytes | SHA-256 |
|---|---|---:|---|
| Round20 | `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` | 1,311,792 | `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e` |
| Iteration16 | `AMMBureau_iteration16_recovery_2026-11-29.zip` | 1,705,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` |

The two archive checksums identify the exact local inputs used for this comparison. This round did not find or reconstruct the missing Round41–43 full-source ZIP payloads.

## 2. Targeted file comparison

All nine shared high-risk files below differ byte-for-byte. `server/tenantQuerySafety.mjs` is present in Round20 and absent from Iteration16. The compared files include dependency scripts, API routes, session security, authorization, tenant isolation, frontend flows, deployment configuration and reverse-proxy policy.

| File | Round20 bytes | Iteration16 bytes | Finding |
|---|---:|---:|---|
| `package.json` | 5,602 | 3,777 | Different dependency scripts and offline test coverage |
| `server/index.ts` | 160,340 | 109,204 | 27 route declarations found only in Round20 by the targeted static route scan |
| `server/security.mjs` | 7,354 | 4,008 | Round20 has TOTP/MFA crypto helpers and optional session-claim support; Iteration16 removes these |
| `server/authorization.ts` | 4,768 | 4,231 | Iteration16 omits moderation case/evidence/appeal/enforcement, notification delivery and privacy deletion permission keys |
| `server/tenantContext.ts` | 5,734 | 6,691 | Iteration16 adds stronger server-owned demo metadata stamping and explicit replacement-operation rejection; Round20 uses a separate tenant query/update safety helper |
| `src/App.tsx` | 101,960 | 80,969 | Material UI/workflow divergence, including removed MFA setup/recovery and moderation/appeal UI blocks in the compared diff |
| `src/lib/api.ts` | 3,493 | 1,252 | Iteration16 removes safe-path validation, request timeouts, caller-abort handling and normalized network/response errors |
| `compose.yml` | 2,470 | 1,429 | Iteration16 changes app DB credentials to Mongo root credentials, defaults API to development, and omits ClamAV/evidence-volume configuration |
| `nginx.conf` | 1,010 | 1,207 | Iteration16 tightens CSP and overwrites forwarded-for; policy compatibility still needs browser/runtime validation |

The byte sizes are uncompressed file contents from the ZIP members. The route count is a simple static scan of `app/router.{get,post,put,patch,delete}(...)` declarations, not an AST-derived API inventory; treat it as a comparison signal, not a complete endpoint certification.

## 3. Security and feature trade-offs

### Round20 strengths to preserve or independently revalidate
- Broader route surface and moderation/privacy endpoints visible in the static route scan.
- TOTP generation/verification and encrypted MFA-secret helpers in `server/security.mjs`.
- Broader permission vocabulary in `server/authorization.ts`.
- Safer API client behavior: safe-path validation, bounded requests, caller cancellation and clearer network/response failures.
- Production-oriented Compose controls in the compared file: non-root app database identity, production default, ClamAV service and dedicated evidence volume.
- Larger offline contract suite in `package.json`.

### Iteration16 improvements to preserve or independently revalidate
- Server-owned demo metadata is stamped on insert paths; caller-provided demo flags are not trusted.
- Replacement operations are explicitly blocked for tenant-owned models.
- Tenant/demo protected paths receive additional update validation.
- Nginx overwrites the forwarded-for header rather than trusting a client-supplied chain.
- CSP is stricter in several directives, though browser compatibility and required media/style sources need validation.

### Critical omissions/regressions to resolve before any merge
- Do not lose Round20 MFA/TOTP capabilities while taking Iteration16 tenant-context changes.
- Do not lose Round20 moderation, evidence, appeal, notification-delivery and privacy-deletion authorization permissions.
- Do not import Iteration16's simplified API client without restoring path safety, timeouts, abort handling and normalized errors.
- Do not import Iteration16's Compose file as production configuration: its app connection uses MongoDB root credentials, its API defaults to development, and it omits the malware-scanning/evidence-storage services present in Round20.
- Do not select one tenant-isolation implementation until the aggregation/update guards from both lineages are reviewed together and covered by adversarial tests.

## 4. Candidate test evidence is not additive

Prior isolated reports recorded different results for different source states:
- Round20 baseline reproduction: 244 offline tests and 70/70 JavaScript syntax checks.
- Iteration16 candidate recovery: 126 offline tests and 29/29 syntax checks.
- Later Round61/63 patches were applied to a Round20-derived isolated candidate and have their own test results.

These numbers must not be summed, treated as a single suite, or presented as evidence for an integrated application. The exact source snapshot and commit must accompany every future test result.

## 5. Round65 disposition

1. Keep Round20 and Iteration16 as separate immutable evidence inputs.
2. Build a file-level reconciliation matrix for all 143 known divergent normalized paths, prioritizing server security, authorization, tenant models/plugins, API routes, frontend access controls, Compose, Nginx and privacy/moderation lifecycle.
3. Select individual changes only after review of their callers, data contracts and negative tests; do not copy whole files merely because one version is newer or larger.
4. Preserve Round20 MFA and broader product workflows while evaluating Iteration16 tenant metadata and proxy hardening as selective candidates.
5. Do not claim source integration until a dedicated application-source PR imports a reconciled tree and the exact merged commit passes clean dependency install, type/build, offline, disposable MongoDB/API, tenant isolation, browser E2E, security and restore gates.

## 6. Current repository boundary

The canonical GitHub `main` branch remains documentation/recovery governance only; `package.json` and the application tree are absent. The recovery branches are also documentation-only and do not contain these ZIP contents. No app source was changed by Round65.

**Production status remains NO-GO.**
