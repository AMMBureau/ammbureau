const FIELDS = Object.freeze(["active","createdAt","expiresAt","releasedBy","releasedAt","releaseReason"]);
function value(record,key){const d=Object.getOwnPropertyDescriptor(record,key);if(!d||!Object.hasOwn(d,"value")||!d.enumerable)throw new TypeError(`ERASURE_HOLD_FIELD_INVALID:${key}`);return d.value;}
function validDate(v){return v instanceof Date&&Number.isFinite(v.getTime());}
function present(v){return v!==undefined&&v!==null;}
export function assertErasureLegalHoldLifecycle(record){
 if(!record||typeof record!=="object"||Array.isArray(record))throw new TypeError("ERASURE_HOLD_RECORD_REQUIRED");
 const p=Object.getPrototypeOf(record);if(p!==Object.prototype&&p!==null)throw new TypeError("ERASURE_HOLD_RECORD_MUST_BE_PLAIN");
 if(Reflect.ownKeys(record).some(k=>typeof k!=="string"||!FIELDS.includes(k)))throw new TypeError("ERASURE_HOLD_FIELDS_INVALID");
 const s=Object.create(null);for(const k of FIELDS)s[k]=Object.hasOwn(record,k)?value(record,k):undefined;
 if(typeof s.active!=="boolean")throw new TypeError("ERASURE_HOLD_ACTIVE_FLAG_INVALID");
 if(present(s.createdAt)&&!validDate(s.createdAt))throw new TypeError("ERASURE_HOLD_CREATED_AT_INVALID");
 if(present(s.expiresAt)&&!validDate(s.expiresAt))throw new TypeError("ERASURE_HOLD_EXPIRY_INVALID");
 if(present(s.expiresAt)&&present(s.createdAt)&&s.expiresAt<s.createdAt)throw new Error("ERASURE_HOLD_EXPIRY_PRECEDES_CREATION");
 const parts=[present(s.releasedBy),present(s.releasedAt),present(s.releaseReason)];
 if(s.active&&parts.some(Boolean))throw new Error("ACTIVE_ERASURE_HOLD_CANNOT_HAVE_RELEASE_EVIDENCE");
 if(!s.active&&!parts.every(Boolean))throw new Error("RELEASED_ERASURE_HOLD_REQUIRES_COMPLETE_EVIDENCE");
 if(!s.active){
  if(typeof s.releasedBy!=="string"||!s.releasedBy||s.releasedBy.trim()!==s.releasedBy)throw new TypeError("ERASURE_HOLD_RELEASE_ACTOR_INVALID");
  if(!validDate(s.releasedAt))throw new TypeError("ERASURE_HOLD_RELEASE_TIME_INVALID");
  if(typeof s.releaseReason!=="string"||s.releaseReason.trim()!==s.releaseReason||s.releaseReason.length<10||s.releaseReason.length>1000)throw new TypeError("ERASURE_HOLD_RELEASE_REASON_INVALID");
  if(present(s.createdAt)&&s.releasedAt<s.createdAt)throw new Error("ERASURE_HOLD_RELEASE_PRECEDES_CREATION");
 }
 return true;
}
