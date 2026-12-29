import { areAccountsBlockedByRecords } from "./memberBlockPolicy.mjs";

/** Explicit allowlist for member discovery responses. */
const DISCOVERY_FIELDS = ['age', 'gender', 'country', 'region', 'language', 'bio', 'deenValues', 'familyBackground', 'marriageGoals'];

function isRecordObject(value) {
  if (value === null || typeof value !== 'object') return false;
  try {
    return !Array.isArray(value);
  } catch {
    return false;
  }
}

function isPlainRecord(value) {
  if (!isRecordObject(value)) return false;
  try {
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  } catch {
    return false;
  }
}

/** Accept ordinary object maps, including inherited-prototype test fixtures, but reject built-in/exotic instances. */
function isVisibilityRecord(value) {
  if (!isRecordObject(value)) return false;
  try {
    let prototype = Object.getPrototypeOf(value);
    while (prototype && prototype !== Object.prototype) {
      const constructor = Object.getOwnPropertyDescriptor(prototype, 'constructor');
      if (constructor && (!Object.hasOwn(constructor, 'value') || typeof constructor.value !== 'function' || constructor.value !== Object)) {
        return false;
      }
      prototype = Object.getPrototypeOf(prototype);
    }
    return prototype === Object.prototype || prototype === null;
  } catch {
    return false;
  }
}

/** Read an own enumerable data property without executing caller code. */
function readOwnData(record, key) {
  try {
    if (!isRecordObject(record) || !Object.hasOwn(record, key)) {
      return { present: false, valid: true, value: undefined };
    }
    const descriptor = Object.getOwnPropertyDescriptor(record, key);
    if (!descriptor || !Object.hasOwn(descriptor, 'value') || descriptor.enumerable !== true) {
      return { present: true, valid: false, value: undefined };
    }
    return { present: true, valid: true, value: descriptor.value };
  } catch {
    return { present: true, valid: false, value: undefined };
  }
}

/**
 * Convert a Mongoose-like document without reading an accessor-backed
 * toObject property. The method may be inherited from the document prototype,
 * as it is for ordinary Mongoose documents.
 */
function toPlainMemberRecord(member) {
  if (!isRecordObject(member)) return null;

  try {
    let cursor = member;
    while (cursor && cursor !== Object.prototype) {
      const descriptor = Object.getOwnPropertyDescriptor(cursor, 'toObject');
      if (descriptor) {
        if (!Object.hasOwn(descriptor, 'value') || typeof descriptor.value !== 'function') return null;
        let converted;
        try {
          converted = Reflect.apply(descriptor.value, member, []);
        } catch {
          return null;
        }
        return isPlainRecord(converted) ? converted : null;
      }
      cursor = Object.getPrototypeOf(cursor);
    }

    // Custom prototypes are allowed for compatibility, but inherited fields
    // never contribute: every consumed value is still read as an own data field.
    return member;
  } catch {
    // A hostile/revoked Proxy must never crash a discovery projection or
    // cause a caller to retry using a less restrictive representation.
    return null;
  }
}

function isValidDiscoveryValue(field, value) {
  if (field === 'age') return Number.isInteger(value) && value >= 18 && value <= 100;
  if (field === 'gender') return ['female', 'male', 'other', 'prefer_not_to_say'].includes(value);
  const limits = {
    country: 80,
    region: 80,
    language: 60,
    bio: 2000,
    deenValues: 1000,
    familyBackground: 1000,
    marriageGoals: 1000,
  };
  const maxLength = limits[field];
  return Number.isInteger(maxLength)
    && typeof value === 'string'
    && value.length <= maxLength;
}

function ownBoolean(record, key) {
  const entry = readOwnData(record, key);
  return entry.valid && entry.value === true;
}

export function projectDiscoverableMember(member) {
  const source = toPlainMemberRecord(member);
  if (!source) return null;

  // Visibility must be an explicit own data value; malformed/accessor-backed
  // visibility is a denial, never a reason to expose the profile.
  const profileVisibility = readOwnData(source, 'profileVisibility');
  if (!profileVisibility.valid || profileVisibility.value !== 'members') return null;

  const visibilityEntry = readOwnData(source, 'discoveryFieldVisibility');
  // A malformed structured setting denies optional disclosure. An absent
  // or empty structured map preserves legacy compatibility; once any
  // field-level setting exists, the structured map is authoritative.
  let visibilityInvalid = visibilityEntry.present
    && (!visibilityEntry.valid || !isVisibilityRecord(visibilityEntry.value));
  let visibility = visibilityInvalid
    ? Object.create(null)
    : (visibilityEntry.valid && isVisibilityRecord(visibilityEntry.value)
      ? visibilityEntry.value
      : null);
  let structuredVisibilityConfigured = false;
  if (visibility && !visibilityInvalid) {
    try {
      structuredVisibilityConfigured = Reflect.ownKeys(visibility).length > 0;
    } catch {
      visibilityInvalid = true;
      visibility = Object.create(null);
    }
  }
  const legacy = {
    bio: ownBoolean(source, 'discoveryBioVisible'),
    deenValues: ownBoolean(source, 'discoveryDeenVisible'),
    familyBackground: ownBoolean(source, 'discoveryFamilyVisible'),
    marriageGoals: ownBoolean(source, 'discoveryGoalsVisible'),
  };

  // Identity is also copied only from own data properties. Internal account
  // identifiers are deliberately excluded from public discovery output.
  const id = readOwnData(source, '_id');
  const displayName = readOwnData(source, 'displayName');
  const result = {
    _id: id.valid ? id.value : undefined,
    displayName: displayName.valid ? displayName.value : undefined,
  };

  for (const field of DISCOVERY_FIELDS) {
    // A present but malformed field-level setting is an explicit denial.
    // Inherited and accessor-backed values never establish member consent.
    const setting = visibility ? readOwnData(visibility, field) : { present: false, valid: false };
    const optedIn = visibilityInvalid
      ? false
      : structuredVisibilityConfigured
        ? setting.present && setting.valid && setting.value === true
        : legacy[field] === true;
    if (!optedIn) continue;

    const value = readOwnData(source, field);
    if (value.valid && value.present && isValidDiscoveryValue(field, value.value)) result[field] = value.value;
  }

  return Object.fromEntries(Object.entries(result).filter(([, value]) => value !== undefined));
}

export function escapeDiscoveryFilter(value) {
  if (typeof value !== 'string') throw new TypeError('DISCOVERY_FILTER_MUST_BE_STRING');
  return value.replace(/[.*+?^{}()|[\]\\$]/g, '\\$&');
}


/**
 * Viewer-aware discovery projection. Callers must supply the block records
 * loaded from the same authenticated tenant scope; malformed or cross-tenant
 * evidence denies projection. Use this wrapper rather than the legacy
 * subject-only projection for viewer-facing discovery.
 */
export function projectDiscoverableMemberForViewer(member, context) {
  try {
    if (!context || typeof context !== "object" || Array.isArray(context)) return null;
    const { tenantId, viewerAccountId, targetAccountId, blockRecords } = context;
    if ([tenantId, viewerAccountId, targetAccountId].some((value) =>
      typeof value !== "string" || value.trim() === "")) return null;
    if (viewerAccountId === targetAccountId) return null;
    if (areAccountsBlockedByRecords(blockRecords, tenantId, viewerAccountId, targetAccountId)) return null;
    return projectDiscoverableMember(member);
  } catch {
    return null;
  }
}
