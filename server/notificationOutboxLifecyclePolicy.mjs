const PROTECTED = new Set(["emailStatus","emailAttempts","emailLastAttemptAt","emailLeaseToken","emailSentAt","emailNextAttemptAt","emailErrorCode"]);
const STATUSES = new Set(["pending","processing","sent","skipped","failed"]);
function plain(value){if(!value||typeof value!=="object"||Array.isArray(value))return false;const p=Object.getPrototypeOf(value);return p===Object.prototype||p===null;}
function inspect(value,seen){
 if(Array.isArray(value)){if(seen.has(value))throw new TypeError("OUTBOX_UPDATE_CYCLE_INVALID");seen.add(value);for(let i=0;i<value.length;i++){const d=Object.getOwnPropertyDescriptor(value,String(i));if(!d||!Object.hasOwn(d,"value")||!d.enumerable)throw new TypeError("OUTBOX_UPDATE_ACCESSOR_INVALID");inspect(d.value,seen);}seen.delete(value);return;}
 if(!plain(value))return;
 if(seen.has(value))throw new TypeError("OUTBOX_UPDATE_CYCLE_INVALID");seen.add(value);
 for(const key of Reflect.ownKeys(value)){if(typeof key!=="string")throw new TypeError("OUTBOX_UPDATE_SYMBOL_KEY_INVALID");const d=Object.getOwnPropertyDescriptor(value,key);if(!d||!Object.hasOwn(d,"value")||!d.enumerable)throw new TypeError("OUTBOX_UPDATE_ACCESSOR_INVALID");if(key.split(".").some(part=>PROTECTED.has(part)))throw new Error("NOTIFICATION_OUTBOX_LIFECYCLE_QUERY_UPDATE_FORBIDDEN");if(key==="$rename"&&plain(d.value)){for(const dest of Reflect.ownKeys(d.value)){const dd=Object.getOwnPropertyDescriptor(d.value,dest);if(!dd||!Object.hasOwn(dd,"value")||!dd.enumerable)throw new TypeError("OUTBOX_UPDATE_ACCESSOR_INVALID");if(typeof dd.value==="string"&&dd.value.split(".").some(part=>PROTECTED.has(part)))throw new Error("NOTIFICATION_OUTBOX_LIFECYCLE_QUERY_UPDATE_FORBIDDEN");}}inspect(d.value,seen);}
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
export function assertNoNotificationOutboxLifecycleQueryUpdate(update){if(!plain(update))throw new TypeError("NOTIFICATION_OUTBOX_QUERY_UPDATE_INVALID");inspect(update,new WeakSet());return true;}
