# Round220 — independent Round20 / Round23 / Iteration16 offline revalidation

Date: 18 December 2026
Scope: recovered source archive integrity and offline candidate tests only.

## Archive identity and ZIP integrity

| Candidate | Archive SHA-256 | ZIP integrity |
|---|---|---|
| Round20 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | `unzip -t`: no errors |
| Round23 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | `unzip -t`: no errors |
| Iteration16 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | `unzip -t`: no errors |

## Fresh offline test results

| Candidate | Command / execution | Tests passed | Failed | Skipped |
|---|---|---:|---:|---:|
| Round20 | `npm run test:offline` | 244 | 0 | 0 |
| Round23 + Round219 CSRF candidate patch | `npm run test:offline` | 252 | 0 | 0 |
| Iteration16 | `npm run test:offline` (four chained groups) | 126 (102 + 9 + 6 + 9) | 0 | 0 |
| **Total** | Three independent candidate workspaces | **622** | **0** | **0** |

Round23's 252 includes the six focused CSRF helper/middleware-order tests introduced by Round219. The Round219 patch was independently applied to a second fresh extraction of the exact Round23 archive, all five changed files were byte-compared with the prepared candidate, and the complete 252-test suite passed again.

## What this establishes

- The three archive files are readable ZIPs and match the recorded SHA-256 identities.
- Their declared offline test commands can be rerun in the extracted candidate workspaces.
- The Round219 CSRF patch is applicable to its exact Round23 parent and its resulting candidate passes the complete offline suite.
- This is reproducible candidate-level evidence; it does not resolve the semantic divergence among the three source snapshots.

## What this does not establish

- No dependency installation, lockfile regeneration, TypeScript/Vite production build, or server bundle build was completed.
- No live Express HTTP test, MongoDB replica-set test, concurrency/failure-injection test, authenticated browser E2E, deployment or restore drill was run.
- Candidate tests do not establish that the same source is integrated in canonical `main`.
- Round20, Round23 and Iteration16 remain distinct source lineages. Do not overlay them wholesale or promote Round219 outside the exact Round23 parent without sequential reconciliation.
- The canonical repository still requires complete product frontend/backend source integration and requirement-level acceptance.

**Conclusion:** 622 offline candidate tests passed with zero failures or skips across the three recovered lineages (Round23 count includes Round219). This is not application release acceptance. Production remains **NO-GO**.
