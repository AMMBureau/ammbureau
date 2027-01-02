import test from "node:test";
import assert from "node:assert/strict";
import { ApiError, createApiClient } from "./apiClient.mjs";

function streamingJsonResponse(payload, { status = 200, contentType = "application/json", chunkSize = 1024 } = {}) {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  const chunks = [];
  for (let offset = 0; offset < bytes.length; offset += chunkSize) chunks.push(bytes.slice(offset, offset + chunkSize));
  return {
    status,
    ok: status >= 200 && status < 300,
    headers: { get: (name) => name.toLowerCase() === "content-type" ? contentType : null },
    body: new ReadableStream({
      start(controller) { for (const chunk of chunks) controller.enqueue(chunk); controller.close(); },
    }),
  };
}

function jsonResponse(payload, { status = 200, contentType = "application/json" } = {}) {
  return {
    status,
    ok: status >= 200 && status < 300,
    headers: { get: (name) => name.toLowerCase() === "content-type" ? contentType : null },
    json: async () => payload,
  };
}

test("sends same-origin JSON with session credentials and server-derived identity", async () => {
  let captured;
  const client = createApiClient({
    csrfToken: () => "csrf-session-token",
    fetchImpl: async (url, options) => {
      captured = { url, options };
      return jsonResponse({ member: { id: "member-1" } });
    },
  });
  const result = await client.request("/api/member/profile", {
    method: "PATCH",
    body: { displayName: "A member" },
    idempotencyKey: "profile-update-0001",
  });
  assert.deepEqual(result, { member: { id: "member-1" } });
  assert.equal(captured.url, "/api/member/profile");
  assert.equal(captured.options.credentials, "same-origin");
  assert.equal(captured.options.cache, "no-store");
  assert.equal(captured.options.redirect, "error");
  assert.equal(captured.options.headers["Content-Type"], "application/json");
  assert.equal(captured.options.headers["X-CSRF-Token"], "csrf-session-token");
  assert.equal(captured.options.headers["Idempotency-Key"], "profile-update-0001");
  assert.equal(captured.options.headers["X-Tenant-Id"], undefined);
  assert.equal(captured.options.headers.Authorization, undefined);
  assert.equal(captured.options.body, JSON.stringify({ displayName: "A member" }));
});

test("rejects absolute, protocol-relative, traversal-outside and non-API paths", async () => {
  const client = createApiClient({ fetchImpl: async () => jsonResponse({}) });
  for (const path of ["https://evil.example/api/x", "//evil.example/api/x", "/other/resource", "/api/../private", "/api\\private"]) {
    await assert.rejects(client.request(path), (error) => error instanceof ApiError && error.code === "INVALID_API_PATH");
  }
});

test("rejects encoded path separators and null bytes before network access", async () => {
  let calls = 0;
  const client = createApiClient({ fetchImpl: async () => { calls += 1; return jsonResponse({}); } });
  for (const path of [
    "/api/member%2Fadmin",
    "/api/member%5cadmin",
    "/api/member%00admin",
    "/api/member%252Fadmin",
    "/api/member%255cadmin",
    "/api/member%25252Fadmin",
    "/api/member%25255cadmin",
    "/api/member%2525252Fadmin",
    "/api/member/%2e%2e/admin",
    "/api/member/%252e%252e/admin",
    "/api/member/profile?next=%2Fsafe%2Fpath",
  ]) {
    if (path.includes("?")) {
      await client.request(path);
    } else {
      await assert.rejects(client.request(path), (error) => error instanceof ApiError && error.code === "INVALID_API_PATH");
    }
  }
  assert.equal(calls, 1, "encoded path attacks are rejected; query values remain available");
});

test("rejects caller-supplied identity, session and security headers", async () => {
  const client = createApiClient({ fetchImpl: async () => jsonResponse({}) });
  for (const name of ["Authorization", "Cookie", "X-Tenant-Id", "X-User-Id", "X-CSRF-Token", "Idempotency-Key", "Content-Type", "Accept"]) {
    await assert.rejects(
      client.request("/api/member/profile", { headers: { [name]: "untrusted" } }),
      (error) => error instanceof ApiError && error.code === "FORBIDDEN_HEADER",
    );
  }
});

test("preserves unusual but syntactically valid header names as own data properties", async () => {
  let captured;
  const client = createApiClient({
    fetchImpl: async (_url, options) => {
      captured = options.headers;
      return jsonResponse({});
    },
  });
  await client.request("/api/member/profile", { headers: { ["__proto__"]: "literal-header-value" } });
  assert.equal(Object.hasOwn(captured, "__proto__"), true);
  assert.equal(captured["__proto__"], "literal-header-value");
});

test("rejects bodies on GET and malformed idempotency keys before network access", async () => {
  let calls = 0;
  const client = createApiClient({ fetchImpl: async () => { calls += 1; return jsonResponse({}); } });
  await assert.rejects(client.request("/api/member/profile", { body: {} }), { code: "BODY_NOT_ALLOWED" });
  await assert.rejects(client.request("/api/member/profile", { method: "POST", idempotencyKey: "short" }), { code: "INVALID_IDEMPOTENCY_KEY" });
  assert.equal(calls, 0);
});

test("returns null for no-content success and maps structured API errors", async () => {
  const noContent = createApiClient({ csrfToken: () => "csrf-token-for-delete", fetchImpl: async () => jsonResponse(null, { status: 204 }) });
  assert.equal(await noContent.request("/api/member/profile", { method: "DELETE" }), null);

  const failing = createApiClient({ fetchImpl: async () => jsonResponse({ message: "Permission denied", code: "FORBIDDEN" }, { status: 403 }) });
  await assert.rejects(failing.request("/api/member/profile"), (error) => error instanceof ApiError && error.status === 403 && error.code === "FORBIDDEN");
});

test("requires JSON responses and rejects malformed JSON", async () => {
  const html = createApiClient({ fetchImpl: async () => jsonResponse({}, { contentType: "text/html" }) });
  await assert.rejects(html.request("/api/member/profile"), { code: "INVALID_API_RESPONSE" });

  const malformed = createApiClient({ fetchImpl: async () => ({ status: 200, ok: true, headers: { get: () => "application/json" }, json: async () => { throw new Error("bad json"); } }) });
  await assert.rejects(malformed.request("/api/member/profile"), { code: "INVALID_API_RESPONSE" });
});

test("does not expose underlying network error details", async () => {
  const client = createApiClient({ fetchImpl: async () => { throw new Error("sensitive transport detail"); } });
  await assert.rejects(client.request("/api/member/profile"), (error) => error instanceof ApiError && error.code === "NETWORK_ERROR" && !error.message.includes("sensitive"));
});

test("fails closed when an unsafe request has no CSRF token", async () => {
  let calls = 0;
  const client = createApiClient({ fetchImpl: async () => { calls += 1; return jsonResponse({}); } });
  await assert.rejects(client.request("/api/member/profile", { method: "POST", body: {} }), { code: "CSRF_TOKEN_UNAVAILABLE" });
  assert.equal(calls, 0);
});


test("rejects accessor-backed and inherited API client options without executing getters", () => {
  let calls = 0;
  const options = {};
  Object.defineProperty(options, "fetchImpl", { enumerable: true, get() { calls += 1; return async () => jsonResponse({}); } });
  assert.throws(() => createApiClient(options), (error) => error instanceof ApiError && error.code === "INVALID_API_OPTIONS");
  assert.equal(calls, 0);

  const inherited = Object.create({ fetchImpl: async () => jsonResponse({}) });
  assert.throws(() => createApiClient(inherited), (error) => error instanceof ApiError && error.code === "INVALID_API_OPTIONS");
});

test("rejects accessor-backed request options and headers without executing getters", async () => {
  let calls = 0;
  const client = createApiClient({ fetchImpl: async () => { calls += 1; return jsonResponse({}); } });
  const options = {};
  Object.defineProperty(options, "method", { enumerable: true, get() { calls += 100; return "POST"; } });
  await assert.rejects(client.request("/api/member/profile", options), (error) => error instanceof ApiError && error.code === "INVALID_REQUEST_OPTIONS");

  const headers = {};
  Object.defineProperty(headers, "X-Trace-Id", { enumerable: true, get() { calls += 1000; return "trace"; } });
  await assert.rejects(client.request("/api/member/profile", { headers }), (error) => error instanceof ApiError && error.code === "INVALID_HEADERS");
  assert.equal(calls, 0);
});

test("rejects inherited request options and non-string methods before network access", async () => {
  let calls = 0;
  const client = createApiClient({ fetchImpl: async () => { calls += 1; return jsonResponse({}); } });
  const inherited = Object.create({ method: "POST" });
  await assert.rejects(client.request("/api/member/profile", inherited), (error) => error instanceof ApiError && error.code === "INVALID_REQUEST_OPTIONS");
  await assert.rejects(client.request("/api/member/profile", { method: { toString() { calls += 100; return "GET"; } } }), (error) => error instanceof ApiError && error.code === "INVALID_METHOD");
  assert.equal(calls, 0);
});


test("rejects accessor-backed JSON bodies without executing getters", async () => {
  let getterCalls = 0;
  let networkCalls = 0;
  const client = createApiClient({ fetchImpl: async () => { networkCalls += 1; return jsonResponse({}); } });
  const body = {};
  Object.defineProperty(body, "displayName", { enumerable: true, get() { getterCalls += 1; return "unsafe"; } });
  await assert.rejects(client.request("/api/member/profile", { method: "PATCH", body }), (error) => error instanceof ApiError && error.code === "INVALID_JSON_BODY");

  const nested = { profile: {} };
  Object.defineProperty(nested.profile, "bio", { enumerable: true, get() { getterCalls += 1; return "unsafe"; } });
  await assert.rejects(client.request("/api/member/profile", { method: "PATCH", body: nested }), (error) => error instanceof ApiError && error.code === "INVALID_JSON_BODY");
  assert.equal(getterCalls, 0);
  assert.equal(networkCalls, 0);
});

test("rejects inherited, sparse, accessor-backed, cyclic and non-plain JSON body values", async () => {
  let networkCalls = 0;
  const client = createApiClient({ fetchImpl: async () => { networkCalls += 1; return jsonResponse({}); } });
  const inherited = Object.create({ displayName: "inherited" });
  const sparse = [];
  sparse.length = 1;
  const accessorArray = [];
  Object.defineProperty(accessorArray, "0", { enumerable: true, get() { throw new Error("getter must not run"); } });
  accessorArray.length = 1;
  const cyclic = {};
  cyclic.self = cyclic;
  for (const body of [inherited, sparse, accessorArray, cyclic, new Date(), new Number(4), { amount: Infinity }, { nested: undefined }]) {
    await assert.rejects(client.request("/api/member/profile", { method: "PATCH", body }), (error) => error instanceof ApiError && error.code === "INVALID_JSON_BODY");
  }
  assert.equal(networkCalls, 0);
});

test("serializes ordinary nested JSON data and rejects CRLF header injection", async () => {
  let captured;
  const client = createApiClient({ csrfToken: () => "csrf-token-for-json-body", fetchImpl: async (_url, options) => { captured = options; return jsonResponse({}); } });
  const body = { profile: { displayName: "AMMB", fields: ["country", "language"] }, active: true };
  await client.request("/api/member/profile", { method: "PATCH", body });
  assert.equal(captured.body, JSON.stringify(body));

  await assert.rejects(client.request("/api/member/profile", { headers: { "X-Trace-Id": "safe\r\nX-Admin: true" } }), (error) => error instanceof ApiError && error.code === "INVALID_HEADERS");
});


test("rejects multiply encoded delimiters and URL-normalized dot segments before fetch", async () => {
  let calls = 0;
  const client = createApiClient({ fetchImpl: async () => { calls += 1; return jsonResponse({}); } });
  for (const path of [
    "/api/member%25252Fadmin",
    "/api/member%2525252fadmin",
    "/api/member%25255cadmin",
    "/api/member/%2e%2e/admin",
    "/api/member/%2E%2E/admin",
    "/api/member/%252e%252e/admin",
  ]) {
    await assert.rejects(client.request(path), (error) => error instanceof ApiError && error.code === "INVALID_API_PATH");
  }
  assert.equal(calls, 0);
});

test("times out stalled API requests with a stable API_TIMEOUT error", async () => {
  const client = createApiClient({ requestTimeoutMs: 10, fetchImpl: (_url, options) => new Promise((_resolve, reject) => {
    options.signal.addEventListener("abort", () => { const error = new Error("aborted"); error.name = "AbortError"; reject(error); }, { once: true });
  }) });
  await assert.rejects(client.request("/api/member/profile"), error => error instanceof ApiError && error.code === "API_TIMEOUT");
});

test("times out a stalled response body even when the body reader ignores abort", async () => {
  let responseSignal;
  const client = createApiClient({
    requestTimeoutMs: 10,
    fetchImpl: async (_url, options) => {
      responseSignal = options.signal;
      return {
        status: 200,
        ok: true,
        headers: { get: () => "application/json" },
        json: () => new Promise(() => {}),
      };
    },
  });
  await assert.rejects(
    client.request("/api/member/profile"),
    error => error instanceof ApiError && error.code === "API_TIMEOUT",
  );
  assert.equal(responseSignal.aborted, true);
});

test("preserves caller cancellation instead of reporting it as a timeout", async () => {
  const controller = new AbortController();
  const client = createApiClient({ requestTimeoutMs: 1000, fetchImpl: (_url, options) => new Promise((_resolve, reject) => {
    options.signal.addEventListener("abort", () => { const error = new Error("caller cancelled"); error.name = "AbortError"; reject(error); }, { once: true });
  }) });
  const pending = client.request("/api/member/profile", { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, error => error?.name === "AbortError" && error.code !== "API_TIMEOUT");
});

test("preserves immediate caller cancellation during a stalled response-body read", async () => {
  const controller = new AbortController();
  const client = createApiClient({
    requestTimeoutMs: 1000,
    fetchImpl: async () => ({
      status: 200,
      ok: true,
      headers: { get: () => "application/json" },
      json: () => new Promise(() => {}),
    }),
  });
  const pending = client.request("/api/member/profile", { signal: controller.signal });
  await Promise.resolve();
  controller.abort();
  await assert.rejects(pending, error => error?.name === "AbortError" && error.code !== "API_TIMEOUT");
});

test("rejects invalid API request timeout configuration", () => {
  for (const requestTimeoutMs of [0, -1, 1.5, 120001, "15000"]) {
    assert.throws(() => createApiClient({ requestTimeoutMs }), error => error instanceof ApiError && error.code === "INVALID_API_TIMEOUT");
  }
});

test("rejects oversized, deeply nested and excessively complex JSON before network access", async () => {
  let networkCalls = 0;
  const client = createApiClient({
    csrfToken: () => "csrf-token-for-bounded-json",
    fetchImpl: async () => { networkCalls += 1; return jsonResponse({}); },
  });

  await assert.rejects(
    client.request("/api/member/profile", { method: "PATCH", body: { bio: "x".repeat(1_000_001) } }),
    error => error instanceof ApiError && error.code === "INVALID_JSON_BODY",
  );

  let deeplyNested = {};
  let cursor = deeplyNested;
  for (let index = 0; index < 40; index += 1) {
    cursor.child = {};
    cursor = cursor.child;
  }
  await assert.rejects(
    client.request("/api/member/profile", { method: "PATCH", body: deeplyNested }),
    error => error instanceof ApiError && error.code === "INVALID_JSON_BODY",
  );

  const manyNodes = { values: Array.from({ length: 20_001 }, () => 1) };
  await assert.rejects(
    client.request("/api/member/profile", { method: "PATCH", body: manyNodes }),
    error => error instanceof ApiError && error.code === "INVALID_JSON_BODY",
  );
  assert.equal(networkCalls, 0);
});

test("rejects non-native abort signals before network access", async () => {
  let networkCalls = 0;
  const client = createApiClient({ fetchImpl: async () => { networkCalls += 1; return jsonResponse({}); } });
  for (const signal of [{ aborted: false }, { aborted: false, addEventListener() {}, removeEventListener() {} }, null]) {
    await assert.rejects(
      client.request("/api/member/profile", { signal }),
      error => error instanceof ApiError && error.code === "INVALID_ABORT_SIGNAL",
    );
  }
  assert.equal(networkCalls, 0);
});


test("does not start a network request when the caller signal is already aborted", async () => {
  const controller = new AbortController();
  controller.abort();
  let networkCalls = 0;
  const client = createApiClient({
    fetchImpl: async () => { networkCalls += 1; return jsonResponse({}); },
  });

  await assert.rejects(
    client.request("/api/member/profile", { signal: controller.signal }),
    error => error?.name === "AbortError" && error.code !== "API_TIMEOUT",
  );
  assert.equal(networkCalls, 0);
});


test("reads native JSON response streams incrementally and decodes split UTF-8 safely", async () => {
  const payload = { member: { displayName: "AMMB — مرحباً" } };
  const client = createApiClient({ fetchImpl: async () => streamingJsonResponse(payload, { chunkSize: 3 }) });
  assert.deepEqual(await client.request("/api/member/profile"), payload);
});

test("rejects oversized streamed JSON responses before buffering the complete body", async () => {
  let cancelled = false;
  const bytes = new TextEncoder().encode(JSON.stringify({ data: "x".repeat(1_000_010) }));
  const client = createApiClient({
    fetchImpl: async () => ({
      status: 200,
      ok: true,
      headers: { get: () => "application/json" },
      body: new ReadableStream({
        pull(controller) {
          if (!this.sentFirst) {
            this.sentFirst = true;
            controller.enqueue(bytes.slice(0, 900_000));
          } else if (!this.sentSecond) {
            this.sentSecond = true;
            controller.enqueue(bytes.slice(900_000));
          } else {
            controller.close();
          }
        },
        cancel() { cancelled = true; },
      }, { highWaterMark: 0 }),
    }),
  });
  await assert.rejects(
    client.request("/api/member/profile"),
    error => error instanceof ApiError && error.code === "API_RESPONSE_TOO_LARGE" && error.status === 200,
  );
  assert.equal(cancelled, true);
});

test("rejects malformed UTF-8 in a streamed JSON response", async () => {
  const client = createApiClient({
    fetchImpl: async () => ({
      status: 200,
      ok: true,
      headers: { get: () => "application/json" },
      body: new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array([0xc3, 0x28])); controller.close(); } }),
    }),
  });
  await assert.rejects(client.request("/api/member/profile"), error => error instanceof ApiError && error.code === "INVALID_API_RESPONSE");
});

test("bounds compatibility-adapter JSON payloads after parsing", async () => {
  const client = createApiClient({
    fetchImpl: async () => ({
      status: 200,
      ok: true,
      headers: { get: () => "application/json" },
      json: async () => ({ data: "x".repeat(1_000_010) }),
    }),
  });
  await assert.rejects(client.request("/api/member/profile"), error => error instanceof ApiError && error.code === "API_RESPONSE_TOO_LARGE");
});
