const PROTECTED = new Set(["emailStatus","emailAttempts","emailLastAttemptAt","emailLeaseToken","emailSentAt","emailNextAttemptAt","emailErrorCode"]);
const STATUSES = new Set(["pending","processing","sent","skipped","failed"]);
function plain(value){
 if(!value||typeof value!=="object"||Array.isArray(value))return false;
 const proto=Object.getPrototypeOf(value);
 return proto===Object.prototype||proto===null;
}
function inspect(value,seen){
 if(value===null||typeof value!=="object")return;
 if(value instanceof Date){
  if(Number.isNaN(value.getTime()))throw new TypeError("OUTBOX_UPDATE_DATE_INVALID");
  return;
 }
 if(seen.has(value))throw new TypeError("OUTBOX_UPDATE_CYCLE_INVALID");
 seen.add(value);
 if(Array.isArray(value)){
  if(Object.getPrototypeOf(value)!==Array.prototype)throw new TypeError("OUTBOX_UPDATE_ARRAY_INVALID");
  for(const key of Reflect.ownKeys(value)){
   if(key==="length")continue;
   if(typeof key!=="string"||!/^(0|[1-9]\\d*)$/.test(key))throw new TypeError("OUTBOX_UPDATE_ARRAY_INVALID");
  }
  for(let i=0;i<value.length;i++){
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
  if(key==="$rename"&&plain(descriptor.value)){
   for(const destination of Reflect.ownKeys(descriptor.value)){
    const target=Object.getOwnPropertyDescriptor(descriptor.value,destination);
    if(!target||!Object.hasOwn(target,"value")||!target.enumerable)throw new TypeError("OUTBOX_UPDATE_ACCESSOR_INVALID");
    if(typeof target.value==="string"&&target.value.split(".").some(part=>PROTECTED.has(part)))throw new Error("NOTIFICATION_OUTBOX_LIFECYCLE_QUERY_UPDATE_FORBIDDEN");
   }
  }
  inspect(descriptor.value,seen);
 }
 seen.delete(value);
}
export function assertNotificationOutboxLifecycle(record){
 if(!plain(record))throw new TypeError("NOTIFICATION_OUTBOX_LIFECYCLE_RECORD_INVALID");
 const status=record.emailStatus;
 if(!STATUSES.has(status))throw new Error("NOTIFICATION_OUTBOX_STATUS_INVALID");
 if(!Number.isSafeInteger(record.emailAttempts)||record.emailAttempts<0)throw new Error("NOTIFICATION_OUTBOX_ATTEMPTS_INVALID");
 const lease=typeof record.emailLeaseToken==="string"&&record.emailLeaseToken.length>0;
 if(status==="processing"&&!lease)throw new Error("NOTIFICATION_OUTBOX_PROCESSING_REQUIRES_LEASE");
 if(status!=="processing"&&lease)throw new Error("NOTIFICATION_OUTBOX_LEASE_ONLY_ALLOWED_WHILE_PROCESSING");
 if(status==="sent"&&!(record.emailSentAt instanceof Date&&!Number.isNaN(record.emailSentAt.getTime())))throw new Error("NOTIFICATION_OUTBOX_SENT_REQUIRES_TIMESTAMP");
 if(status!=="sent"&&record.emailSentAt!=null)throw new Error("NOTIFICATION_OUTBOX_SENT_TIMESTAMP_CONTRADICTS_STATUS");
 if(status==="failed"&&!(typeof record.emailErrorCode==="string"&&record.emailErrorCode.trim()))throw new Error("NOTIFICATION_OUTBOX_FAILED_REQUIRES_ERROR_CODE");
 if(status!=="failed"&&record.emailErrorCode!=null)throw new Error("NOTIFICATION_OUTBOX_ERROR_CODE_CONTRADICTS_STATUS");
 return true;
}
export function assertNoNotificationOutboxLifecycleQueryUpdate(update){
 if(!plain(update))throw new TypeError("NOTIFICATION_OUTBOX_QUERY_UPDATE_INVALID");
 inspect(update,new WeakSet());return true;
}
