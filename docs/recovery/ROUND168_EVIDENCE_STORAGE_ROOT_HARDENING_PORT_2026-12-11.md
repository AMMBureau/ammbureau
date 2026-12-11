# AMMB Round168 — evidence storage root hardening port

**Date:** 11 December 2026  
**Base candidate:** Round166 full candidate archive  
**Base SHA-256:** 22c59909aae856a4f09c7331696659793aca616478edfb82e95d3b92b3b4d3d5  
**Provenance:** reviewed behavioral port of Round31 evidence-storage changes. This is not an exact Round30/31 chain replay because the declared Round30 and Round29 parent archives are missing.

## Changes

- Added a real-directory assertion using lstat before evidence reads and deletes; symlink and non-directory roots fail closed.
- Added read-only listEvidenceFiles() inventory that rejects symlinked roots, lists only regular files with 48-hex .enc keys, and reports unexpected entries without deleting or following them.
- Added regression coverage proving read and delete refuse a symlinked root without modifying the external target, and inventory rejects symlink roots while identifying ordinary unexpected files.

The behavior is based on the Round31 patch's server/evidenceStorage.mjs and test changes, reviewed against the Round30 evidence report. It is deliberately re-applied as a new Round168 increment on the verified Round166 candidate rather than claiming the missing historical patch chain has been reconstructed.

## Verification

- npm run test:offline: 257 passed, 0 failed, 0 skipped.
- node --check across scripts, server, and src: 73 files passed.
- Runtime preflight: 0/15 passed, 15 blocked.
- npm run build: blocked at TypeScript with TS2688: Cannot find type definition file for vite/client.
- No live MongoDB, API, ClamAV, shared-volume, browser, backup/restore or deployment test is claimed.

## Source provenance and limitations

Round31 patch SHA-256: cc3cb733fbd487725936b6255c41bbc4de78c859da6f7454506d827506aba947. Its manifest declares Round30 parent SHA-256 a9df069e7f199c67efbda1f13078e8df3a3127967a57e426e95c9030b5d71210. The exact Round30 archive and its Round29/Round28 parents remain unavailable. This Round168 port is independently tested but does not establish ancestry or canonical integration.

**Release decision: NO-GO.** Candidate-only offline hardening; production runtime acceptance and canonical source integration remain outstanding.
