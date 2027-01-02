import { assertPlainDataRecord } from "./plainDataContract.mjs";

/**
 * Same-origin JSON transport for the AMMB browser application.
 *
 * This is a transport boundary, not authentication or authorization. The server
 * must derive the member, role and tenant from its authenticated session and
 * must enforce CSRF, object-level permissions and tenant isolation itself.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, code = "API_ERROR", details = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const DEFAULT_REQUEST_TIMEOUT_MS = 15000;
const MAX_REQUEST_TIMEOUT_MS = 120000;
const MAX_JSON_BODY_CHARS = 1_000_000;
const MAX_JSON_RESPONSE_BYTES = 1_000_000;
const MAX_JSON_BODY_NODES = 20_000;
const MAX_JSON_BODY_DEPTH = 32;

function createRequestDeadline(callerSignal, timeoutMs) {
  const controller = new AbortController();
  let timedOut = false;
  let rejectTimeout;
  let rejectCallerAbort;
  const timeoutPromise = new Promise((_, reject) => { rejectTimeout = reject; });
  const callerAbortPromise = new Promise((_, reject) => { rejectCallerAbort = reject; });
  // A timeout/cancellation can happen before fetch resolves headers. Attach
  // handlers immediately so either rejection is always observed.
  timeoutPromise.catch(() => {});
  callerAbortPromise.catch(() => {});
  const abortFromCaller = () => {
    const reason = callerSignal?.reason ?? new DOMException("The operation was aborted.", "AbortError");
    controller.abort(reason);
    rejectCallerAbort(reason);
  };
  if (callerSignal?.aborted) abortFromCaller();
  else callerSignal?.addEventListener("abort", abortFromCaller, { once: true });
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
    rejectTimeout(new ApiError("The API request timed out. Please try again.", { code: "API_TIMEOUT" }));
  }, timeoutMs);
  return {
    signal: controller.signal,
    timeoutPromise,
    callerAbortPromise,
    didTimeout: () => timedOut,
    cleanup: () => { clearTimeout(timer); callerSignal?.removeEventListener("abort", abortFromCaller); },
  };
}
const ALLOWED_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);
const FORBIDDEN_HEADERS = new Set([
  "authorization",
  "accept",
  "content-type",
  "cookie",
  "host",
  "origin",
  "referer",
  "x-tenant-id",
  "x-user-id",
  "x-csrf-token",
  "idempotency-key",
]);

function validateApiPath(path, basePath) {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    throw new ApiError("API requests must use an absolute same-origin path.", { code: "INVALID_API_PATH" });
  }
  // Encoded separators can be decoded differently by browsers, proxies and
  // application routers. Reject them in the path (not the query string) so a
  // same-origin URL cannot be reinterpreted as a different route downstream.
  const rawPath = path.split(/[?#]/, 1)[0];
  // Reject separator/null encodings at any percent-encoding depth. Some
  // reverse-proxy and application stacks decode more than once; a single-
  // layer check can therefore be bypassed with triple-encoded delimiters.
  if (/%(?:25)*(?:2f|5c|00|2e)/i.test(rawPath)) {
    throw new ApiError("API paths must not contain encoded separators or null bytes.", { code: "INVALID_API_PATH" });
  }
  const base = basePath.endsWith("/") ? basePath.slice(0, -1) : basePath;
  let parsed;
  try {
    parsed = new URL(path, "https://ammb.invalid");
  } catch {
    throw new ApiError("Invalid API request path.", { code: "INVALID_API_PATH" });
  }
  // URL parsing normalizes dot segments (including percent-encoded variants).
  // Do not silently accept a caller path whose route changes during parsing.
  if (parsed.origin !== "https://ammb.invalid" || parsed.pathname !== rawPath ||
      !(parsed.pathname === base || parsed.pathname.startsWith(base + "/")) || parsed.pathname === base) {
    throw new ApiError("API requests must remain inside the configured API path.", { code: "INVALID_API_PATH" });
  }
  return path;
}

function cloneJsonBodyValue(value, ancestors, depth = 0, budget = { nodes: 0, chars: 0 }) {
  budget.nodes += 1;
  if (budget.nodes > MAX_JSON_BODY_NODES || depth > MAX_JSON_BODY_DEPTH) {
    throw new ApiError("Request body exceeds the supported complexity limit.", { code: "INVALID_JSON_BODY" });
  }
  if (typeof value === "string") {
    budget.chars += value.length;
    if (budget.chars > MAX_JSON_BODY_CHARS) throw new ApiError("Request body exceeds the supported size limit.", { code: "INVALID_JSON_BODY" });
    return value;
  }
  if (value === null || typeof value === "boolean") return value;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "object") throw new ApiError("Request body must contain only JSON data values.", { code: "INVALID_JSON_BODY" });
  if (ancestors.has(value)) throw new ApiError("Request body must not contain cycles.", { code: "INVALID_JSON_BODY" });
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      const keys = Reflect.ownKeys(value);
      if (Object.getPrototypeOf(value) !== Array.prototype || keys.length !== value.length + 1 || !keys.includes("length")) {
        throw new ApiError("Request body arrays must be dense plain arrays.", { code: "INVALID_JSON_BODY" });
      }
      const result = [];
      for (let index = 0; index < value.length; index += 1) {
        const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
        if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
          throw new ApiError("Request body arrays must contain only enumerable data elements.", { code: "INVALID_JSON_BODY" });
        }
        result.push(cloneJsonBodyValue(descriptor.value, ancestors, depth + 1, budget));
      }
      return result;
    }

    try {
      assertPlainDataRecord(value, "json_body");
    } catch {
      throw new ApiError("Request body objects must be plain data records without inherited or accessor-backed fields.", { code: "INVALID_JSON_BODY" });
    }
    const result = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string") throw new ApiError("Request body object keys must be strings.", { code: "INVALID_JSON_BODY" });
      budget.chars += key.length;
      if (budget.chars > MAX_JSON_BODY_CHARS) throw new ApiError("Request body exceeds the supported size limit.", { code: "INVALID_JSON_BODY" });
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw new ApiError("Request body objects must contain only enumerable data properties.", { code: "INVALID_JSON_BODY" });
      }
      result[key] = cloneJsonBodyValue(descriptor.value, ancestors, depth + 1, budget);
    }
    return result;
  } finally {
    ancestors.delete(value);
  }
}

function serializeJsonBody(value) {
  const serialized = JSON.stringify(cloneJsonBodyValue(value, new WeakSet()));
  // JSON escaping can expand the serialized representation beyond the raw
  // character budget (for example, repeated control characters).
  if (serialized !== undefined && serialized.length > MAX_JSON_BODY_CHARS) {
    throw new ApiError("Request body exceeds the supported serialized size limit.", { code: "INVALID_JSON_BODY" });
  }
  return serialized;
}

async function readJsonResponse(response) {
  const readerFactory = response.body?.getReader;
  if (typeof readerFactory === "function") {
    const reader = readerFactory.call(response.body);
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let text = "";
    let bytes = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!(value instanceof Uint8Array)) {
          throw new ApiError("The API returned an invalid response stream.", { status: response.status, code: "INVALID_API_RESPONSE" });
        }
        bytes += value.byteLength;
        if (bytes > MAX_JSON_RESPONSE_BYTES) {
          // Do not await cancellation: a non-cooperative stream must not delay
          // the bounded failure path.
          Promise.resolve(reader.cancel()).catch(() => {});
          throw new ApiError("The API response exceeds the supported size limit.", { status: response.status, code: "API_RESPONSE_TOO_LARGE" });
        }
        text += decoder.decode(value, { stream: true });
      }
      text += decoder.decode();
      return JSON.parse(text);
    } finally {
      try { reader.releaseLock(); } catch { /* a pending read may retain the lock */ }
    }
  }

  // Compatibility for lightweight Fetch adapters that expose json() but no
  // ReadableStream. Native browser Fetch responses use the bounded stream path.
  const payload = await response.json();
  let serialized;
  try { serialized = JSON.stringify(payload); }
  catch {
    throw new ApiError("The API returned invalid JSON data.", { status: response.status, code: "INVALID_API_RESPONSE" });
  }
  if (typeof serialized !== "string" || new TextEncoder().encode(serialized).byteLength > MAX_JSON_RESPONSE_BYTES) {
    throw new ApiError("The API response exceeds the supported size limit.", { status: response.status, code: "API_RESPONSE_TOO_LARGE" });
  }
  return payload;
}

function normalizeHeaders(input) {
  if (input == null) return {};
  try {
    assertPlainDataRecord(input, "headers");
  } catch {
    throw new ApiError("Request headers must be a plain data record without inherited or accessor-backed fields.", { code: "INVALID_HEADERS" });
  }
  // A null-prototype map prevents inherited object members from becoming
  // accidental header entries and keeps untrusted header names data-only.
  const result = Object.create(null);
  for (const name of Reflect.ownKeys(input)) {
    if (typeof name !== "string") throw new ApiError("Invalid request header.", { code: "INVALID_HEADERS" });
    const value = Object.getOwnPropertyDescriptor(input, name).value;
    const normalized = name.toLowerCase();
    if (FORBIDDEN_HEADERS.has(normalized)) {
      throw new ApiError(`The ${name} header is controlled by the API client.`, { code: "FORBIDDEN_HEADER" });
    }
    if (!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(name) || typeof value !== "string" || /[\r\n]/.test(value)) {
      throw new ApiError("Invalid request header.", { code: "INVALID_HEADERS" });
    }
    result[name] = value;
  }
  return result;
}

export function createApiClient(options = {}) {
  try {
    assertPlainDataRecord(options, "api_client_options");
  } catch {
    throw new ApiError("API client options must be a plain data record.", { code: "INVALID_API_OPTIONS" });
  }
  const {
    fetchImpl = globalThis.fetch,
    basePath = "/api",
    csrfToken = () => null,
    requestTimeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
  } = options;
  if (typeof fetchImpl !== "function") {
    throw new ApiError("A Fetch-compatible implementation is required.", { code: "FETCH_UNAVAILABLE" });
  }
  if (typeof basePath !== "string" || !basePath.startsWith("/") || basePath.startsWith("//") || basePath.includes("?") || basePath.includes("#")) {
    throw new ApiError("Invalid API base path.", { code: "INVALID_API_BASE" });
  }
  if (!Number.isSafeInteger(requestTimeoutMs) || requestTimeoutMs < 1 || requestTimeoutMs > MAX_REQUEST_TIMEOUT_MS) {
    throw new ApiError("Request timeout must be an integer between 1 and 120000 milliseconds.", { code: "INVALID_API_TIMEOUT" });
  }
  if (typeof csrfToken !== "function") {
    throw new ApiError("CSRF token provider must be a function.", { code: "INVALID_CSRF_PROVIDER" });
  }

  return Object.freeze({
    async request(path, options = {}) {
      try {
        assertPlainDataRecord(options, "request_options");
      } catch {
        throw new ApiError("Request options must be a plain data record.", { code: "INVALID_REQUEST_OPTIONS" });
      }
      const { method = "GET", body, headers, signal, idempotencyKey } = options;
      if (signal !== undefined && !(typeof AbortSignal !== "undefined" && signal instanceof AbortSignal)) {
        throw new ApiError("Request signal must be a native AbortSignal.", { code: "INVALID_ABORT_SIGNAL" });
      }
      const url = validateApiPath(path, basePath);
      if (typeof method !== "string") throw new ApiError("Unsupported API method.", { code: "INVALID_METHOD" });
      const verb = method.toUpperCase();
      if (!ALLOWED_METHODS.has(verb)) {
        throw new ApiError("Unsupported API method.", { code: "INVALID_METHOD" });
      }
      if (SAFE_METHODS.has(verb) && body !== undefined) {
        throw new ApiError("Safe API methods cannot include a request body.", { code: "BODY_NOT_ALLOWED" });
      }
      if (idempotencyKey !== undefined && (typeof idempotencyKey !== "string" || !/^[A-Za-z0-9._:-]{8,200}$/.test(idempotencyKey))) {
        throw new ApiError("Invalid idempotency key.", { code: "INVALID_IDEMPOTENCY_KEY" });
      }

      const requestHeaders = {
        Accept: "application/json",
        ...normalizeHeaders(headers),
      };
      let serializedBody;
      if (body !== undefined) {
        try {
          serializedBody = serializeJsonBody(body);
        } catch (error) {
          if (error instanceof ApiError) throw error;
          throw new ApiError("Request body must be valid JSON data.", { code: "INVALID_JSON_BODY" });
        }
        if (serializedBody === undefined) {
          throw new ApiError("Request body must be JSON serializable.", { code: "INVALID_JSON_BODY" });
        }
        requestHeaders["Content-Type"] = "application/json";
      }
      if (!SAFE_METHODS.has(verb)) {
        let token;
        try {
          token = csrfToken();
        } catch {
          throw new ApiError("A CSRF token is required for this operation.", { code: "CSRF_TOKEN_UNAVAILABLE" });
        }
        if (typeof token !== "string" || token.length === 0) {
          throw new ApiError("A CSRF token is required for this operation.", { code: "CSRF_TOKEN_UNAVAILABLE" });
        }
        requestHeaders["X-CSRF-Token"] = token;
      }
      if (idempotencyKey !== undefined) requestHeaders["Idempotency-Key"] = idempotencyKey;

      const deadline = createRequestDeadline(signal, requestTimeoutMs);
      try {
        // A signal may already be aborted before the deadline listener is
        // installed. Do not invoke fetch with an already-cancelled request.
        if (signal?.aborted) {
          throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
        }
        const operation = (async () => {
          let response;
          try {
            response = await fetchImpl(url, {
              method: verb, headers: requestHeaders, body: serializedBody,
              signal: deadline.signal, credentials: "same-origin", cache: "no-store",
              redirect: "error", referrerPolicy: "same-origin",
            });
          } catch (error) {
            if (deadline.didTimeout()) throw new ApiError("The API request timed out. Please try again.", { code: "API_TIMEOUT" });
            if (signal?.aborted) throw error;
            throw new ApiError("The API request could not be completed.", { code: "NETWORK_ERROR" });
          }
          if (response.status === 204) return null;
          const contentType = response.headers?.get?.("content-type") ?? "";
          let payload = null;
          if (contentType.toLowerCase().includes("application/json")) {
            try { payload = await readJsonResponse(response); }
            catch (error) {
              if (deadline.didTimeout()) throw new ApiError("The API response timed out while being read. Please try again.", { code: "API_TIMEOUT" });
              if (signal?.aborted) throw error;
              if (error instanceof ApiError) throw error;
              throw new ApiError("The API returned invalid JSON.", { status: response.status, code: "INVALID_API_RESPONSE" });
            }
          }
          if (!response.ok) {
            const message = typeof payload?.message === "string" ? payload.message : "The API request was rejected.";
            const code = typeof payload?.code === "string" ? payload.code : "API_ERROR";
            throw new ApiError(message, { status: response.status, code, details: payload?.details ?? null });
          }
          if (!contentType.toLowerCase().includes("application/json")) throw new ApiError("The API returned an unexpected content type.", { status: response.status, code: "INVALID_API_RESPONSE" });
          return payload;
        })();
        // Race the entire transport, including response.json() body consumption.
        // Some Fetch-compatible adapters do not promptly reject a stalled body
        // read on abort, so relying on AbortSignal alone does not bound the wait.
        return await Promise.race([operation, deadline.timeoutPromise, deadline.callerAbortPromise]);
      } finally { deadline.cleanup(); }
    },
  });
}
