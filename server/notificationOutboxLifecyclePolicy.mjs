const PROTECTED = new Set(["emailStatus","emailAttempts","emailLastAttemptAt","emailLeaseToken","emailLeaseExpiresAt","emailSentAt","emailNextAttemptAt","emailErrorCode"]);
const STATUSES = new Set(["pending","processing","sent","skipped","failed"]);
const MAX_ATTEMPTS = 100;
function plain(value){
 if(!value||typeof value!=="object"||Array.isArray(value))return false;
 const proto=Object.getPrototypeOf(value);
 return proto===Object.prototype||proto===null;
}
function readLifecycleValue(record,key){
 const descriptor=Object.getOwnPropertyDescriptor(record,key);
 if(!descriptor||!Object.hasOwn(descriptor,"value")||!descriptor.enumerable)throw new TypeError(`NOTIFICATION_OUTBOX_LIFECYCLE_FIELD_INVALID:${key}`);
 return descriptor.value;
}
function readOptionalLifecycleValue(record,key){
 const descriptor=Object.getOwnPropertyDescriptor(record,key);
 if(!descriptor)return undefined;
 if(!Object.hasOwn(descriptor,"value")||!descriptor.enumerable)throw new TypeError(`NOTIFICATION_OUTBOX_LIFECYCLE_FIELD_INVALID:${key}`);
 return descriptor.value;
}
function hasControlCharacters(value) {
 for (const character of value) {
  const code = character.codePointAt(0);
  if (code <= 31 || code === 127) return true;
 }
 return false;
}
function isValidDateValue(value){
 try{return Number.isFinite(Date.prototype.getTime.call(value));}catch{return false;}
}
function isValidOptionalDate(value){
 if(value==null)return true;
 return isValidDateValue(value);
}
function inspect(value,seen){
 if(value===null||typeof value!=="object")return;
 // Use the intrinsic Date brand check instead of instanceof: a Proxy around
 // a Date (especially a revoked Proxy) can throw during prototype inspection.
 let dateMilliseconds;
 let isDate = false;
 try {
  dateMilliseconds = Date.prototype.getTime.call(value);
  isDate = true;
 } catch {}
 if(isDate){
  if(!Number.isFinite(dateMilliseconds))throw new TypeError("OUTBOX_UPDATE_DATE_INVALID");
  return;
 }
 if(seen.has(value))throw new TypeError("OUTBOX_UPDATE_CYCLE_INVALID");
 seen.add(value);
 if(Array.isArray(value)){
  if(Object.getPrototypeOf(value)!==Array.prototype)throw new TypeError("OUTBOX_UPDATE_ARRAY_INVALID");
  const lengthDescriptor=Object.getOwnPropertyDescriptor(value,"length");
  if(!lengthDescriptor||!Object.hasOwn(lengthDescriptor,"value")||
     !Number.isSafeInteger(lengthDescriptor.value)||lengthDescriptor.value<0)throw new TypeError("OUTBOX_UPDATE_ARRAY_INVALID");
  const length=lengthDescriptor.value;
  const keys=Reflect.ownKeys(value);
  if(keys.length!==length+1)throw new TypeError("OUTBOX_UPDATE_ARRAY_INVALID");
  for(const key of keys){
   if(key==="length")continue;
   if(typeof key!=="string"||!/^(0|[1-9]\d*)$/.test(key)||Number(key)>=length)throw new TypeError("OUTBOX_UPDATE_ARRAY_INVALID");
  }
  for(let i=0;i<length;i++){
   const descriptor=Object.getOwnPropertyDescriptor(value,String(i));
   if(!descriptor||!Object.hasOwn(descriptor,"value")||!descriptor.enumerable)throw new TypeError("OUTBOX_UPDATE_ACCESSOR_INVALID");
   inspect(descriptor.value,seen);
  }
  seen.delete(value);return;
 }
if(!plain(value))throw new TypeError("OUTBOX_UPDATE_OBJECT_INVALID");
 for(const key of Reflect.ownKeys(value)){
  if(typeof key!=="string")throw new TypeError("OUTBOX_UPDATE_SYMBOL_KEY_INVALID");
  const descriptor=Object.getOwnPropertyDescriptor(value,key);
  if(!descriptor||!Object.hasOwn(descriptor,"value")||!descriptor.enumerable)throw new TypeError("OUTBOX_UPDATE_ACCESSOR_INVALID");
  if(key.split(".").some(part=>PROTECTED.has(part)))throw new Error("NOTIFICATION_OUTBOX_LIFECYCLE_QUERY_UPDATE_FORBIDDEN");
  if(key==="$rename"){
   if(!plain(descriptor.value))throw new TypeError("OUTBOX_RENAME_MAP_INVALID");
   for(const destination of Reflect.ownKeys(descriptor.value)){
    if(typeof destination!=="string")throw new TypeError("OUTBOX_RENAME_MAP_INVALID");
    const target=Object.getOwnPropertyDescriptor(descriptor.value,destination);
    if(!target||!Object.hasOwn(target,"value")||!target.enumerable)throw new TypeError("OUTBOX_UPDATE_ACCESSOR_INVALID");
    if(typeof target.value!=="string")throw new TypeError("OUTBOX_RENAME_DESTINATION_INVALID");
    if(target.value.split(".").some(part=>PROTECTED.has(part)))throw new Error("NOTIFICATION_OUTBOX_LIFECYCLE_QUERY_UPDATE_FORBIDDEN");
   }
  }
  inspect(descriptor.value,seen);
 }
 seen.delete(value);
}
export function assertNotificationOutboxLifecycle(record){
 try {
 if(!plain(record))throw new TypeError("NOTIFICATION_OUTBOX_LIFECYCLE_RECORD_INVALID");
 const status=readLifecycleValue(record,"emailStatus");
 const attempts=readLifecycleValue(record,"emailAttempts");
 const leaseToken=readLifecycleValue(record,"emailLeaseToken");
 const sentAt=readLifecycleValue(record,"emailSentAt");
 const leaseExpiresAt=readOptionalLifecycleValue(record,"emailLeaseExpiresAt");
 const errorCode=readLifecycleValue(record,"emailErrorCode");
 const lastAttemptAt=readOptionalLifecycleValue(record,"emailLastAttemptAt");
 const nextAttemptAt=readOptionalLifecycleValue(record,"emailNextAttemptAt");
 if(!isValidOptionalDate(lastAttemptAt))throw new Error("NOTIFICATION_OUTBOX_LAST_ATTEMPT_DATE_INVALID");
 if(!isValidOptionalDate(nextAttemptAt))throw new Error("NOTIFICATION_OUTBOX_NEXT_ATTEMPT_DATE_INVALID");
 if(!isValidOptionalDate(leaseExpiresAt))throw new Error("NOTIFICATION_OUTBOX_LEASE_EXPIRY_DATE_INVALID");
 if(!STATUSES.has(status))throw new Error("NOTIFICATION_OUTBOX_STATUS_INVALID");
 if(!Number.isSafeInteger(attempts)||attempts<0||attempts>MAX_ATTEMPTS)throw new Error("NOTIFICATION_OUTBOX_ATTEMPTS_INVALID");
 const lease=typeof leaseToken==="string"&&leaseToken.length>0;
 if(status==="processing"&&!lease)throw new Error("NOTIFICATION_OUTBOX_PROCESSING_REQUIRES_LEASE");
 if(status==="processing"&&!isValidDateValue(leaseExpiresAt))throw new Error("NOTIFICATION_OUTBOX_PROCESSING_REQUIRES_LEASE_EXPIRY");
 if(lease&& (leaseToken.length>64||leaseToken.trim()!==leaseToken||hasControlCharacters(leaseToken)))throw new Error("NOTIFICATION_OUTBOX_LEASE_TOKEN_INVALID");
 if(status!=="processing"&&lease)throw new Error("NOTIFICATION_OUTBOX_LEASE_ONLY_ALLOWED_WHILE_PROCESSING");
 if(status!=="processing"&&leaseExpiresAt!=null)throw new Error("NOTIFICATION_OUTBOX_LEASE_EXPIRY_ONLY_ALLOWED_WHILE_PROCESSING");
 if(status==="sent"&&!isValidDateValue(sentAt))throw new Error("NOTIFICATION_OUTBOX_SENT_REQUIRES_TIMESTAMP");
 if(status!=="sent"&&sentAt!=null)throw new Error("NOTIFICATION_OUTBOX_SENT_TIMESTAMP_CONTRADICTS_STATUS");
 if(status==="failed"&&!(typeof errorCode==="string"&&errorCode.trim()))throw new Error("NOTIFICATION_OUTBOX_FAILED_REQUIRES_ERROR_CODE");
 if(errorCode!=null&&(typeof errorCode!=="string"||errorCode.length>80||errorCode.trim()!==errorCode||hasControlCharacters(errorCode)))throw new Error("NOTIFICATION_OUTBOX_ERROR_CODE_INVALID");
 if(status!=="failed"&&errorCode!=null)throw new Error("NOTIFICATION_OUTBOX_ERROR_CODE_CONTRADICTS_STATUS");
 return true;
 } catch (error) {
  if (error instanceof Error && /^NOTIFICATION_OUTBOX_/.test(error.message)) throw error;
  throw new TypeError("NOTIFICATION_OUTBOX_LIFECYCLE_RECORD_INVALID");
 }
}
export function assertNoNotificationOutboxLifecycleQueryUpdate(update){
 try {
  if(!plain(update))throw new TypeError("NOTIFICATION_OUTBOX_QUERY_UPDATE_INVALID");
  inspect(update,new WeakSet());return true;
 } catch (error) {
  if (error instanceof Error &&
      (/^(?:OUTBOX_UPDATE_|OUTBOX_RENAME_|NOTIFICATION_OUTBOX_QUERY_UPDATE_INVALID|NOTIFICATION_OUTBOX_LIFECYCLE_QUERY_UPDATE_FORBIDDEN)/).test(error.message)) {
   throw error;
  }
  throw new TypeError("OUTBOX_UPDATE_OBJECT_INVALID");
 }
}
