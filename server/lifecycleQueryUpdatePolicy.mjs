const DATA_RIGHTS_FIELDS = new Set(["status","reviewedBy","reviewedAt","approvedBy","approvedAt","completedAt"]);
const LEGAL_HOLD_FIELDS = new Set(["active","releasedBy","releasedAt","releaseReason"]);

function isPlain(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
function inspect(value, protectedFields, seen) {
  if (Array.isArray(value)) {
    if (seen.has(value)) throw new TypeError("LIFECYCLE_UPDATE_CYCLE_INVALID");
    seen.add(value);
    for (let i=0;i<value.length;i+=1) {
      const d=Object.getOwnPropertyDescriptor(value,String(i));
      if (!d || !Object.hasOwn(d,"value") || !d.enumerable) throw new TypeError("LIFECYCLE_UPDATE_ACCESSOR_INVALID");
      inspect(d.value,protectedFields,seen);
    }
    seen.delete(value);
    return;
  }
  if (!isPlain(value)) return;
  if (seen.has(value)) throw new TypeError("LIFECYCLE_UPDATE_CYCLE_INVALID");
  seen.add(value);
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== "string") throw new TypeError("LIFECYCLE_UPDATE_SYMBOL_KEY_INVALID");
    const d=Object.getOwnPropertyDescriptor(value,key);
    if (!d || !Object.hasOwn(d,"value") || !d.enumerable) throw new TypeError("LIFECYCLE_UPDATE_ACCESSOR_INVALID");
    const path=key.split(".");
    if (path.some(part=>protectedFields.has(part))) throw new Error("LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE");
    if (key === "$rename" && isPlain(d.value)) {
      for (const destinationKey of Reflect.ownKeys(d.value)) {
        const destination = Object.getOwnPropertyDescriptor(d.value, destinationKey);
        if (!destination || !Object.hasOwn(destination, "value") || !destination.enumerable) throw new TypeError("LIFECYCLE_UPDATE_ACCESSOR_INVALID");
        if (typeof destination.value === "string" && destination.value.split(".").some(part => protectedFields.has(part))) {
          throw new Error("LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE");
        }
      }
    }
    inspect(d.value,protectedFields,seen);
  }
  seen.delete(value);
}

/**
 * Lifecycle invariants are enforced by document validation. Mongoose query
 * updates do not execute document validation hooks, so reject query mutations
 * of protected lifecycle fields until an authenticated service uses load/mutate/save.
 */
export function assertNoDataRightsLifecycleQueryUpdate(update) {
  if (!isPlain(update)) throw new TypeError("DATA_RIGHTS_QUERY_UPDATE_INVALID");
  inspect(update,DATA_RIGHTS_FIELDS,new WeakSet());
  return true;
}
export function assertNoLegalHoldLifecycleQueryUpdate(update) {
  if (!isPlain(update)) throw new TypeError("LEGAL_HOLD_QUERY_UPDATE_INVALID");
  inspect(update,LEGAL_HOLD_FIELDS,new WeakSet());
  return true;
}
