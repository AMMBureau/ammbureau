import test from "node:test";
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { verifyWooCommerceWebhook } from "./woocommerceWebhookSecurityPolicy.mjs";

const secret = "test-only-secret-material-with-32-bytes-minimum";
const rawBody = JSON.stringify({ id: 501, status: "processing", total: "25.00" });
const context = (overrides = {}) => ({
  tenantId: "tenant-1",
  storeId: "store-1",
  storeOrigin: "https://shop.example.com",
  environment: "production",
  allowedTopics: ["order.created", "order.updated"],
  ...overrides,
});
const signedInput = (overrides = {}) => {
  const body = overrides.rawBody ?? rawBody;
  return {
    signature: createHmac("sha256", secret).update(body).digest("base64"),
    deliveryId: "delivery-501",
    topic: "order.updated",
    source: "https://shop.example.com/",
    rawBody: body,
    ...overrides,
  };
};

test("verifies native WooCommerce HMAC and binds delivery to trusted store context", () => {
  const result = verifyWooCommerceWebhook(signedInput(), context(), secret);
  assert.equal(result.ok, true);
  assert.equal(result.delivery.tenantId, "tenant-1");
  assert.equal(result.delivery.storeId, "store-1");
  assert.equal(result.delivery.topic, "order.updated");
  assert.match(result.delivery.dedupeKey, /^woocommerce:[a-f0-9]{64}$/);
  assert.equal(result.delivery.dedupeKey.length, 76);
  assert.match(result.delivery.bodySha256, /^[a-f0-9]{64}$/);
  assert.equal(Object.isFrozen(result.delivery), true);
  assert.equal(Object.hasOwn(result.delivery, "rawBody"), false);
});

test("rejects altered body, signature and malformed base64", () => {
  const signed = signedInput();
  assert.equal(verifyWooCommerceWebhook({ ...signed, rawBody: rawBody + " " }, context(), secret).code, "signature_mismatch");
  assert.equal(verifyWooCommerceWebhook({ ...signed, signature: "A".repeat(44) }, context(), secret).ok, false);
  assert.equal(verifyWooCommerceWebhook({ ...signed, signature: "not-base64" }, context(), secret).code, "invalid_signature_format");
});

test("verifies the exact bytes of a raw Buffer without decoding or JSON reserialization", () => {
  const exactBytes = Buffer.from([0x7b, 0x22, 0x78, 0x22, 0x3a, 0xff, 0x7d]);
  const signed = signedInput({ rawBody: exactBytes });
  const result = verifyWooCommerceWebhook(signed, context(), secret);
  assert.equal(result.ok, true);
  assert.equal(result.delivery.bodySha256, createHash("sha256").update(exactBytes).digest("hex"));

  const changedBytes = Buffer.from(exactBytes);
  changedBytes[5] = 0xfe;
  assert.equal(verifyWooCommerceWebhook({ ...signed, rawBody: changedBytes }, context(), secret).code, "signature_mismatch");
});

test("rejects oversized strings and Buffers before allocating a defensive copy", () => {
  const oversizedBuffer = Buffer.alloc(1_048_577);
  // Build headers before instrumenting Buffer.from: crypto's HMAC key setup
  // may legitimately use Buffer.from and is outside the body-copy assertion.
  const oversizedStringInput = signedInput({ rawBody: "x".repeat(1_048_577) });
  const oversizedBufferInput = signedInput({ rawBody: oversizedBuffer });
  const originalFrom = Buffer.from;
  let copyAttempts = 0;
  try {
    Buffer.from = function (...args) {
      copyAttempts += 1;
      throw new Error("unexpected body copy");
    };
    const stringResult = verifyWooCommerceWebhook(oversizedStringInput, context(), secret);
    const bufferResult = verifyWooCommerceWebhook(oversizedBufferInput, context(), secret);
    assert.equal(stringResult.code, "invalid_body");
    assert.equal(bufferResult.code, "invalid_body");
  } finally {
    Buffer.from = originalFrom;
  }
  assert.equal(copyAttempts, 0);
});

test("rejects unsupported raw body representations and oversized Buffer payloads", () => {
  assert.equal(verifyWooCommerceWebhook(signedInput({ rawBody: new Uint8Array([1, 2, 3]) }), context(), secret).code, "invalid_body");
  assert.equal(verifyWooCommerceWebhook(signedInput({ rawBody: Buffer.alloc(1_048_577) }), context(), secret).code, "invalid_body");
});

test("rejects tenant/store origin substitution and unregistered topics", () => {
  assert.equal(verifyWooCommerceWebhook(signedInput(), context({ storeOrigin: "https://other.example.com" }), secret).code, "store_origin_mismatch");
  assert.equal(verifyWooCommerceWebhook(signedInput({ topic: "customer.created" }), context(), secret).code, "unsupported_topic");
  assert.equal(verifyWooCommerceWebhook(signedInput(), context({ allowedTopics: ["order.created"] }), secret).code, "topic_not_authorized");
});

test("allows local HTTP only for explicitly sandboxed stores", () => {
  const localContext = context({
    storeOrigin: "http://localhost:8080/",
    environment: "sandbox",
  });
  const result = verifyWooCommerceWebhook(signedInput({ source: "http://localhost:8080/" }), localContext, secret);
  assert.equal(result.ok, true);
  assert.equal(verifyWooCommerceWebhook(
    signedInput({ source: "http://localhost:8080/" }),
    { ...localContext, environment: "production" },
    secret,
  ).ok, false);
});

test("rejects credentials, paths, query strings and fragments in store origins", () => {
  for (const storeOrigin of [
    "https://user:pass@shop.example.com/",
    "https://shop.example.com/store",
    "https://shop.example.com/?tenant=attacker",
    "https://shop.example.com/#fragment",
  ]) {
    assert.equal(verifyWooCommerceWebhook(signedInput(), context({ storeOrigin }), secret).ok, false);
  }
});

test("rejects empty user-info delimiters and backslash-normalized origins", () => {
  for (const storeOrigin of [
    "https://@shop.example.com/",
    "https://:@shop.example.com/",
    "https://:password@shop.example.com/",
    "https:\\\\shop.example.com/",
    "https://shop.example.com\\\\",
  ]) {
    assert.equal(
      verifyWooCommerceWebhook(signedInput(), context({ storeOrigin }), secret).ok,
      false,
      storeOrigin,
    );
    assert.equal(
      verifyWooCommerceWebhook(signedInput({ source: storeOrigin }), context(), secret).ok,
      false,
      storeOrigin,
    );
  }
});

test("rejects missing/weak secrets, oversized bodies and malformed delivery IDs", () => {
  assert.equal(verifyWooCommerceWebhook(signedInput(), context(), "weak").code, "invalid_secret");
  assert.equal(verifyWooCommerceWebhook(signedInput(), context(), "").code, "invalid_secret");
  assert.equal(verifyWooCommerceWebhook(signedInput({ rawBody: "x".repeat(1_048_577) }), context(), secret).code, "invalid_body");
  assert.equal(verifyWooCommerceWebhook(signedInput({ deliveryId: "../other-tenant" }), context(), secret).code, "invalid_identity");
});

test("rejects accessor-backed and hostile header/context records without reading getters", () => {
  let getterCalls = 0;
  const headers = signedInput();
  Object.defineProperty(headers, "topic", {
    enumerable: true, configurable: true,
    get() { getterCalls += 1; return "order.updated"; },
  });
  assert.equal(verifyWooCommerceWebhook(headers, context(), secret).ok, false);
  assert.equal(getterCalls, 0);
  const hostile = new Proxy(context(), { ownKeys() { throw new Error("hostile"); } });
  assert.equal(verifyWooCommerceWebhook(signedInput(), hostile, secret).ok, false);
});

test("requires plain dense unique topic allowlists", () => {
  const sparse = [];
  sparse.length = 1;
  assert.equal(verifyWooCommerceWebhook(signedInput(), context({ allowedTopics: sparse }), secret).ok, false);
  assert.equal(verifyWooCommerceWebhook(signedInput(), context({ allowedTopics: ["order.updated", "order.updated"] }), secret).ok, false);
});

test("rejects oversized webhook secrets before HMAC computation", () => {
  const oversizedSecret = "s".repeat(4097);
  assert.equal(verifyWooCommerceWebhook(signedInput(), context(), oversizedSecret).code, "invalid_secret");
  assert.equal(verifyWooCommerceWebhook(signedInput(), context(), "s".repeat(4096)).code, "signature_mismatch");
});

test("dedupe keys remain bounded and scoped for maximum-length identifiers", () => {
  const longContext = context({ tenantId: "t".repeat(128), storeId: "s".repeat(128) });
  const longInput = signedInput({ deliveryId: "d".repeat(128) });
  const first = verifyWooCommerceWebhook(longInput, longContext, secret);
  assert.equal(first.ok, true);
  assert.equal(first.delivery.dedupeKey.length, 76);

  const otherTenant = verifyWooCommerceWebhook(
    longInput,
    context({ tenantId: "x".repeat(128), storeId: "s".repeat(128) }),
    secret,
  );
  assert.equal(otherTenant.ok, true);
  assert.notEqual(first.delivery.dedupeKey, otherTenant.delivery.dedupeKey);

  const otherStore = verifyWooCommerceWebhook(
    longInput,
    context({ tenantId: "t".repeat(128), storeId: "x".repeat(128) }),
    secret,
  );
  assert.equal(otherStore.ok, true);
  assert.notEqual(first.delivery.dedupeKey, otherStore.delivery.dedupeKey);
});

test("does not invoke Proxy get traps when snapshotting allowed topic array lengths", () => {
  let getCalls = 0;
  const allowedTopics = new Proxy(["order.created", "order.updated"], {
    get(target, property, receiver) {
      getCalls += 1;
      return Reflect.get(target, property, receiver);
    },
  });
  const result = verifyWooCommerceWebhook(
    signedInput(),
    context({ allowedTopics }),
    secret,
  );
  assert.equal(result.ok, true);
  assert.equal(getCalls, 0);
});

test("rejects revoked allowed-topic array proxies without leaking reflection errors", () => {
  const { proxy, revoke } = Proxy.revocable(["order.updated"], {});
  revoke();
  const result = verifyWooCommerceWebhook(
    signedInput(),
    context({ allowedTopics: proxy }),
    secret,
  );
  assert.equal(result.ok, false);
  assert.equal(result.code, "invalid_record_shape");
});


test("rejects C1, bidi and Unicode line separators in trusted and source origins", () => {
  const controls = [
    String.fromCharCode(0x0085),
    String.fromCharCode(0x009f),
    String.fromCharCode(0x061c),
    String.fromCharCode(0x200e),
    String.fromCharCode(0x202e),
    String.fromCharCode(0x2066),
    String.fromCharCode(0x2069),
    String.fromCharCode(0x2028),
    String.fromCharCode(0x2029),
  ];
  for (const control of controls) {
    const origin = "https://shop" + control + ".example.com/";
    assert.equal(
      verifyWooCommerceWebhook(signedInput({ source: origin }), context(), secret).code,
      "store_origin_mismatch",
    );
    assert.equal(
      verifyWooCommerceWebhook(signedInput(), context({ storeOrigin: origin }), secret).code,
      "store_origin_mismatch",
    );
  }
});
