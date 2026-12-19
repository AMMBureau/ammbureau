# Round221 — Express CSRF middleware behavior tests

Date: 18 December 2026
Status: sequential recovered-candidate patch; **not canonical application integration**.

## Exact lineage

- Base candidate: exact Round23 archive SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` plus Round219 patch SHA-256 `859491ceecd5153d78b7e5449d6621f1fbc0bded63024b3befdc7b4db75933de`.
- Round221 patch: `recovery/patches/ROUND221_ROUND219_EXPRESS_CSRF_MIDDLEWARE_TESTS.patch`.
- **Corrected repository patch SHA-256:** `1e009aebd912951dc7b33048cc20581803b3cf85fc76c876add241780d999c73`; 6,726 bytes.
- **Corrected repository patch Git blob SHA:** `a6ff6640abca6a70a9264959730df199e24f6b6a`.
- The previously recorded local artifact hashes were superseded. The repository artifact has now been replaced with the exact bytes independently replay-tested below.
- Round219 exact patch SHA-256 remains `859491ceecd5153d78b7e5449d6621f1fbc0bded63024b3befdc7b4db75933de`.

## Implementation and test improvement

Round219 tested the pure CSRF origin decision helper and asserted middleware placement. Round221 extracts the Express middleware factory into the same dependency-free module and directly tests the Express-compatible middleware function.

Coverage verifies:
- cookie-authenticated mutation with missing Origin returns HTTP 403, emits the CSRF error body and does not call `next`;
- valid cookie-session Origin calls `next`;
- safe GET and bearer-only requests call `next`;
- middleware remains registered before JSON body parsing.

## Independent exact replay

- Started from a second fresh extraction of the exact Round23 archive.
- Replayed the locally regenerated Round219 patch with SHA-256 `859491ceecd5153d78b7e5449d6621f1fbc0bded63024b3befdc7b4db75933de`.
- Replayed the corrected Round221 patch after Round219; both `git apply --check` and `git apply` succeeded.
- Byte-compared all four Round221 changed paths against the prepared candidate; all matched.
- Focused CSRF tests: **9 passed, 0 failed**.
- Full Round23 candidate offline suite: **255 passed, 0 failed, 0 skipped**.

## Promotion boundary

Round221 is a patch-on-patch candidate. Apply only after the exact Round219 patch to the exact Round23 archive. It must not be applied to a different source snapshot or canonical preview workspace. This is direct middleware-function testing, not live Express/network HTTP integration. Full dependency install, TypeScript/Vite/server build, live MongoDB, authenticated browser E2E and deployment remain outstanding. Production remains **NO-GO**.
