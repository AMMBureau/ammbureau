import test from "node:test";
import assert from "node:assert/strict";
import { assertErasureLegalHoldLifecycle } from "./erasureLegalHoldLifecyclePolicy.mjs";
const createdAt=new Date("2026-12-20T09:00:00.000Z");
const active=()=>({active:true,createdAt});
const released=()=>({active:false,createdAt,releasedBy:"privacy-officer-2",releasedAt:new Date("2026-12-21T09:00:00.000Z"),releaseReason:"Legal hold review completed"});
test("accepts active hold without release evidence",()=>assert.equal(assertErasureLegalHoldLifecycle(active()),true));
test("requires complete release evidence",()=>{assert.throws(()=>assertErasureLegalHoldLifecycle({active:false,createdAt}),/RELEASED_ERASURE_HOLD_REQUIRES_COMPLETE_EVIDENCE/);assert.equal(assertErasureLegalHoldLifecycle(released()),true);});
test("rejects release evidence on active hold",()=>assert.throws(()=>assertErasureLegalHoldLifecycle({...active(),releasedBy:"privacy-officer-2"}),/ACTIVE_ERASURE_HOLD_CANNOT_HAVE_RELEASE_EVIDENCE/));
test("rejects release or expiry before creation",()=>{assert.throws(()=>assertErasureLegalHoldLifecycle({...released(),releasedAt:new Date("2026-12-19T09:00:00.000Z")}),/ERASURE_HOLD_RELEASE_PRECEDES_CREATION/);assert.throws(()=>assertErasureLegalHoldLifecycle({...active(),expiresAt:new Date("2026-12-19T09:00:00.000Z")}),/ERASURE_HOLD_EXPIRY_PRECEDES_CREATION/);});
test("rejects malformed release reason and actor",()=>{assert.throws(()=>assertErasureLegalHoldLifecycle({...released(),releaseReason:"bad"}),/ERASURE_HOLD_RELEASE_REASON_INVALID/);assert.throws(()=>assertErasureLegalHoldLifecycle({...released(),releasedBy:" "}),/ERASURE_HOLD_RELEASE_ACTOR_INVALID/);});
test("rejects unknown, inherited and accessor-backed records",()=>{assert.throws(()=>assertErasureLegalHoldLifecycle({...active(),admin:true}),/ERASURE_HOLD_FIELDS_INVALID/);const inherited=Object.assign(Object.create({active:true}),{createdAt});assert.throws(()=>assertErasureLegalHoldLifecycle(inherited),/ERASURE_HOLD_RECORD_MUST_BE_PLAIN/);const hostile=active();Object.defineProperty(hostile,"active",{enumerable:true,get(){throw new Error("getter executed");}});assert.throws(()=>assertErasureLegalHoldLifecycle(hostile),/ERASURE_HOLD_FIELD_INVALID:active/);});

test("uses intrinsic Date timestamps without invoking overridden conversion methods",()=>{
 const value=released();
 let conversions=0;
 for(const date of [value.createdAt,value.releasedAt]){
  Object.defineProperty(date,"getTime",{value(){conversions+=1;throw new Error("overridden getTime invoked");}});
  Object.defineProperty(date,"valueOf",{value(){conversions+=1;throw new Error("overridden valueOf invoked");}});
  Object.defineProperty(date,Symbol.toPrimitive,{value(){conversions+=1;throw new Error("overridden primitive conversion invoked");}});
 }
 assert.equal(assertErasureLegalHoldLifecycle(value),true);
 assert.equal(conversions,0);
});

test("rejects invalid Date instances using the intrinsic timestamp operation",()=>{
 const value=active();
 value.createdAt=new Date(Number.NaN);
 Object.defineProperty(value.createdAt,"getTime",{value(){throw new Error("must not invoke override");}});
 assert.throws(()=>assertErasureLegalHoldLifecycle(value),/ERASURE_HOLD_CREATED_AT_INVALID/);
});

test("requires creation timestamp for every legal hold state",()=>{
 const missing={active:true};
 assert.throws(()=>assertErasureLegalHoldLifecycle(missing),/ERASURE_HOLD_CREATED_AT_REQUIRED/);
 const releasedWithoutCreation={...released()};
 delete releasedWithoutCreation.createdAt;
 assert.throws(()=>assertErasureLegalHoldLifecycle(releasedWithoutCreation),/ERASURE_HOLD_CREATED_AT_REQUIRED/);
});
test("rejects oversized release actor identities",()=>{
 assert.throws(()=>assertErasureLegalHoldLifecycle({...released(),releasedBy:"a".repeat(129)}),/ERASURE_HOLD_RELEASE_ACTOR_INVALID/);
});

test("normalizes hostile legal-hold Proxy reflection traps to a stable denial", () => {
  const handlers = [
    { getPrototypeOf() { throw new Error("hostile prototype trap"); } },
    { ownKeys() { throw new Error("hostile ownKeys trap"); } },
    { getOwnPropertyDescriptor() { throw new Error("hostile descriptor trap"); } },
  ];
  for (const handler of handlers) {
    const hostile = new Proxy(active(), handler);
    assert.throws(() => assertErasureLegalHoldLifecycle(hostile), {
      name: "TypeError", message: "ERASURE_HOLD_RECORD_INVALID",
    });
  }
});
test("rejects control characters in legal-hold release actors and reasons", () => {
  assert.throws(() => assertErasureLegalHoldLifecycle({
    ...released(), releasedBy: "privacy" + String.fromCharCode(0) + "officer",
  }), /ERASURE_HOLD_RELEASE_ACTOR_INVALID/);
  assert.throws(() => assertErasureLegalHoldLifecycle({
    ...released(), releaseReason: "Legal hold" + String.fromCharCode(10) + "review completed",
  }), /ERASURE_HOLD_RELEASE_REASON_INVALID/);
});

test("legal-hold model guards legacy update query middleware", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/ErasureLegalHold.ts", import.meta.url), "utf8");
  assert.match(source, /for \(const operation of \['update', 'updateOne', 'updateMany', 'findOneAndUpdate'\] as const\)/);
  assert.match(source, /assertNoLegalHoldLifecycleQueryUpdate\(this\.getUpdate\(\)\)/);
});


test("legal-hold model middleware never inspects thrown error objects", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/ErasureLegalHold.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /error\s+instanceof\s+Error/);
  assert.doesNotMatch(source, /error\.message/);
  assert.match(source, /catch\s*\{[\s\S]*?Legal-hold lifecycle evidence is invalid\./);
  assert.match(source, /catch\s*\{[\s\S]*?LEGAL_HOLD_QUERY_UPDATE_FORBIDDEN/);
});


test("normalizes hostile thrown Proxy values without inspecting them", () => {
  let thrownReads = 0;
  const hostileThrown = new Proxy({}, {
    get() { thrownReads += 1; throw new Error("thrown value get trap"); },
    getPrototypeOf() { thrownReads += 1; throw new Error("thrown value prototype trap"); },
  });
  for (const trap of ["getPrototypeOf", "ownKeys", "getOwnPropertyDescriptor"]) {
    const hostile = new Proxy(active(), { [trap]() { throw hostileThrown; } });
    assert.throws(() => assertErasureLegalHoldLifecycle(hostile), {
      name: "TypeError", message: "ERASURE_HOLD_RECORD_INVALID",
    });
  }
  assert.equal(thrownReads, 0);
});


test("rejects C1, bidi formatting controls and Unicode line separators in release evidence", () => {
  const invalidControls = [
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
  for (const control of invalidControls) {
    assert.throws(() => assertErasureLegalHoldLifecycle({
      ...released(), releasedBy: "privacy" + control + "officer",
    }), /ERASURE_HOLD_RELEASE_ACTOR_INVALID/);
    assert.throws(() => assertErasureLegalHoldLifecycle({
      ...released(), releaseReason: "Legal hold" + control + "review completed",
    }), /ERASURE_HOLD_RELEASE_REASON_INVALID/);
  }
});

test("preserves legitimate zero-width joiners in legal-hold release evidence", () => {
  const joiner = String.fromCharCode(0x200d);
  assert.equal(assertErasureLegalHoldLifecycle({
    ...released(), releasedBy: "privacy" + joiner + "officer",
    releaseReason: "Legal hold" + joiner + "review completed",
  }), true);
});
