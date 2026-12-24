import test from "node:test";
import assert from "node:assert/strict";
import { assertNoDataRightsLifecycleQueryUpdate, assertNoLegalHoldLifecycleQueryUpdate } from "./lifecycleQueryUpdatePolicy.mjs";

test("allows unrelated data-rights metadata updates",()=>{
 assert.equal(assertNoDataRightsLifecycleQueryUpdate({$set:{reason:"member request",resolutionNote:"review pending"}}),true);
});
test("blocks direct and dotted data-rights lifecycle mutations across operators",()=>{
 for(const update of [{$set:{status:"approved"}},{$unset:{reviewedBy:1}},{$inc:{completedAt:1}},{$set:{"approval.approvedBy":"staff"}},{$rename:{note:"approvedAt"}}]){
  assert.throws(()=>assertNoDataRightsLifecycleQueryUpdate(update),/LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/);
 }
});
test("allows unrelated legal-hold metadata updates",()=>{
 assert.equal(assertNoLegalHoldLifecycleQueryUpdate({$set:{authorityReference:"court-order-123"}}),true);
});
test("blocks legal-hold activation and release mutations",()=>{
 for(const update of [{$set:{active:false}},{$set:{releasedBy:"staff"}},{$unset:{releasedAt:1}},{$set:{"releaseReason.text":"approved"}}]){
  assert.throws(()=>assertNoLegalHoldLifecycleQueryUpdate(update),/LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/);
 }
});
test("rejects malformed, inherited, accessor-backed and cyclic updates",()=>{
 assert.throws(()=>assertNoDataRightsLifecycleQueryUpdate([]),/DATA_RIGHTS_QUERY_UPDATE_INVALID/);
 const inherited=Object.assign(Object.create({$set:{status:"approved"}}),{$set:{reason:"x"}});
 assert.throws(()=>assertNoDataRightsLifecycleQueryUpdate(inherited),/DATA_RIGHTS_QUERY_UPDATE_INVALID/);
 const accessor={};Object.defineProperty(accessor,"$set",{enumerable:true,get(){throw new Error("getter executed");}});
 assert.throws(()=>assertNoDataRightsLifecycleQueryUpdate(accessor),/LIFECYCLE_UPDATE_ACCESSOR_INVALID/);
 const cyclic={};cyclic.self=cyclic;
 assert.throws(()=>assertNoDataRightsLifecycleQueryUpdate(cyclic),/LIFECYCLE_UPDATE_CYCLE_INVALID/);
});
