const DATA_RIGHTS_FIELDS = new Set(["accountId","requestType","status","reviewedBy","reviewedAt","approvedBy","approvedAt","completedAt","resolutionNote"]);
const LEGAL_HOLD_FIELDS = new Set(["active","releasedBy","releasedAt","releaseReason"]);

function isPlain(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function inspect(value, protectedFields, seen) {
  if (Array.isArray(value)) {
    if (Object.getPrototypeOf(value) !== Array.prototype) {
      throw new TypeError("LIFECYCLE_UPDATE_ARRAY_PROTOTYPE_INVALID");
    }
    if (seen.has(value)) throw new TypeError("LIFECYCLE_UPDATE_CYCLE_INVALID");
    seen.add(value);
    for (let i = 0; i < value.length; i += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(i));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw new TypeError("LIFECYCLE_UPDATE_ACCESSOR_INVALID");
      }
      inspect(descriptor.value, protectedFields, seen);
    }
    for (const key of Reflect.ownKeys(value)) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= value.length) {
        throw new TypeError("LIFECYCLE_UPDATE_ARRAY_FIELDS_INVALID");
      }
    }
    seen.delete(value);
    return;
  }
  if (!isPlain(value)) return;
  if (seen.has(value)) throw new TypeError("LIFECYCLE_UPDATE_CYCLE_INVALID");
  seen.add(value);
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== "string") throw new TypeError("LIFECYCLE_UPDATE_SYMBOL_KEY_INVALID");
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
      throw new TypeError("LIFECYCLE_UPDATE_ACCESSOR_INVALID");
    }
    const path = key.split(".");
    if (path.some(part => protectedFields.has(part))) {
      throw new Error("LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE");
    }
    if (key === "$rename") {
      if (!isPlain(descriptor.value)) {
        throw new TypeError("LIFECYCLE_UPDATE_RENAME_MAP_INVALID");
      }
      for (const destinationKey of Reflect.ownKeys(descriptor.value)) {
        if (typeof destinationKey !== "string") {
          throw new TypeError("LIFECYCLE_UPDATE_RENAME_MAP_INVALID");
        }
        const destination = Object.getOwnPropertyDescriptor(descriptor.value, destinationKey);
        if (!destination || !Object.hasOwn(destination, "value") || !destination.enumerable) {
          throw new TypeError("LIFECYCLE_UPDATE_ACCESSOR_INVALID");
        }
        if (typeof destination.value !== "string") {
          throw new TypeError("LIFECYCLE_UPDATE_RENAME_DESTINATION_INVALID");
        }
        if (destination.value.split(".").some(part => protectedFields.has(part))) {
          throw new Error("LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE");
        }
      }
    }
    inspect(descriptor.value, protectedFields, seen);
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
  inspect(update, DATA_RIGHTS_FIELDS, new WeakSet());
  return true;
}

export function assertNoLegalHoldLifecycleQueryUpdate(update) {
  if (!isPlain(update)) throw new TypeError("LEGAL_HOLD_QUERY_UPDATE_INVALID");
  inspect(update, LEGAL_HOLD_FIELDS, new WeakSet());
  return true;
}


const INTRODUCTION_LIFECYCLE_FIELDS = new Set(["status","waliDecision","waliReviewedAt","consentedAt","waliId","meetingAt"]);
const VERIFICATION_LIFECYCLE_FIELDS = new Set(["status","reviewerId","reviewNote","reviewedAt"]);
const CHAPTER_LIFECYCLE_FIELDS = new Set(["active"]);
const EVENT_LIFECYCLE_FIELDS = new Set(["registrations","capacity","active"]);

function assertNoVersionedLifecycleQueryUpdate(update, fields) {
  if (!isPlain(update)) throw new TypeError("VERSIONED_LIFECYCLE_QUERY_UPDATE_INVALID");
  inspect(update, fields, new WeakSet());
  return true;
}

export function assertNoIntroductionLifecycleQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, INTRODUCTION_LIFECYCLE_FIELDS); }
export function assertNoVerificationLifecycleQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, VERIFICATION_LIFECYCLE_FIELDS); }
export function assertNoChapterLifecycleQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, CHAPTER_LIFECYCLE_FIELDS); }
export function assertNoEventLifecycleQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, EVENT_LIFECYCLE_FIELDS); }


const MEMBER_LIFECYCLE_FIELDS = new Set(["displayName","age","gender","country","region","language","bio","deenValues","familyBackground","marriageGoals","preferences","profileVisibility","discoveryFieldVisibility","discoveryBioVisible","discoveryDeenVisible","discoveryFamilyVisible","discoveryGoalsVisible","photoConsent","photoConsentAt","photoConsentRevokedAt","verificationStatus","waliStatus","chapterId"]);
const NOTIFICATION_PREFERENCE_FIELDS = new Set(["emailEnabled","introductionUpdates","waliUpdates","counselingUpdates","eventUpdates","updatedAt"]);
const REPORT_LIFECYCLE_FIELDS = new Set(["status","assignedTo","resolutionNote"]);
export function assertNoMemberLifecycleQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, MEMBER_LIFECYCLE_FIELDS); }
export function assertNoNotificationPreferenceQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, NOTIFICATION_PREFERENCE_FIELDS); }
export function assertNoReportLifecycleQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, REPORT_LIFECYCLE_FIELDS); }


const APPOINTMENT_FIELDS = new Set(["counselorId","preferredAt","requestNote","status","counselorNote"]);
const MODERATION_CASE_FIELDS = new Set(["status","priority","assignedTo","escalationLevel","escalatedAt","slaDueAt","slaBreachedAt","appealTokenHash","appealTokenExpiresAt","appealTokenUsedAt","resolution","resolutionNote","resolvedBy","resolvedAt","accountWasActiveBeforeEnforcement","suspensionExpiresAt","suspensionExpiredAt","suspensionExpiryClaimedAt","suspensionExpiryError","actions"]);
const MODERATION_APPEAL_FIELDS = new Set(["status","reviewerId","reviewNote","reviewedAt"]);
const WALI_RELATIONSHIP_FIELDS = new Set(["waliAccountId","waliEmail","waliName","relationship","status","consentAt","consentExpiresAt","requestedScopes","grantedScopes"]);
const NIKAH_CHECKLIST_FIELDS = new Set(["tasks"]);
const MAHR_AGREEMENT_FIELDS = new Set(["amountText","currency","conditions","status"]);
export function assertNoAppointmentLifecycleQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, APPOINTMENT_FIELDS); }
export function assertNoModerationCaseLifecycleQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, MODERATION_CASE_FIELDS); }
export function assertNoModerationAppealLifecycleQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, MODERATION_APPEAL_FIELDS); }
export function assertNoWaliRelationshipLifecycleQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, WALI_RELATIONSHIP_FIELDS); }
export function assertNoNikahChecklistLifecycleQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, NIKAH_CHECKLIST_FIELDS); }
export function assertNoMahrAgreementLifecycleQueryUpdate(update) { return assertNoVersionedLifecycleQueryUpdate(update, MAHR_AGREEMENT_FIELDS); }
