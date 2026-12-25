const EXECUTION_FIELDS = new Set(["status","executorAvailable","retentionAutomationAvailable","backupPropagationAvailable","receiptGenerationAvailable","policyApproved","executedAt","executionReceipt","approvals"]);
function plain(v){
 try{
  if(!v||typeof v!=="object"||Array.isArray(v))return false;
  const p=Object.getPrototypeOf(v);
  if(p!==Object.prototype&&p!==null)return false;
  for(const key of Reflect.ownKeys(v)){
   const d=Object.getOwnPropertyDescriptor(v,key);
   if(!d||!Object.hasOwn(d,"value")||!d.enumerable)return false;
  }
  return true;
 }catch{return false;}
}
function safeDenseArray(value){
 try{
  if(!Array.isArray(value)||Object.getPrototypeOf(value)!==Array.prototype)return false;
  const keys=Reflect.ownKeys(value);
  if(keys.length!==value.length+1||!keys.includes("length"))return false;
  for(let i=0;i<value.length;i++){
   const d=Object.getOwnPropertyDescriptor(value,String(i));
   if(!d||!Object.hasOwn(d,"value")||!d.enumerable)return false;
  }
  return true;
 }catch{return false;}
}
function readData(record,key,errorCode="ERASURE_PLAN_FIELD_INVALID"){
 const descriptor=Object.getOwnPropertyDescriptor(record,key);
 if(!descriptor)return undefined;
 if(!Object.hasOwn(descriptor,"value")||!descriptor.enumerable)throw new TypeError(`${errorCode}:${key}`);
 return descriptor.value;
}
function validDate(value){
 if(!(value instanceof Date))return false;
 try{return Number.isFinite(Date.prototype.getTime.call(value));}catch{return false;}
}
export function assertErasurePlanPreviewOnly(record){
 if(!plain(record))throw new TypeError("ERASURE_PLAN_RECORD_INVALID");
 const status=readData(record,"status");
 for(const key of ["executorAvailable","retentionAutomationAvailable","backupPropagationAvailable","receiptGenerationAvailable","policyApproved"]){
  if(readData(record,key)!==false)throw new Error("ERASURE_PLAN_EXECUTION_NOT_IMPLEMENTED");
 }
 if(readData(record,"executedAt")!=null||readData(record,"executionReceipt")!=null)throw new Error("ERASURE_PLAN_EXECUTION_EVIDENCE_FORBIDDEN");
 if(!["preview_only","blocked_by_hold","policy_blocked","approved_not_executable"].includes(status))throw new Error("ERASURE_PLAN_STATUS_INVALID");
 if(status==="approved_not_executable"&&readData(record,"policyApproved")!==false)throw new Error("ERASURE_PLAN_APPROVAL_CANNOT_ENABLE_EXECUTION");
 const approvals=readData(record,"approvals");
 if(approvals!=null&&!Array.isArray(approvals))throw new TypeError("ERASURE_PLAN_APPROVALS_INVALID");
 if(Array.isArray(approvals)){
  if(!safeDenseArray(approvals))throw new TypeError("ERASURE_PLAN_APPROVALS_ARRAY_INVALID");
  for(let index=0;index<approvals.length;index++){
   const entry=Object.getOwnPropertyDescriptor(approvals,String(index));
   const approval=entry.value;
   if(!plain(approval))throw new Error("ERASURE_PLAN_APPROVAL_EVIDENCE_INVALID");
   const approverId=readData(approval,"approverId","ERASURE_PLAN_APPROVAL_FIELD_INVALID");
   const approvedAt=readData(approval,"approvedAt","ERASURE_PLAN_APPROVAL_FIELD_INVALID");
   if(typeof approverId!=="string"||!approverId.trim()||!validDate(approvedAt))throw new Error("ERASURE_PLAN_APPROVAL_EVIDENCE_INVALID");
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
   if(!safeDenseArray(v))throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_ARRAY_INVALID");
   for(let i=0;i<v.length;i++){const d=Object.getOwnPropertyDescriptor(v,String(i));inspect(d.value);}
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
