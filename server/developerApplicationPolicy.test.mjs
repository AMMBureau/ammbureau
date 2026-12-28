import test from "node:test";
import assert from "node:assert/strict";
import { createDeveloperApplicationDraft } from "./developerApplicationPolicy.mjs";

const context = () => ({ tenantId: "tenant-1", ownerActorId: "actor-1" });
const validInput = (overrides = {}) => ({
  applicationId: "app-1",
  name: "AMMB partner portal",
  clientType: "public",
  environment: "sandbox",
  redirectUris: ["http://localhost:3000/callback"],
  scopes: ["chapters:read:public", "events:read:public"],
  grantTypes: ["authorization_code", "refresh_token"],
  requirePkce: true,
  ...overrides,
});

test("creates a sandbox public-client draft with PKCE and no client secret", () => {
  const result = createDeveloperApplicationDraft(validInput(), context());
  assert.equal(result.ok, true);
  assert.equal(result.application.status, "draft");
  assert.equal(result.application.pkceRequired, true);
  assert.equal(result.application.credentialProvisioning, "no_client_secret");
  assert.equal(result.application.credentialsIssued, false);
  assert.equal(result.application.productionAccessEnabled, false);
  assert.equal(result.application.tenantId, "tenant-1");
  assert.equal(Object.isFrozen(result.application), true);
  assert.equal(Object.isFrozen(result.application.scopes), true);
});

test("derives tenant and owner only from the trusted server context", () => {
  const input = validInput();
  input.tenantId = "attacker-tenant";
  assert.equal(createDeveloperApplicationDraft(input, context()).ok, false);
  const result = createDeveloperApplicationDraft(validInput(), context());
  assert.equal(result.application.tenantId, "tenant-1");
});

test("requires PKCE for authorization-code grants and forbids public client credentials", () => {
  assert.equal(createDeveloperApplicationDraft(validInput({ requirePkce: false }), context()).ok, false);
  assert.equal(createDeveloperApplicationDraft(validInput({
    grantTypes: ["client_credentials"], redirectUris: [], requirePkce: false,
  }), context()).ok, false);
});

test("permits confidential client credentials only without browser redirects", () => {
  const result = createDeveloperApplicationDraft(validInput({
    clientType: "confidential",
    grantTypes: ["client_credentials"],
    redirectUris: [],
    requirePkce: false,
  }), context());
  assert.equal(result.ok, true);
  assert.equal(result.application.credentialProvisioning, "mac_vault_required");
});

test("holds production applications for security review and never issues credentials", () => {
  const result = createDeveloperApplicationDraft(validInput({
    environment: "production",
    redirectUris: ["https://partner.example.com/oauth/callback"],
  }), context());
  assert.equal(result.ok, true);
  assert.equal(result.application.status, "pending_security_review");
  assert.equal(result.application.credentialsIssued, false);
  assert.equal(result.application.productionAccessEnabled, false);
});

test("rejects unknown, overprivileged and duplicate scopes or grant types", () => {
  assert.equal(createDeveloperApplicationDraft(validInput({ scopes: ["member:private:read"] }), context()).ok, false);
  assert.equal(createDeveloperApplicationDraft(validInput({ scopes: ["events:read:public", "events:read:public"] }), context()).ok, false);
  assert.equal(createDeveloperApplicationDraft(validInput({ grantTypes: ["authorization_code", "authorization_code"] }), context()).ok, false);
});

test("rejects unsafe redirects including wildcard, credentials, query and fragment", () => {
  for (const uri of [
    "https://*.example.com/callback",
    "https://user:pass@example.com/callback",
    "https://example.com/callback?next=https://evil.example",
    "https://example.com/callback#fragment",
    "http://partner.example.com/callback",
  ]) {
    assert.equal(createDeveloperApplicationDraft(validInput({
      redirectUris: [uri], environment: "production",
    }), context()).ok, false);
  }
  assert.equal(createDeveloperApplicationDraft(validInput({
    redirectUris: ["http://evil.example/callback"],
  }), context()).ok, false);
});

test("rejects redirect URIs with empty user-info authority delimiters", () => {
  for (const uri of [
    "https://@partner.example/callback",
    "https://:@partner.example/callback",
    "https://:password@partner.example/callback",
    "http://@localhost:3000/callback",
  ]) {
    const result = createDeveloperApplicationDraft(validInput({
      environment: uri.startsWith("http:") ? "sandbox" : "production",
      redirectUris: [uri],
    }), context());
    assert.equal(result.ok, false, uri);
    assert.equal(result.code, "invalid_redirect_uri", uri);
  }
});

test("rejects malformed, inherited, accessor-backed and hostile Proxy records", () => {
  assert.equal(createDeveloperApplicationDraft(null, context()).ok, false);
  const inherited = Object.assign(Object.create({ elevated: true }), validInput());
  assert.equal(createDeveloperApplicationDraft(inherited, context()).ok, false);
  let getterCalls = 0;
  const accessor = validInput();
  Object.defineProperty(accessor, "name", {
    enumerable: true, get() { getterCalls += 1; return "attacker"; },
  });
  assert.equal(createDeveloperApplicationDraft(accessor, context()).ok, false);
  assert.equal(getterCalls, 0);
  const proxy = new Proxy(validInput(), { ownKeys() { throw new Error("hostile"); } });
  assert.equal(createDeveloperApplicationDraft(proxy, context()).ok, false);
  let arrayGetterCalls = 0;
  const redirectArray = ["https://partner.example/callback"];
  Object.defineProperty(redirectArray, "0", {
    enumerable: true, configurable: true,
    get() { arrayGetterCalls += 1; return "https://partner.example/callback"; },
  });
  assert.equal(createDeveloperApplicationDraft(validInput({
    environment: "production", redirectUris: redirectArray,
  }), context()).ok, false);
  assert.equal(arrayGetterCalls, 0);
});

test("rejects sparse redirect and scope arrays", () => {
  const sparse = [];
  sparse.length = 1;
  assert.equal(createDeveloperApplicationDraft(validInput({ redirectUris: sparse }), context()).ok, false);
  assert.equal(createDeveloperApplicationDraft(validInput({ scopes: sparse }), context()).ok, false);
});

test("rejects redirect URIs with backslash ambiguity or percent-encoded control bytes", () => {
  for (const uri of [
    "https:\\evil.example/callback",
    "https://partner.example/callback%0d%0aLocation:%20https://evil.example",
    "https://partner.example/callback%00",
    "https://partner.example/callback%7F",
    "https://partner.example/callback%85",
    "https://partner.example/callback%9F",
    "https://partner.example/callback%C2%85",
    "https://partner.example/callback%D8%9C",
    "https://partner.example/callback%E2%80%AE",
    "https://partner.example/callback%E2%80%A8",
    "https://partner.example/callback%E2%80%A9",
    "https://partner.example/callback%E2%81%A6",
  ]) {
    assert.equal(createDeveloperApplicationDraft(validInput({
      environment: "production", redirectUris: [uri],
    }), context()).ok, false, uri);
  }
});

test("rejects percent-encoded backslashes in redirect URIs", () => {
  for (const uri of [
    "https://partner.example/callback%5c@evil.example",
    "https://partner.example/callback%5C..%5Cadmin",
  ]) {
    assert.equal(createDeveloperApplicationDraft(validInput({
      environment: "production", redirectUris: [uri],
    }), context()).code, "invalid_redirect_uri");
  }
});

test("rejects empty redirect arrays with unexpected own properties or prototypes", () => {
  const withExtra = [];
  withExtra.extra = "unexpected";
  assert.equal(createDeveloperApplicationDraft(validInput({
    clientType: "confidential",
    grantTypes: ["client_credentials"],
    redirectUris: withExtra,
    requirePkce: false,
  }), context()).code, "invalid_permissions_or_redirects");

  const customPrototype = [];
  Object.setPrototypeOf(customPrototype, { inherited: true });
  assert.equal(createDeveloperApplicationDraft(validInput({
    clientType: "confidential",
    grantTypes: ["client_credentials"],
    redirectUris: customPrototype,
    requirePkce: false,
  }), context()).code, "invalid_permissions_or_redirects");
});

test("does not invoke Proxy get traps when snapshotting array lengths", () => {
  let getCalls = 0;
  const redirectUris = new Proxy(["https://partner.example/callback"], {
    get(target, property, receiver) {
      getCalls += 1;
      return Reflect.get(target, property, receiver);
    },
  });
  const result = createDeveloperApplicationDraft(validInput({
    environment: "production",
    redirectUris,
  }), context());
  assert.equal(result.ok, true);
  assert.equal(getCalls, 0);
  assert.deepEqual(result.application.redirectUris, ["https://partner.example/callback"]);
});

test("rejects revoked redirect-array proxies without leaking reflection errors", () => {
  const { proxy, revoke } = Proxy.revocable(["https://partner.example/callback"], {});
  revoke();
  const result = createDeveloperApplicationDraft(validInput({
    environment: "production",
    redirectUris: proxy,
  }), context());
  assert.equal(result.ok, false);
  assert.equal(result.code, "invalid_record_shape");
});


test("normalizes revoked application and trusted-context proxies", () => {
  const revokedApplication = Proxy.revocable(validInput(), {});
  revokedApplication.revoke();
  assert.deepEqual(
    createDeveloperApplicationDraft(revokedApplication.proxy, context()),
    { ok: false, code: "invalid_record_shape" },
  );

  const revokedContext = Proxy.revocable(context(), {});
  revokedContext.revoke();
  assert.deepEqual(
    createDeveloperApplicationDraft(validInput(), revokedContext.proxy),
    { ok: false, code: "invalid_record_shape" },
  );
});

test("normalizes hostile prototype and descriptor traps on registration records", () => {
  const hostilePrototype = new Proxy(validInput(), {
    getPrototypeOf() { throw new Error("prototype trap"); },
  });
  assert.deepEqual(
    createDeveloperApplicationDraft(hostilePrototype, context()),
    { ok: false, code: "invalid_record_shape" },
  );

  const hostileDescriptor = new Proxy(validInput(), {
    getOwnPropertyDescriptor() { throw new Error("descriptor trap"); },
  });
  assert.deepEqual(
    createDeveloperApplicationDraft(hostileDescriptor, context()),
    { ok: false, code: "invalid_record_shape" },
  );
});

test("normalizes hostile and revoked array reflection for every permission list", () => {
  const hostileOwnKeys = new Proxy(["chapters:read:public"], {
    ownKeys() { throw new Error("array ownKeys trap"); },
  });
  assert.deepEqual(
    createDeveloperApplicationDraft(validInput({ scopes: hostileOwnKeys }), context()),
    { ok: false, code: "invalid_record_shape" },
  );

  const hostilePrototype = new Proxy(["https://partner.example/callback"], {
    getPrototypeOf() { throw new Error("array prototype trap"); },
  });
  assert.deepEqual(
    createDeveloperApplicationDraft(validInput({ redirectUris: hostilePrototype }), context()),
    { ok: false, code: "invalid_record_shape" },
  );

  const revoked = Proxy.revocable(["authorization_code", "refresh_token"], {});
  revoked.revoke();
  assert.deepEqual(
    createDeveloperApplicationDraft(validInput({ grantTypes: revoked.proxy }), context()),
    { ok: false, code: "invalid_record_shape" },
  );
});


test("rejects C1 controls, bidi format controls and Unicode line separators in application names", () => {
  const values = [
    "Partner" + String.fromCharCode(0x0085) + " portal",
    "Partner" + String.fromCharCode(0x009f) + " portal",
    "Partner" + String.fromCharCode(0x200e) + " portal",
    "Partner" + String.fromCharCode(0x202e) + " portal",
    "Partner" + String.fromCharCode(0x2066) + " portal",
    "Partner" + String.fromCharCode(0x2069) + " portal",
    "Partner" + String.fromCharCode(0x2028) + " portal",
    "Partner" + String.fromCharCode(0x2029) + " portal",
  ];
  for (const name of values) {
    const result = createDeveloperApplicationDraft(validInput({
      name,
      environment: "production",
      redirectUris: ["https://partner.example/callback"],
    }), context());
    assert.equal(result.ok, false, JSON.stringify(name));
    assert.equal(result.code, "invalid_application_details");
  }
});


test("preserves legitimate zero-width joiners in international application names", () => {
  const name = "AMMB " + String.fromCharCode(0x200d) + " partner";
  const result = createDeveloperApplicationDraft(validInput({
    name,
    environment: "production",
    redirectUris: ["https://partner.example/callback"],
  }), context());
  assert.equal(result.ok, true);
  assert.equal(result.application.name, name);
});


test("rejects C1, bidi and Unicode line separators in redirect URIs", () => {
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
    const uri = "https://partner.example/callback" + control + "path";
    const result = createDeveloperApplicationDraft(validInput({
      environment: "production",
      redirectUris: [uri],
    }), context());
    assert.equal(result.ok, false, JSON.stringify(uri));
    assert.equal(result.code, "invalid_redirect_uri");
  }
});

test("rejects encoded path separators, dot segments and double-decoding markers in redirect URIs", () => {
  for (const uri of [
    "https://partner.example/callback%2fadmin",
    "https://partner.example/callback%2Fadmin",
    "https://partner.example/callback%5cadmin",
    "https://partner.example/%2e%2e/admin",
    "https://partner.example/%2E%2E/admin",
    "https://partner.example/callback%252fadmin",
    "https://partner.example/callback%252e%252e/admin",
  ]) {
    const result = createDeveloperApplicationDraft(validInput({
      environment: "production",
      redirectUris: [uri],
    }), context());
    assert.equal(result.ok, false, uri);
    assert.equal(result.code, "invalid_redirect_uri");
  }
});


test("normalizes hostile thrown Proxy values from application and context reflection traps without inspecting them", () => {
  let prototypeReads = 0;
  let propertyReads = 0;
  const hostileThrown = new Proxy(new TypeError("attacker-controlled"), {
    getPrototypeOf() {
      prototypeReads += 1;
      throw new Error("hostile thrown-object prototype trap");
    },
    get() {
      propertyReads += 1;
      throw new Error("hostile thrown-object property trap");
    },
  });

  for (const trap of ["getPrototypeOf", "ownKeys", "getOwnPropertyDescriptor"]) {
    const application = new Proxy(validInput(), {
      [trap]() { throw hostileThrown; },
    });
    assert.deepEqual(
      createDeveloperApplicationDraft(application, context()),
      { ok: false, code: "invalid_record_shape" },
      `application ${trap} failure should normalize safely`,
    );

    const trustedContext = new Proxy(context(), {
      [trap]() { throw hostileThrown; },
    });
    assert.deepEqual(
      createDeveloperApplicationDraft(validInput(), trustedContext),
      { ok: false, code: "invalid_record_shape" },
      `context ${trap} failure should normalize safely`,
    );
  }

  assert.equal(prototypeReads, 0);
  assert.equal(propertyReads, 0);
});
