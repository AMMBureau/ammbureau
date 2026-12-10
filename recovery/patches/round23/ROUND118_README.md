# Round118 patch application

This is a newly authored candidate patch against the exact Round23 recovery archive. It is **not** the missing historical Round72–Round76 patch chain and must not be applied to another parent.

Parent archive SHA-256:
`84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`

The compressed patch is stored as five base64-encoded gzip text parts. Concatenate the parts in numeric order, then decode and decompress:

```bash
cat recovery/patches/round23/round118-mac-demo-lifecycle.patch.gz.b64.part01 \
    recovery/patches/round23/round118-mac-demo-lifecycle.patch.gz.b64.part02 \
    recovery/patches/round23/round118-mac-demo-lifecycle.patch.gz.b64.part03 \
    recovery/patches/round23/round118-mac-demo-lifecycle.patch.gz.b64.part04 \
    recovery/patches/round23/round118-mac-demo-lifecycle.patch.gz.b64.part05 \
    > round118.patch.gz.b64

python - <<'PY'
import base64, gzip, hashlib
from pathlib import Path
encoded = Path("round118.patch.gz.b64").read_bytes()
patch = gzip.decompress(base64.b64decode(encoded))
assert hashlib.sha256(patch).hexdigest() == "75231d450d2f0e3b20fbdaf6c25662369e29cdd68e22b0ee4e067295bcd98163"
Path("round118-mac-demo-lifecycle.patch").write_bytes(patch)
PY
```

Extract the exact Round23 parent archive, verify its SHA-256, then from the application root:

```bash
git apply --check round118-mac-demo-lifecycle.patch
git apply round118-mac-demo-lifecycle.patch
npm run test:offline
```

Recorded clean replay: 254 offline tests passed; 71 JavaScript syntax checks passed. Full build is blocked by missing `vite/client`; runtime preflight is 0/15. This candidate is not production certified and is not integrated into canonical `main`.
