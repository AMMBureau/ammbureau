import test from "node:test";
import assert from "node:assert/strict";
import {assertErasurePlanPreviewOnly,assertNoErasurePlanExecutionQueryUpdate} from "./erasurePlanPreviewPolicy.mjs";
const safe={status:"preview_only",executorAvailable:false,retentionAutomationAvailable:false,backupPropagationAvailable:false,receiptGenerationAvailable:false,policyApproved:false,executedAt:null,executionReceipt:null,approvals:[]};
test("accepts preview-only erasure plan with execution disabled",()=>assert.equal(assertErasurePlanPreviewOnly(safe),true));
test("rejects any claim that execution capabilities are available",()=>{for(const key of ["executorAvailable","retentionAutomationAvailable","backupPropagationAvailable","receiptGenerationAvailable","policyApproved"])assert.throws(()=>assertErasurePlanPreviewOnly({...safe,[key]:true}),/EXECUTION_NOT_IMPLEMENTED/);});
test("rejects execution timestamps and receipts",()=>{assert.throws(()=>assertErasurePlanPreviewOnly({...safe,executedAt:new Date()}),/EXECUTION_EVIDENCE_FORBIDDEN/);assert.throws(()=>assertErasurePlanPreviewOnly({...safe,executionReceipt:{verified:true}}),/EXECUTION_EVIDENCE_FORBIDDEN/);});
test("requires complete approval evidence",()=>{assert.throws(()=>assertErasurePlanPreviewOnly({...safe,approvals:[{approverId:"actor"}]}),/APPROVAL_EVIDENCE_INVALID/);assert.equal(assertErasurePlanPreviewOnly({...safe,approvals:[{approverId:"actor",approvedAt:new Date()}]}),true);});
test("blocks query updates to execution and approval fields",()=>{for(const update of [{$set:{executorAvailable:true}},{status:"approved_not_executable"},{"approvals.0.approverId":"x"},{$rename:{note:"executionReceipt"}}])assert.throws(()=>assertNoErasurePlanExecutionQueryUpdate(update),/ERASURE_PLAN_QUERY_UPDATE_FORBIDDEN/);assert.equal(assertNoErasurePlanExecutionQueryUpdate({$set:{blockers:["hold"]}}),true);});
test("rejects accessor-backed and cyclic query update objects",()=>{const accessor={};Object.defineProperty(accessor,"status",{enumerable:true,get(){throw new Error("getter must not execute");}});assert.throws(()=>assertNoErasurePlanExecutionQueryUpdate(accessor),/ACCESSOR_INVALID/);const cyclic={};cyclic.self=cyclic;assert.throws(()=>assertNoErasurePlanExecutionQueryUpdate(cyclic),/CYCLE/);});
test("accepts dense ordinary arrays in unrelated query-update fields",()=>assert.equal(assertNoErasurePlanExecutionQueryUpdate({$set:{blockers:["hold"],metadata:[{label:"review"}]}}),true));
test("rejects sparse, accessor-backed and custom-property query-update arrays",()=>{const sparse=[];sparse.length=1;assert.throws(()=>assertNoErasurePlanExecutionQueryUpdate({$set:{blockers:sparse}}),/ERASURE_PLAN_QUERY_UPDATE_ACCESSOR_INVALID/);const accessor=["safe"];Object.defineProperty(accessor,"0",{enumerable:true,get(){throw new Error("getter must not execute");}});assert.throws(()=>assertNoErasurePlanExecutionQueryUpdate({$set:{blockers:accessor}}),/ERASURE_PLAN_QUERY_UPDATE_ACCESSOR_INVALID/);const custom=["safe"];custom.extra=true;assert.throws(()=>assertNoErasurePlanExecutionQueryUpdate({$set:{blockers:custom}}),/ERASURE_PLAN_QUERY_UPDATE_(ARRAY_INVALID|OBJECT_INVALID)/);});
test("rejects accessor-backed top-level erasure evidence without invoking getters",()=>{const hostile={...safe};Object.defineProperty(hostile,"status",{enumerable:true,get(){throw new Error("status getter executed");}});assert.throws(()=>assertErasurePlanPreviewOnly(hostile),/ERASURE_PLAN_FIELD_INVALID:status/);});
test("rejects accessor-backed nested approval evidence without invoking getters",()=>{const approval={approvedAt:new Date()};Object.defineProperty(approval,"approverId",{enumerable:true,get(){throw new Error("approver getter executed");}});assert.throws(()=>assertErasurePlanPreviewOnly({...safe,approvals:[approval]}),/ERASURE_PLAN_APPROVAL_FIELD_INVALID:approverId/);const timestamp={approverId:"actor"};Object.defineProperty(timestamp,"approvedAt",{enumerable:true,get(){throw new Error("timestamp getter executed");}});assert.throws(()=>assertErasurePlanPreviewOnly({...safe,approvals:[timestamp]}),/ERASURE_PLAN_APPROVAL_FIELD_INVALID:approvedAt/);});
test("rejects sparse and accessor-backed approval arrays without iteration",()=>{const sparse=[];sparse.length=1;assert.throws(()=>assertErasurePlanPreviewOnly({...safe,approvals:sparse}),/APPROVALS_ARRAY_ENTRY_INVALID/);const accessor=[{approverId:"actor",approvedAt:new Date()}];let getterCalls=0;Object.defineProperty(accessor,"0",{enumerable:true,get(){getterCalls+=1;throw new Error("array getter executed");}});assert.throws(()=>assertErasurePlanPreviewOnly({...safe,approvals:accessor}),/APPROVALS_ARRAY_ENTRY_INVALID/);assert.equal(getterCalls,0);});
test("rejects custom approval array prototypes and iterators",()=>{const custom=Object.setPrototypeOf([{approverId:"actor",approvedAt:new Date()}],{[Symbol.iterator](){throw new Error("custom iterator executed");}});assert.throws(()=>assertErasurePlanPreviewOnly({...safe,approvals:custom}),/APPROVALS_ARRAY_INVALID/);});
test("erasure preview rejects hostile and revoked Proxy records without leaking trap errors",()=>{
 const traps=[{getPrototypeOf(){throw new Error("trap");}},{ownKeys(){throw new Error("trap");}},{getOwnPropertyDescriptor(){throw new Error("trap");}}];
 for(const handler of traps)assert.throws(()=>assertNoErasurePlanExecutionQueryUpdate(new Proxy({$set:{blockers:["hold"]}},handler)),/ERASURE_PLAN_QUERY_UPDATE_(INVALID|OBJECT_INVALID|ACCESSOR_INVALID)/);
 for(const handler of [traps[0],traps[2]])assert.throws(()=>assertErasurePlanPreviewOnly(new Proxy({...safe},handler)),/ERASURE_PLAN_(RECORD_INVALID|FIELD_INVALID:status)/);
 const revoked=Proxy.revocable([...safe.approvals],{});revoked.revoke();assert.throws(()=>assertErasurePlanPreviewOnly({...safe,approvals:revoked.proxy}),/ERASURE_PLAN_APPROVALS_INVALID/);
 const nested=Proxy.revocable(["hold"],{});nested.revoke();assert.throws(()=>assertNoErasurePlanExecutionQueryUpdate({$set:{blockers:nested.proxy}}),/ERASURE_PLAN_QUERY_UPDATE_(ARRAY_INVALID|OBJECT_INVALID)/);
});

test("rejects unrecognized erasure preview and approval evidence fields", () => {
  assert.throws(() => assertErasurePlanPreviewOnly({
    ...safe, executionMode: "enabled",
  }), /ERASURE_PLAN_RECORD_FIELDS_INVALID/);
  assert.throws(() => assertErasurePlanPreviewOnly({
    ...safe, approvals: [{ approverId: "actor", approvedAt: new Date(), delegated: true }],
  }), /ERASURE_PLAN_APPROVAL_FIELDS_INVALID/);
  const symbolRecord = { ...safe, [Symbol("executionOverride")]: true };
  assert.throws(() => assertErasurePlanPreviewOnly(symbolRecord), /ERASURE_PLAN_RECORD_FIELDS_INVALID/);
});

test("approval actor identities must be canonical, bounded and control-free", () => {
  for (const approverId of [" actor", "actor ", "actor" + String.fromCharCode(0) + "x", "x".repeat(129)]) {
    assert.throws(() => assertErasurePlanPreviewOnly({
      ...safe, approvals: [{ approverId, approvedAt: new Date() }],
    }), /ERASURE_PLAN_APPROVAL_EVIDENCE_INVALID/);
  }
  assert.equal(assertErasurePlanPreviewOnly({
    ...safe, approvals: [{ approverId: "actor-1", approvedAt: new Date() }],
  }), true);
});

test("caps erasure preview approval evidence to a bounded list", () => {
  const approvals = Array.from({ length: 50 }, (_, index) => ({
    approverId: `actor-${index}`, approvedAt: new Date("2026-12-26T12:00:00.000Z"),
  }));
  assert.equal(assertErasurePlanPreviewOnly({ ...safe, approvals }), true);
  assert.throws(() => assertErasurePlanPreviewOnly({
    ...safe, approvals: [...approvals, { approverId: "actor-overflow", approvedAt: new Date() }],
  }), /ERASURE_PLAN_APPROVALS_LIMIT_EXCEEDED/);
});

test("erasure-plan model guards legacy update query middleware", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/ErasurePlan.ts", import.meta.url), "utf8");
  assert.match(source, /for \(const operation of \['update', 'updateOne', 'updateMany', 'findOneAndUpdate'\] as const\)/);
  assert.match(source, /assertNoErasurePlanExecutionQueryUpdate\(this\.getUpdate\(\)\)/);
});


test("erasure-plan model middleware never inspects thrown error objects", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/ErasurePlan.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /error\s+instanceof\s+Error/);
  assert.doesNotMatch(source, /error\.message/);
  assert.match(source, /catch\s*\{[\s\S]*?Erasure plan must remain preview-only\./);
  assert.match(source, /catch\s*\{[\s\S]*?ERASURE_PLAN_QUERY_UPDATE_FORBIDDEN/);
});


test("approval arrays use own length descriptors and never invoke Proxy get traps", () => {
  const approvals = [{ approverId: "reviewer", approvedAt: new Date("2026-12-28T00:00:00.000Z") }];
  let getCalls = 0;
  const hostile = new Proxy(approvals, {
    get(target, key, receiver) {
      getCalls += 1;
      if (key === "length") throw new Error("length getter must not execute");
      return Reflect.get(target, key, receiver);
    },
  });
  assert.equal(assertErasurePlanPreviewOnly({ ...safe, approvals: hostile }), true);
  assert.equal(getCalls, 0);
});

test("query-update arrays use own length descriptors and never invoke Proxy get traps", () => {
  const values = ["safe"];
  let getCalls = 0;
  const hostile = new Proxy(values, {
    get(target, key, receiver) {
      getCalls += 1;
      if (key === "length") throw new Error("length getter must not execute");
      return Reflect.get(target, key, receiver);
    },
  });
  assert.equal(assertNoErasurePlanExecutionQueryUpdate({ $set: { blockers: hostile } }), true);
  assert.equal(getCalls, 0);
});

test("date checks use intrinsic brand validation instead of instanceof Proxy traps", () => {
  let getPrototypeCalls = 0;
  const date = new Proxy(new Date("2026-12-28T00:00:00.000Z"), {
    getPrototypeOf() { getPrototypeCalls += 1; throw new Error("prototype trap must not execute"); },
  });
  assert.throws(() => assertErasurePlanPreviewOnly({
    ...safe, approvals: [{ approverId: "reviewer", approvedAt: date }],
  }), /APPROVAL_EVIDENCE_INVALID/);
  assert.equal(getPrototypeCalls, 0);
});


test("approval actor identities reject C1 controls, bidi controls and Unicode line separators", () => {
  const invalid = [
    "actor" + String.fromCharCode(0x0085) + "-1",
    "actor" + String.fromCharCode(0x009f) + "-1",
    "actor" + String.fromCharCode(0x061c) + "-1",
    "actor" + String.fromCharCode(0x200e) + "-1",
    "actor" + String.fromCharCode(0x202e) + "-1",
    "actor" + String.fromCharCode(0x2066) + "-1",
    "actor" + String.fromCharCode(0x2069) + "-1",
    "actor" + String.fromCharCode(0x2028) + "-1",
    "actor" + String.fromCharCode(0x2029) + "-1",
  ];
  for (const approverId of invalid) {
    assert.throws(() => assertErasurePlanPreviewOnly({
      ...safe, approvals: [{ approverId, approvedAt: new Date() }],
    }), /ERASURE_PLAN_APPROVAL_EVIDENCE_INVALID/);
  }
});

test("approval actor identities preserve legitimate zero-width joiners", () => {
  const approverId = "actor" + String.fromCharCode(0x200d) + "-1";
  assert.equal(assertErasurePlanPreviewOnly({
    ...safe, approvals: [{ approverId, approvedAt: new Date() }],
  }), true);
});
