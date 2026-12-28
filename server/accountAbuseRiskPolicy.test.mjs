import test from "node:test";
import assert from "node:assert/strict";
import { accountAbuseRiskSignalCodes, evaluateAccountAbuseRisk } from "./accountAbuseRiskPolicy.mjs";
const signal = (code, evidenceRef = "evidence-0001") => ({ code, corroborated: true, evidenceRef });
test("empty evidence remains routine with no automated action", () => {
 const r = evaluateAccountAbuseRisk();
 assert.equal(r.score, 0); assert.equal(r.level, "routine"); assert.equal(r.action, "no_automated_action");
 assert.equal(r.automatedEnforcement, false); assert.deepEqual(r.evidence, []); assert.equal(Object.isFrozen(r), true);
});
test("only documented non-protected-trait signal codes are accepted", () => {
 assert.deepEqual(accountAbuseRiskSignalCodes, ["credential_stuffing_pattern","repeated_signup_fingerprint","identity_check_inconsistency","known_automation_signature","high_velocity_account_actions","duplicate_profile_content","repeated_contact_verification_failure","disposable_email_domain"]);
 assert.throws(() => evaluateAccountAbuseRisk({ signals: [signal("religion_or_ethnicity")] }), /Unknown account-integrity signal code/);
});
test("requires corroborated evidence and opaque evidence references", () => {
 assert.throws(() => evaluateAccountAbuseRisk({ signals: [{ ...signal("credential_stuffing_pattern"), corroborated: false }] }), /Only corroborated server-side signals/);
 for (const ref of ["short", "has spaces", "x".repeat(129), 42]) assert.throws(() => evaluateAccountAbuseRisk({ signals: [signal("credential_stuffing_pattern", ref)] }), /opaque evidence reference/);
});
test("deduplicates signal families to prevent score inflation", () => {
 const r = evaluateAccountAbuseRisk({ signals: [signal("credential_stuffing_pattern","evidence-0001"),signal("credential_stuffing_pattern","evidence-0002")] });
 assert.equal(r.score, 35); assert.equal(r.level, "human_review"); assert.equal(r.evidence.length, 1); assert.equal(r.evidence[0].evidenceRef, "evidence-0001");
});
test("applies review thresholds and caps score at 100", () => {
 assert.equal(evaluateAccountAbuseRisk({signals:[signal("disposable_email_domain")]}).level, "routine");
 assert.equal(evaluateAccountAbuseRisk({signals:[signal("high_velocity_account_actions")]}).level, "human_review");
 assert.equal(evaluateAccountAbuseRisk({signals:[signal("credential_stuffing_pattern"),signal("repeated_signup_fingerprint","evidence-0002")]}).level, "expedited_human_review");
 const all = accountAbuseRiskSignalCodes.map((code, i) => signal(code, "evidence-" + String(i).padStart(4,"0")));
 const r = evaluateAccountAbuseRisk({signals:all}); assert.equal(r.score,100); assert.equal(r.automatedEnforcement,false);
});
test("rejects malformed, inherited and accessor-backed records without executing getters", () => {
 assert.throws(() => evaluateAccountAbuseRisk({signals:"not-an-array"}), /must be a plain array/);
 assert.throws(() => evaluateAccountAbuseRisk({signals:[null]}), /must be an object/);
 const inherited = Object.assign(Object.create({code:"credential_stuffing_pattern"}),{corroborated:true,evidenceRef:"evidence-0001"});
 assert.throws(() => evaluateAccountAbuseRisk({signals:[inherited]}), /plain record/);
 let calls=0; const hostile=signal("credential_stuffing_pattern"); Object.defineProperty(hostile,"corroborated",{enumerable:true,get(){calls++;return true;}});
 assert.throws(() => evaluateAccountAbuseRisk({signals:[hostile]}), /own data property/); assert.equal(calls,0);
});
test("rejects hidden and unexpected signal fields without reading hidden accessors", () => {
 const hidden = signal("credential_stuffing_pattern");
 Object.defineProperty(hidden, "evidenceRef", { value: "evidence-0001", enumerable: false });
 assert.throws(() => evaluateAccountAbuseRisk({ signals: [hidden] }), /own data property.*enumerable/);

 const extra = { ...signal("credential_stuffing_pattern"), tenantOverride: "tenant-2" };
 assert.throws(() => evaluateAccountAbuseRisk({ signals: [extra] }), /unknown fields/);

 const symbol = signal("credential_stuffing_pattern");
 symbol[Symbol("trusted")] = true;
 assert.throws(() => evaluateAccountAbuseRisk({ signals: [symbol] }), /unknown fields/);

 let calls = 0;
 const hiddenGetter = signal("credential_stuffing_pattern");
 Object.defineProperty(hiddenGetter, "evidenceRef", {
   enumerable: false,
   get() { calls += 1; return "evidence-0001"; },
 });
 assert.throws(() => evaluateAccountAbuseRisk({ signals: [hiddenGetter] }), /unknown fields|own data property.*enumerable/);
 assert.equal(calls, 0);
});

test("keeps evidence immutable and recommendations human-reviewed only", () => {
 const r=evaluateAccountAbuseRisk({signals:[signal("credential_stuffing_pattern")]});
 assert.equal(Object.isFrozen(r.evidence[0]),true); assert.equal(r.automatedEnforcement,false); assert.equal(r.action,"human_review_only");
});


test("rejects accessor-backed and inherited top-level input without invoking getters", () => {
 let calls = 0;
 const accessor = {};
 Object.defineProperty(accessor, "signals", { enumerable: true, get() { calls += 1; return []; } });
 assert.throws(() => evaluateAccountAbuseRisk(accessor), /context fields are invalid/);
 assert.equal(calls, 0);
 const inherited = Object.create({ signals: [] });
 assert.throws(() => evaluateAccountAbuseRisk(inherited), /context must be a plain record/);
 assert.throws(() => evaluateAccountAbuseRisk({ extra: true }), /context fields are invalid/);
});

test("rejects sparse, accessor-backed and overridden signal arrays", () => {
 const sparse = [];
 sparse.length = 1;
 assert.throws(() => evaluateAccountAbuseRisk({ signals: sparse }), /own data element/);
 let calls = 0;
 const accessor = [signal("credential_stuffing_pattern")];
 Object.defineProperty(accessor, "0", { enumerable: true, get() { calls += 1; return signal("credential_stuffing_pattern"); } });
 assert.throws(() => evaluateAccountAbuseRisk({ signals: accessor }), /own data element/);
 assert.equal(calls, 0);
 const custom = [];
 Object.setPrototypeOf(custom, { [Symbol.iterator]: function* () { yield signal("credential_stuffing_pattern"); } });
 assert.throws(() => evaluateAccountAbuseRisk({ signals: custom }), /plain array/);
});


test("snapshots Proxy signal arrays without invoking array property getters", () => {
 let reads = 0;
 const signals = new Proxy([signal("credential_stuffing_pattern")], {
  get(target, property, receiver) {
   reads += 1;
   if (property === "length") throw new Error("signal array length getter must not execute");
   return Reflect.get(target, property, receiver);
  },
 });
 const result = evaluateAccountAbuseRisk({ signals });
 assert.equal(result.score, 35);
 assert.equal(reads, 0);
});

test("rejects oversized signal arrays before evaluating their contents", () => {
 const signals = Array.from({ length: 65 }, () => signal("credential_stuffing_pattern"));
 assert.throws(() => evaluateAccountAbuseRisk({ signals }), /array fields are invalid/);
});

test("normalizes hostile and revoked signal-record reflection without invoking getters", () => {
  const revoked = Proxy.revocable({}, {});
  revoked.revoke();
  const cases = [
    new Proxy(signal("credential_stuffing_pattern"), {
      getPrototypeOf() { throw new Error("prototype trap"); },
    }),
    new Proxy(signal("credential_stuffing_pattern"), {
      ownKeys() { throw new Error("ownKeys trap"); },
    }),
    new Proxy(signal("credential_stuffing_pattern"), {
      getOwnPropertyDescriptor() { throw new Error("descriptor trap"); },
    }),
    new Proxy(signal("credential_stuffing_pattern"), {
      ownKeys() { throw revoked.proxy; },
    }),
    revoked.proxy,
  ];
  for (const hostile of cases) {
    assert.throws(
      () => evaluateAccountAbuseRisk({ signals: [hostile] }),
      (error) => error instanceof TypeError &&
        error.message === "Each account-integrity signal must be a plain record.",
    );
  }
});

test("snapshots signal records without invoking Proxy get traps", () => {
  let getCalls = 0;
  const hostile = new Proxy(signal("credential_stuffing_pattern"), {
    get() { getCalls += 1; throw new Error("signal getter must not execute"); },
  });
  const result = evaluateAccountAbuseRisk({ signals: [hostile] });
  assert.equal(result.score, 35);
  assert.equal(getCalls, 0);
});

test("normalizes hostile thrown array-reflection values without inspecting them", () => {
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
    const signals = new Proxy([signal("credential_stuffing_pattern")], {
      [trap]() { throw hostileThrown; },
    });
    assert.throws(
      () => evaluateAccountAbuseRisk({ signals }),
      (error) => error instanceof TypeError &&
        error.message === "Account-integrity signals must be a plain array.",
    );
  }

  assert.equal(prototypeReads, 0);
  assert.equal(propertyReads, 0);
});

test("preserves policy-owned signal-array validation errors using private branding", () => {
  assert.throws(
    () => evaluateAccountAbuseRisk({ signals: "not-an-array" }),
    (error) => error instanceof TypeError &&
      error.message === "Account-integrity signals must be a plain array.",
  );
  const sparse = [];
  sparse.length = 1;
  assert.throws(
    () => evaluateAccountAbuseRisk({ signals: sparse }),
    (error) => error instanceof TypeError &&
      error.message === "Each account-integrity signal must be an own data element.",
  );
});

test("normalizes hostile and revoked top-level context reflection without inspecting thrown values", () => {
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
  const revoked = Proxy.revocable({}, {});
  revoked.revoke();

  const contexts = [
    new Proxy({ signals: [] }, { getPrototypeOf() { throw hostileThrown; } }),
    new Proxy({ signals: [] }, { ownKeys() { throw hostileThrown; } }),
    new Proxy({ signals: [] }, { getOwnPropertyDescriptor() { throw hostileThrown; } }),
    revoked.proxy,
  ];
  for (const context of contexts) {
    assert.throws(
      () => evaluateAccountAbuseRisk(context),
      (error) => error instanceof TypeError &&
        error.message === "Account-integrity context must be a plain record.",
    );
  }
  assert.equal(prototypeReads, 0);
  assert.equal(propertyReads, 0);
});

test("preserves policy-owned top-level context validation errors", () => {
  assert.throws(
    () => evaluateAccountAbuseRisk({ extra: true }),
    (error) => error instanceof TypeError &&
      error.message === "Account-integrity context fields are invalid.",
  );
  let getterCalls = 0;
  const accessor = {};
  Object.defineProperty(accessor, "signals", {
    enumerable: true,
    get() { getterCalls += 1; return []; },
  });
  assert.throws(
    () => evaluateAccountAbuseRisk(accessor),
    (error) => error instanceof TypeError &&
      error.message === "Account-integrity context fields are invalid.",
  );
  assert.equal(getterCalls, 0);
});
