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
