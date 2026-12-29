import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Block model has tenant uniqueness and optimistic versioning", async () => {
  const source = await readFile(new URL("./models/Block.ts", import.meta.url), "utf8");
  assert.match(source, /versionKey: 'version', optimisticConcurrency: true/);
  assert.match(source, /tenantIsolationPlugin/);
  assert.match(source, /tenantId: 1, blockerId: 1, blockedAccountId: 1.*unique: true/);
  assert.match(source, /MEMBER_SAFETY_BLOCK_QUERY_UPDATE_FORBIDDEN/);
  assert.match(source, /MEMBER_SAFETY_BLOCK_REPLACEMENT_FORBIDDEN/);
  assert.match(source, /assertLifecycleBulkWriteForbidden/);
});
