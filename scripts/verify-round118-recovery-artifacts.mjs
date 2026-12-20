import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

const round68 = process.env.ROUND68_DIR;
const round130 = process.env.ROUND130_DIR;
assert.ok(round68, "ROUND68_DIR must point to the Round68 intake branch checkout");
assert.ok(round130, "ROUND130_DIR must point to the Round130 evidence branch checkout");

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const gitBlobSha = (bytes) => createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
const read = (root, path) => readFileSync(join(root, path));

const manifest = JSON.parse(read(round68, "recovery/evidence/AMMB_Round118_MAC_Lifecycle_Manifest_2026-12-09.json"));
assert.equal(manifest.parent_archive.sha256, "84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471");

const fullPath = "recovery/round118/round118-mac-demo-lifecycle.patch.gz.b64";
const encoded = read(round68, fullPath);
assert.equal(encoded.length, manifest.patch.repository_representation.bytes, "full base64 representation byte count");
assert.equal(sha256(encoded), manifest.patch.repository_representation.sha256, "full base64 representation SHA-256");

const chunkRoot = join(round130, "recovery/patches/round23");
const chunks = ["part01", "part02", "part03", "part04", "part05"].map((suffix) => readFileSync(join(chunkRoot, `round118-mac-demo-lifecycle.patch.gz.b64.${suffix}`)));
const joined = Buffer.concat(chunks);
assert.deepEqual(joined, encoded, "five chunk files must reproduce the full base64 representation byte-for-byte");

const gzipBytes = Buffer.from(encoded.toString("ascii"), "base64");
const patch = gunzipSync(gzipBytes);
assert.equal(patch.length, manifest.patch.bytes, "decoded Round118 patch byte count");
assert.equal(sha256(patch), manifest.patch.sha256, "decoded Round118 patch SHA-256");

const patchText = patch.toString("utf8");
const actualPaths = [...patchText.matchAll(/^diff --git a\/(.+?) b\//gm)].map((match) => match[1]).sort();
const expectedPaths = manifest.changed_files.map((entry) => entry.path).sort();
assert.deepEqual(actualPaths, expectedPaths, "Round118 patch changed paths must match its manifest");

const round123Path = "recovery/round118/ROUND123_ITERATION16_TENANT_HARDENING.patch";
const round123 = read(round68, round123Path);
assert.equal(round123.length, 8051, "Round123 patch byte count");
assert.equal(gitBlobSha(round123), "65dd39c0e7a0cb53684dcebfe0845155a4bd283a", "Round123 Git blob identity");
assert.match(round123.toString("utf8"), /^--- a\/server\/tenantContext\.ts/m);
assert.match(round123.toString("utf8"), /^--- a\/server\/tenantQuerySafety\.mjs/m);

console.log("PASS: Round118 base64 representation size/SHA-256");
console.log("PASS: five Round118 chunks reproduce the full representation byte-for-byte");
console.log(`PASS: decoded Round118 patch size=${patch.length}, sha256=${sha256(patch)}, changedFiles=${actualPaths.length}`);
console.log(`PASS: Round123 patch size=${round123.length}, gitBlob=${gitBlobSha(round123)}`);
console.log("LIMIT: integrity only; no Round23 source archive is checked out here, so no patch replay or application test is claimed.");
