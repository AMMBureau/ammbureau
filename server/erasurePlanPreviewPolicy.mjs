const MAX_ERASURE_PLAN_APPROVALS = 50;
const EXECUTION_FIELDS = new Set(["status","executorAvailable","retentionAutomationAvailable","backupPropagationAvailable","receiptGenerationAvailable","policyApproved","executedAt","executionReceipt","approvals"]);
function isArray(value){try{return Array.isArray(value);}catch{return false;}}
function isDate(value){try{Date.prototype.getTime.call(value);return true;}catch{return false;}}
function plain(v){
 try{
  if(!v||typeof v!=="object"||isArray(v))return false;
  const p=Object.getPrototypeOf(v);
  return p===Object.prototype||p===null;
 }catch{return false;}
}
function safeArrayShape(value){
 try{
  if(!isArray(value)||Object.getPrototypeOf(value)!==Array.prototype)return null;
  const lengthDescriptor=Object.getOwnPropertyDescriptor(value,"length");
  if(!lengthDescriptor||!Object.hasOwn(lengthDescriptor,"value")||
     !Number.isSafeInteger(lengthDescriptor.value)||lengthDescriptor.value<0)return null;
  const length=lengthDescriptor.value;
  const keys=Reflect.ownKeys(value);
  if(keys.length!==length+1||!keys.includes("length")||
     !keys.every(key=>key==="length"||(typeof key==="string"&&/^(0|[1-9]\d*)$/.test(key)&&Number(key)<length)))return null;
  return {length};
 }catch{return null;}
}
function ownKeys(value,code){try{return Reflect.ownKeys(value);}catch{throw new TypeError(code);}}
function descriptor(record,key,code){try{return Object.getOwnPropertyDescriptor(record,key);}catch{throw new TypeError(code);}}
function assertOnlyKeys(record, allowed, code) {
 for (const key of ownKeys(record, code)) {
  if (typeof key !== "string" || !allowed.has(key)) throw new TypeError(code);
 }
}
function readData(record,key,errorCode="ERASURE_PLAN_FIELD_INVALID"){
 const descriptorValue=descriptor(record,key,`${errorCode}:${key}`);
 if(!descriptorValue)return undefined;
 if(!Object.hasOwn(descriptorValue,"value")||!descriptorValue.enumerable)throw new TypeError(`${errorCode}:${key}`);
 return descriptorValue.value;
}
function validDate(value){if(!isDate(value))return false;try{return Number.isFinite(Date.prototype.getTime.call(value));}catch{return false;}}
function validIdentity(value) {
 if (typeof value !== "string" || value.length === 0 || value.length > 128 || value.trim() !== value) return false;
 for (const character of value) {
  const code = character.codePointAt(0);
  if (code <= 31 || code === 127) return false;
 }
 return true;
}
export function assertErasurePlanPreviewOnly(record){
 if(!plain(record))throw new TypeError("ERASURE_PLAN_RECORD_INVALID");
 assertOnlyKeys(record, EXECUTION_FIELDS, "ERASURE_PLAN_RECORD_FIELDS_INVALID");
 const status=readData(record,"status");
 for(const key of ["executorAvailable","retentionAutomationAvailable","backupPropagationAvailable","receiptGenerationAvailable","policyApproved"]){if(readData(record,key)!==false)throw new Error("ERASURE_PLAN_EXECUTION_NOT_IMPLEMENTED");}
 if(readData(record,"executedAt")!=null||readData(record,"executionReceipt")!=null)throw new Error("ERASURE_PLAN_EXECUTION_EVIDENCE_FORBIDDEN");
 if(!["preview_only","blocked_by_hold","policy_blocked","approved_not_executable"].includes(status))throw new Error("ERASURE_PLAN_STATUS_INVALID");
 if(status==="approved_not_executable"&&readData(record,"policyApproved")!==false)throw new Error("ERASURE_PLAN_APPROVAL_CANNOT_ENABLE_EXECUTION");
 const approvals=readData(record,"approvals");
 if(approvals!=null&&!isArray(approvals))throw new TypeError("ERASURE_PLAN_APPROVALS_INVALID");
 if(isArray(approvals)){
  const shape=safeArrayShape(approvals);
  if(!shape)throw new TypeError("ERASURE_PLAN_APPROVALS_ARRAY_INVALID");
  if(shape.length>MAX_ERASURE_PLAN_APPROVALS)throw new TypeError("ERASURE_PLAN_APPROVALS_LIMIT_EXCEEDED");
  for(let index=0;index<shape.length;index++){
   const entry=descriptor(approvals,String(index),"ERASURE_PLAN_APPROVALS_ARRAY_ENTRY_INVALID");
   if(!entry||!Object.hasOwn(entry,"value")||!entry.enumerable)throw new TypeError("ERASURE_PLAN_APPROVALS_ARRAY_ENTRY_INVALID");
   const approval=entry.value;
   if(!plain(approval))throw new Error("ERASURE_PLAN_APPROVAL_EVIDENCE_INVALID");
   assertOnlyKeys(approval, new Set(["approverId", "approvedAt"]), "ERASURE_PLAN_APPROVAL_FIELDS_INVALID");
   const approverId=readData(approval,"approverId","ERASURE_PLAN_APPROVAL_FIELD_INVALID");
   const approvedAt=readData(approval,"approvedAt","ERASURE_PLAN_APPROVAL_FIELD_INVALID");
   if(!validIdentity(approverId)||!validDate(approvedAt))throw new Error("ERASURE_PLAN_APPROVAL_EVIDENCE_INVALID");
  }
 }
 return true;
}
export function assertNoErasurePlanExecutionQueryUpdate(update){
 if(!plain(update))throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_INVALID");
 const seen=new WeakSet();
 function inspect(v){
  if(!v||typeof v!=="object")return;
  if(isDate(v))return;
  if(seen.has(v))throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_CYCLE");
  seen.add(v);
  if(isArray(v)){
   const shape=safeArrayShape(v);
   if(!shape)throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_ARRAY_INVALID");
   for(let i=0;i<shape.length;i++){const d=descriptor(v,String(i),"ERASURE_PLAN_QUERY_UPDATE_ACCESSOR_INVALID");if(!d||!Object.hasOwn(d,"value")||!d.enumerable)throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_ACCESSOR_INVALID");inspect(d.value);}
   seen.delete(v);return;
  }
  if(!plain(v))throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_OBJECT_INVALID");
  for(const key of ownKeys(v,"ERASURE_PLAN_QUERY_UPDATE_OBJECT_INVALID")){
   if(typeof key!=="string")throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_KEY_INVALID");
   const d=descriptor(v,key,"ERASURE_PLAN_QUERY_UPDATE_ACCESSOR_INVALID");
   if(!d||!Object.hasOwn(d,"value")||!d.enumerable)throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_ACCESSOR_INVALID");
   if(key.split(".").some(part=>EXECUTION_FIELDS.has(part)))throw new Error("ERASURE_PLAN_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE");
   if(key==="$rename"&&plain(d.value))for(const dest of ownKeys(d.value,"ERASURE_PLAN_QUERY_UPDATE_ACCESSOR_INVALID")){const dd=descriptor(d.value,dest,"ERASURE_PLAN_QUERY_UPDATE_ACCESSOR_INVALID");if(!dd||!Object.hasOwn(dd,"value")||!dd.enumerable)throw new TypeError("ERASURE_PLAN_QUERY_UPDATE_ACCESSOR_INVALID");if(typeof dd.value==="string"&&dd.value.split(".").some(part=>EXECUTION_FIELDS.has(part)))throw new Error("ERASURE_PLAN_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE");}
   inspect(d.value);
  }
  seen.delete(v);
 }
 inspect(update);return true;
}
