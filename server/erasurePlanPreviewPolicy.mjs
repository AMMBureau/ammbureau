const EXECUTION_FIELDS = new Set(["status","executorAvailable","retentionAutomationAvailable","backupPropagationAvailable","receiptGenerationAvailable","policyApproved","executedAt","executionReceipt","approvals"]);
function plain(v){if(!v||typeof v!=="object"||Array.isArray(v))return false;const p=Object.getPrototypeOf(v);return p===Object.prototype||p===null;}
export function assertErasurePlanPreviewOnly(record){
 if(!plain(record))throw new TypeError("ERASURE_PLAN_RECORD_INVALID");
 for(const key of ["executorAvailable","retentionAutomationAvailable","backupPropagationAvailable","receiptGenerationAvailable","policyApproved"]){
  if(record[key]!==false)throw new Error("ERASURE_PLAN_EXECUTION_NOT_IMPLEMENTED");
 }
 if(record.executedAt!=null||record.executionReceipt!=null)throw new Error("ERASURE_PLAN_EXECUTION_EVIDENCE_FORBIDDEN");
 if(!["preview_only","blocked_by_hold","policy_blocked","approved_not_executable"].includes(record.status))throw new Error("ERASURE_PLAN_STATUS_INVALID");
 if(record.status==="approved_not_executable"&&record.policyApproved!==false)throw new Error("ERASURE_PLAN_APPROVAL_CANNOT_ENABLE_EXECUTION");
 if(record.approvals!=null&&!Array.isArray(record.approvals))throw new TypeError("ERASURE_PLAN_APPROVALS_INVALID");
 if(Array.isArray(record.approvals)){
  for(const approval of record.approvals){
   if(!plain(approval)||typeof approval.approverId!=="string"||!approval.approverId.trim()||!(approval.approvedAt instanceof Date)||Number.isNaN(approval.approvedAt.getTime()))throw new Error("ERASURE_PLAN_APPROVAL_EVIDENCE_INVALID");
  }
 }
 return true;
}
export function assertNoErasurePlanExecutionQueryUpdate(update){
 if(!plain(update))throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_INVALID");
 const seen=new WeakSet();
 function inspect(v){
  if(!v||typeof v!=="object")return;
  if(v instanceof Date)return;
  if(seen.has(v))throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_CYCLE");
  seen.add(v);
  if(Array.isArray(v)){
   if(Object.getPrototypeOf(v)!==Array.prototype)throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_ARRAY_INVALID");
   const keys=Reflect.ownKeys(v);
   if(keys.some(k=>k!=="length"&&(typeof k!=="string"||!/^(0|[1-9]\\d*)$/.test(k))))throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_ARRAY_INVALID");
   for(let i=0;i<v.length;i++){const d=Object.getOwnPropertyDescriptor(v,String(i));if(!d||!Object.hasOwn(d,"value")||!d.enumerable)throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_ACCESSOR_INVALID");inspect(d.value);}
   seen.delete(v);return;
  }
  if(!plain(v))throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_OBJECT_INVALID");
  for(const key of Reflect.ownKeys(v)){
   if(typeof key!=="string")throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_KEY_INVALID");
   const d=Object.getOwnPropertyDescriptor(v,key);
   if(!d||!Object.hasOwn(d,"value")||!d.enumerable)throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_ACCESSOR_INVALID");
   if(key.split(".").some(part=>EXECUTION_FIELDS.has(part)))throw new Error("ERASURE_PLAN_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE");
   if(key==="$rename"&&plain(d.value))for(const dest of Reflect.ownKeys(d.value)){const dd=Object.getOwnPropertyDescriptor(d.value,dest);if(!dd||!Object.hasOwn(dd,"value")||!dd.enumerable)throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_ACCESSOR_INVALID");if(typeof dd.value==="string"&&dd.value.split(".").some(part=>EXECUTION_FIELDS.has(part)))throw new Error("ERASURE_PLAN_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE");}
   inspect(d.value);
  }
  seen.delete(v);
 }
 inspect(update);return true;
}
