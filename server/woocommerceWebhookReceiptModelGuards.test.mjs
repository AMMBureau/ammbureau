import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("WooCommerce webhook receipt model is tenant-scoped, immutable and stores only encrypted payload references", async () => {
  const source = await readFile(new URL("./models/WooCommerceWebhookReceipt.ts", import.meta.url), "utf8");
  assert.match(source, /tenantIsolationPlugin/);
  assert.match(source, /encryptedPayloadRef/);
  assert.match(source, /bodySha256/);
  assert.match(source, /dedupeKey/);
  assert.match(source, /tenantId: 1, dedupeKey: 1.*unique: true/);
  assert.match(source, /tenantId: 1, storeId: 1, deliveryId: 1.*unique: true/);
  assert.match(source, /WOOCOMMERCE_WEBHOOK_RECEIPT_APPEND_ONLY/);
  assert.match(source, /insertMany/);
  assert.match(source, /bulkWrite/);
  assert.doesNotMatch(source, /rawBody|payload: \{ type: Schema.Types.Mixed/);
});
