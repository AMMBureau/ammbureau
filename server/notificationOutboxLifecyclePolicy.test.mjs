import test from "node:test";
import assert from "node:assert/strict";
import {assertNotificationOutboxLifecycle,assertNoNotificationOutboxLifecycleQueryUpdate} from "./notificationOutboxLifecyclePolicy.mjs";
const base={emailStatus:"pending",emailAttempts:0,emailLeaseToken:null,emailSentAt:null,emailErrorCode:null};
test("accepts pending outbox item",()=>assert.equal(assertNotificationOutboxLifecycle(base),true));
test("processing requires a lease and other states reject leases",()=>{
 assert.throws(()=>assertNotificationOutboxLifecycle({...base,emailStatus:"processing"}),/REQUIRES_LEASE/);
 assert.equal(assertNotificationOutboxLifecycle({...base,emailStatus:"processing",emailLeaseToken:"lease-1"}),true);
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
 assert.equal(assertNoNotificationOutboxLifecycleQueryUpdate({$set:{metadata:new CustomUpdate()}}),true);
 const sparse=[];sparse.length=1;
 assert.throws(()=>assertNoNotificationOutboxLifecycleQueryUpdate({$set:{tags:sparse}}),/ACCESSOR_INVALID/);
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
