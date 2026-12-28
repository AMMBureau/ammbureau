import test from "node:test";
import assert from "node:assert/strict";
import {assertNotificationOutboxLifecycle,assertNoNotificationOutboxLifecycleQueryUpdate} from "./notificationOutboxLifecyclePolicy.mjs";
const base={emailStatus:"pending",emailAttempts:0,emailLeaseToken:null,emailLeaseExpiresAt:null,emailSentAt:null,emailErrorCode:null};
test("accepts pending outbox item",()=>assert.equal(assertNotificationOutboxLifecycle(base),true));
test("processing requires a lease and other states reject leases",()=>{
 assert.throws(()=>assertNotificationOutboxLifecycle({...base,emailStatus:"processing"}),/REQUIRES_LEASE/);
 assert.equal(assertNotificationOutboxLifecycle({...base,emailStatus:"processing",emailLeaseToken:"lease-1",emailLeaseExpiresAt:new Date("2026-12-26T12:00:30.000Z")}),true);
 assert.throws(()=>assertNotificationOutboxLifecycle({...base,emailLeaseToken:"lease-1"}),/LEASE_ONLY/);
});
test("sent and failed states require matching evidence",()=>{
 assert.throws(()=>assertNotificationOutboxLifecycle({...base,emailStatus:"sent"}),/REQUIRES_TIMESTAMP/);
 assert.equal(assertNotificationOutboxLifecycle({...base,emailStatus:"sent",emailSentAt:new Date()}),true);
 assert.throws(()=>assertNotificationOutboxLifecycle({...base,emailStatus:"failed"}),/REQUIRES_ERROR_CODE/);
 assert.equal(assertNotificationOutboxLifecycle({...base,emailStatus:"failed",emailErrorCode:"SMTP_TEMPORARY"}),true);
});
test("rejects contradictory terminal evidence and invalid attempts",()=>{
 assert.throws(()=>assertNotificationOutboxLifecycle({...base,emailSentAt:new Date()}),/CONTRADICTS_STATUS/);
 assert.throws(()=>assertNotificationOutboxLifecycle({...base,emailAttempts:-1}),/ATTEMPTS_INVALID/);
});
test("blocks direct, dotted, operator and rename lifecycle query updates",()=>{
 for(const update of [{$set:{emailStatus:"sent"}},{"emailLeaseToken":"x"},{emailStatus:"sent"},{"$rename":{"title":"emailSentAt"}}]){
  assert.throws(()=>assertNoNotificationOutboxLifecycleQueryUpdate(update),/LIFECYCLE_QUERY_UPDATE_FORBIDDEN/);
 }
 assert.equal(assertNoNotificationOutboxLifecycleQueryUpdate({$set:{title:"updated"}}),true);
});

test("rejects malformed nested update objects without invoking getters",()=>{
 const accessor={};Object.defineProperty(accessor,"emailStatus",{enumerable:true,get(){throw new Error("getter must not execute");}});
 assert.throws(()=>assertNoNotificationOutboxLifecycleQueryUpdate({$set:accessor}),/ACCESSOR_INVALID/);
 class CustomUpdate { constructor(){this.title="unsafe";} }
 assert.throws(() => assertNoNotificationOutboxLifecycleQueryUpdate({$set:{metadata:new CustomUpdate()}}),/OUTBOX_UPDATE_OBJECT_INVALID/);
 class ProtectedUpdate { constructor(){this.emailStatus="sent";} }
 assert.throws(() => assertNoNotificationOutboxLifecycleQueryUpdate({$set:{metadata:new ProtectedUpdate()}}),/OUTBOX_UPDATE_OBJECT_INVALID/);
 const sparse=[];sparse.length=1;
 assert.throws(()=>assertNoNotificationOutboxLifecycleQueryUpdate({$set:{tags:sparse}}),/OUTBOX_UPDATE_ARRAY_INVALID/);
 const cyclic={};cyclic.self=cyclic;
 assert.throws(()=>assertNoNotificationOutboxLifecycleQueryUpdate({$set:cyclic}),/CYCLE_INVALID/);
});
test("accepts valid Date values in ordinary query updates",()=>{
 assert.equal(assertNoNotificationOutboxLifecycleQueryUpdate({$set:{displayedAt:new Date("2026-01-01T00:00:00.000Z")}}),true);
 assert.throws(()=>assertNoNotificationOutboxLifecycleQueryUpdate({$set:{displayedAt:new Date("invalid")}}),/DATE_INVALID/);
});

test("rejects lifecycle record accessors without invoking getters",()=>{
 let getterInvoked=false;
 const record={...base};
 Object.defineProperty(record,"emailStatus",{enumerable:true,get(){getterInvoked=true;throw new Error("getter must not execute");}});
 assert.throws(()=>assertNotificationOutboxLifecycle(record),/LIFECYCLE_FIELD_INVALID:emailStatus/);
 assert.equal(getterInvoked,false);
});

test("accepts dense multi-item arrays in ordinary nested query updates",()=>{
 assert.equal(assertNoNotificationOutboxLifecycleQueryUpdate({$set:{tags:["one","two","three"]}}),true);
});

test("validates nested Date values intrinsically without invoking instance overrides",()=>{
 let overrideInvoked=false;
 const hostile=new Date("2026-01-01T00:00:00.000Z");
 for(const key of ["getTime","valueOf",Symbol.toPrimitive]){
  Object.defineProperty(hostile,key,{configurable:true,value(){overrideInvoked=true;throw new Error("hostile Date override executed");}});
 }
 assert.equal(assertNoNotificationOutboxLifecycleQueryUpdate({$set:{displayedAt:hostile}}),true);
 assert.equal(overrideInvoked,false);
});

test("rejects invalid Date values even when instance overrides claim validity",()=>{
 const invalid=new Date(Number.NaN);
 for(const key of ["getTime","valueOf",Symbol.toPrimitive]){
  Object.defineProperty(invalid,key,{configurable:true,value(){return 0;}});
 }
 assert.throws(()=>assertNoNotificationOutboxLifecycleQueryUpdate({$set:{displayedAt:invalid}}),/OUTBOX_UPDATE_DATE_INVALID/);
});


test("validates optional outbox attempt timestamps as valid Date values", () => {
  const validLastAttempt = new Date("2026-12-24T10:00:00.000Z");
  const validNextAttempt = new Date("2026-12-24T10:05:00.000Z");
  assert.equal(assertNotificationOutboxLifecycle({
    ...base, emailLastAttemptAt: validLastAttempt, emailNextAttemptAt: validNextAttempt,
  }), true);
  assert.equal(assertNotificationOutboxLifecycle({
    ...base, emailLastAttemptAt: null, emailNextAttemptAt: undefined,
  }), true);

  for (const invalid of ["2026-12-24T10:00:00.000Z", 1766570400000, {}, new Date(Number.NaN)]) {
    assert.throws(() => assertNotificationOutboxLifecycle({
      ...base, emailLastAttemptAt: invalid,
    }), /NOTIFICATION_OUTBOX_LAST_ATTEMPT_DATE_INVALID/);
    assert.throws(() => assertNotificationOutboxLifecycle({
      ...base, emailNextAttemptAt: invalid,
    }), /NOTIFICATION_OUTBOX_NEXT_ATTEMPT_DATE_INVALID/);
  }
});

test("rejects accessor-backed optional outbox timestamps without invoking getters", () => {
  let getterCalls = 0;
  const record = { ...base };
  Object.defineProperty(record, "emailNextAttemptAt", {
    enumerable: true,
    get() { getterCalls += 1; return new Date(); },
  });
  assert.throws(() => assertNotificationOutboxLifecycle(record),
    /NOTIFICATION_OUTBOX_LIFECYCLE_FIELD_INVALID:emailNextAttemptAt/);
  assert.equal(getterCalls, 0);
});


test("rejects malformed custom-prototype and non-string notification outbox rename maps", () => {
  class RenameMap {
    constructor() { this.title = "emailStatus"; }
  }
  assert.throws(
    () => assertNoNotificationOutboxLifecycleQueryUpdate({ $rename: new RenameMap() }),
    /OUTBOX_RENAME_MAP_INVALID/,
  );
  assert.throws(
    () => assertNoNotificationOutboxLifecycleQueryUpdate({ $rename: { title: 42 } }),
    /OUTBOX_RENAME_DESTINATION_INVALID/,
  );
  assert.throws(
    () => assertNoNotificationOutboxLifecycleQueryUpdate({ $rename: { title: "emailStatus" } }),
    /NOTIFICATION_OUTBOX_LIFECYCLE_QUERY_UPDATE_FORBIDDEN/,
  );
});

test("rejects accessor-backed notification outbox rename maps without invoking getters", () => {
  let getterCalls = 0;
  const rename = {};
  Object.defineProperty(rename, "title", {
    enumerable: true,
    get() { getterCalls += 1; return "emailStatus"; },
  });
  assert.throws(
    () => assertNoNotificationOutboxLifecycleQueryUpdate({ $rename: rename }),
    /OUTBOX_UPDATE_ACCESSOR_INVALID/,
  );
  assert.equal(getterCalls, 0);
});

test("processing lease tokens match the persisted schema bounds", () => {
  for (const emailLeaseToken of [" lease-1", "lease-1 ", "x".repeat(65)]) {
    assert.throws(() => assertNotificationOutboxLifecycle({
      ...base, emailStatus: "processing", emailLeaseToken, emailLeaseExpiresAt: new Date("2026-12-26T12:00:30.000Z"),
    }), /NOTIFICATION_OUTBOX_LEASE_TOKEN_INVALID/);
  }
  assert.equal(assertNotificationOutboxLifecycle({
    ...base, emailStatus: "processing", emailLeaseToken: "lease-1", emailLeaseExpiresAt: new Date("2026-12-26T12:00:30.000Z"),
  }), true);
});
test("outbox error codes match persisted schema bounds and canonical whitespace", () => {
  for (const emailErrorCode of [" SMTP_TEMPORARY", "SMTP_TEMPORARY ", "x".repeat(81)]) {
    assert.throws(() => assertNotificationOutboxLifecycle({
      ...base, emailStatus: "failed", emailErrorCode,
    }), /NOTIFICATION_OUTBOX_ERROR_CODE_INVALID/);
  }
  assert.equal(assertNotificationOutboxLifecycle({
    ...base, emailStatus: "failed", emailErrorCode: "SMTP_TEMPORARY",
  }), true);
});

test("lease tokens and provider error codes reject embedded ASCII control characters", () => {
  for (const emailLeaseToken of ["lease" + String.fromCharCode(0) + "x", "lease" + String.fromCharCode(127) + "x"]) {
    assert.throws(() => assertNotificationOutboxLifecycle({
      ...base, emailStatus: "processing", emailLeaseToken, emailLeaseExpiresAt: new Date("2026-12-26T12:00:30.000Z"),
    }), /NOTIFICATION_OUTBOX_LEASE_TOKEN_INVALID/);
  }
  for (const emailErrorCode of ["SMTP" + String.fromCharCode(10) + "TEMPORARY", "SMTP" + String.fromCharCode(127) + "TEMPORARY"]) {
    assert.throws(() => assertNotificationOutboxLifecycle({
      ...base, emailStatus: "failed", emailErrorCode,
    }), /NOTIFICATION_OUTBOX_ERROR_CODE_INVALID/);
  }
});


test("query updates cannot mutate or rename the persisted lease expiry", () => {
  for (const update of [
    { $set: { emailLeaseExpiresAt: new Date("2026-12-26T12:00:30.000Z") } },
    { $unset: { emailLeaseExpiresAt: 1 } },
    { $rename: { emailLastAttemptAt: "emailLeaseExpiresAt" } },
  ]) {
    assert.throws(() => assertNoNotificationOutboxLifecycleQueryUpdate(update),
      /NOTIFICATION_OUTBOX_LIFECYCLE_QUERY_UPDATE_FORBIDDEN/);
  }
});

test("processing outbox records require a valid lease expiry and other states forbid it", () => {
  assert.throws(() => assertNotificationOutboxLifecycle({
    ...base, emailStatus: "processing", emailLeaseToken: "lease-1",
  }), /PROCESSING_REQUIRES_LEASE_EXPIRY/);
  assert.throws(() => assertNotificationOutboxLifecycle({
    ...base, emailStatus: "processing", emailLeaseToken: "lease-1", emailLeaseExpiresAt: "2026-12-26T12:00:30.000Z",
  }), /LEASE_EXPIRY_DATE_INVALID/);
  assert.equal(assertNotificationOutboxLifecycle({
    ...base, emailStatus: "processing", emailLeaseToken: "lease-1", emailLeaseExpiresAt: new Date("2026-12-26T12:00:30.000Z"),
  }), true);
  assert.throws(() => assertNotificationOutboxLifecycle({
    ...base, emailLeaseExpiresAt: new Date("2026-12-26T12:00:30.000Z"),
  }), /LEASE_EXPIRY_ONLY_ALLOWED/);
});


test("notification outbox model guards legacy update query middleware", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/NotificationOutbox.ts", import.meta.url), "utf8");
  assert.match(source, /for \(const operation of \['update', 'updateOne', 'updateMany', 'findOneAndUpdate'\] as const\)/);
  assert.match(source, /assertNoNotificationOutboxLifecycleQueryUpdate\(this\.getUpdate\(\)\)/);
});


test("enforces the same 100-attempt ceiling as the notification worker",()=>{
 assert.equal(assertNotificationOutboxLifecycle({...base,emailAttempts:100}),true);
 assert.throws(()=>assertNotificationOutboxLifecycle({...base,emailAttempts:101}),/NOTIFICATION_OUTBOX_ATTEMPTS_INVALID/);
});


test("lifecycle date validation rejects revoked Date proxies without leaking reflection errors", () => {
  const revoked = Proxy.revocable(new Date("2026-12-26T12:00:30.000Z"), {});
  revoked.revoke();
  assert.throws(() => assertNotificationOutboxLifecycle({
    ...base,
    emailStatus: "processing",
    emailLeaseToken: "lease-1",
    emailLeaseExpiresAt: revoked.proxy,
  }), /NOTIFICATION_OUTBOX_LEASE_EXPIRY_DATE_INVALID/);

  assert.throws(() => assertNotificationOutboxLifecycle({
    ...base,
    emailStatus: "sent",
    emailSentAt: revoked.proxy,
  }), /NOTIFICATION_OUTBOX_SENT_REQUIRES_TIMESTAMP/);

  assert.throws(() => assertNotificationOutboxLifecycle({
    ...base,
    emailLastAttemptAt: revoked.proxy,
  }), /NOTIFICATION_OUTBOX_LAST_ATTEMPT_DATE_INVALID/);
});


test("nested outbox query updates reject Date proxies and normalize revoked proxy reflection", () => {
  const wrappedDate = new Proxy(new Date("2026-01-01T00:00:00.000Z"), {});
  assert.throws(
    () => assertNoNotificationOutboxLifecycleQueryUpdate({ $set: { displayedAt: wrappedDate } }),
    /OUTBOX_UPDATE_OBJECT_INVALID/,
  );

  const revokedDate = Proxy.revocable(new Date("2026-01-01T00:00:00.000Z"), {});
  revokedDate.revoke();
  assert.throws(
    () => assertNoNotificationOutboxLifecycleQueryUpdate({ $set: { displayedAt: revokedDate.proxy } }),
    /OUTBOX_UPDATE_OBJECT_INVALID/,
  );

  const hostile = new Proxy({}, { getPrototypeOf() { throw new Error("prototype trap"); } });
  assert.throws(
    () => assertNoNotificationOutboxLifecycleQueryUpdate({ $set: { displayedAt: hostile } }),
    /OUTBOX_UPDATE_OBJECT_INVALID/,
  );
});


test("lifecycle validation normalizes hostile and revoked Proxy reflection failures", () => {
  const cases = [
    new Proxy({ ...base }, { getPrototypeOf() { throw new Error("prototype trap"); } }),
    new Proxy({ ...base }, { getOwnPropertyDescriptor() { throw new Error("descriptor trap"); } }),
  ];
  for (const record of cases) {
    assert.throws(
      () => assertNotificationOutboxLifecycle(record),
      (error) => error instanceof TypeError && error.message === "NOTIFICATION_OUTBOX_LIFECYCLE_RECORD_INVALID",
    );
  }
  const revoked = Proxy.revocable({ ...base }, {});
  revoked.revoke();
  assert.throws(
    () => assertNotificationOutboxLifecycle(revoked.proxy),
    (error) => error instanceof TypeError && error.message === "NOTIFICATION_OUTBOX_LIFECYCLE_RECORD_INVALID",
  );
});


test("nested outbox query array validation reads length through its own data descriptor", () => {
  let getCalls = 0;
  const values = new Proxy(["one", { label: "two" }], {
    get(target, property, receiver) {
      getCalls += 1;
      if (property === "length") throw new Error("array length getter must not execute");
      return Reflect.get(target, property, receiver);
    },
  });
  assert.equal(assertNoNotificationOutboxLifecycleQueryUpdate({ $set: { tags: values } }), true);
  assert.equal(getCalls, 0);

  const sparse = [];
  sparse.length = 2;
  const sparseProxy = new Proxy(sparse, {
    get() { getCalls += 1; throw new Error("array getter must not execute"); },
  });
  assert.throws(
    () => assertNoNotificationOutboxLifecycleQueryUpdate({ $set: { tags: sparseProxy } }),
    /OUTBOX_UPDATE_ARRAY_INVALID/,
  );
  assert.equal(getCalls, 0);
});

test("normalizes hostile thrown Proxy objects without re-inspecting them", () => {
  const hostileThrown = new Proxy(new Error("attacker-controlled"), {
    getPrototypeOf() { throw new Error("prototype trap during classification"); },
    get() { throw new Error("property trap during classification"); },
  });
  const lifecycleRecord = new Proxy({ ...base }, {
    getOwnPropertyDescriptor() { throw hostileThrown; },
  });
  assert.throws(
    () => assertNotificationOutboxLifecycle(lifecycleRecord),
    (error) => error instanceof TypeError &&
      error.message === "NOTIFICATION_OUTBOX_LIFECYCLE_RECORD_INVALID",
  );

  const update = {
    $set: new Proxy({ displayedAt: new Date("2026-01-01T00:00:00.000Z") }, {
      ownKeys() { throw hostileThrown; },
    }),
  };
  assert.throws(
    () => assertNoNotificationOutboxLifecycleQueryUpdate(update),
    (error) => error instanceof TypeError && error.message === "OUTBOX_UPDATE_OBJECT_INVALID",
  );
});

test("preserves policy-owned validation errors without relying on instanceof or message reads", () => {
  assert.throws(
    () => assertNotificationOutboxLifecycle({ ...base, emailAttempts: -1 }),
    (error) => error instanceof Error && error.message === "NOTIFICATION_OUTBOX_ATTEMPTS_INVALID",
  );
  assert.throws(
    () => assertNoNotificationOutboxLifecycleQueryUpdate({ $set: { emailStatus: "sent" } }),
    (error) => error instanceof Error &&
      error.message === "NOTIFICATION_OUTBOX_LIFECYCLE_QUERY_UPDATE_FORBIDDEN",
  );
});


test("notification outbox model middleware never inspects thrown error objects", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/NotificationOutbox.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /error\\s+instanceof\\s+Error/);
  assert.doesNotMatch(source, /error\\.message/);
  assert.match(source, /catch\\s*\\{[\\s\\S]*?Notification outbox lifecycle evidence is invalid\\./);
  assert.match(source, /catch\\s*\\{[\\s\\S]*?NOTIFICATION_OUTBOX_LIFECYCLE_QUERY_UPDATE_FORBIDDEN/);
});
