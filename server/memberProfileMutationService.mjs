import { commitTenantMutation } from "./tenantMutationTransaction.mjs";

const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const MEMBER_QUERY_MAX_TIME_MS = 10_000;
const EDITABLE_TEXT = new Map([
  ["country", 80], ["region", 80], ["language", 60], ["bio", 2000],
  ["deenValues", 1000], ["familyBackground", 1000], ["marriageGoals", 1000],
]);
const EDITABLE_FIELDS = new Set([
  "displayName", "age", "gender", ...EDITABLE_TEXT.keys(), "profileVisibility",
  "discoveryFieldVisibility", "discoveryBioVisible", "discoveryDeenVisible",
  "discoveryFamilyVisible", "discoveryGoalsVisible",
]);
const DISCOVERY_FIELDS = new Set([
  "age", "gender", "country", "region", "language", "bio", "deenValues",
  "familyBackground", "marriageGoals",
]);

function snapshotRecord(value, allowedKeys, errorCode) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(errorCode);
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error(errorCode);
    const keys = Reflect.ownKeys(value);
    if (keys.length > allowedKeys.size || keys.some((key) => typeof key !== "string" || !allowedKeys.has(key))) throw new Error(errorCode);
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error(errorCode);
      Object.defineProperty(output, key, { value: descriptor.value, enumerable: true });
    }
    return output;
  } catch {
    throw new TypeError(errorCode);
  }
}
function snapshotPatch(input) {
  try {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error();
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(input);
    if (keys.length < 1 || keys.some((key) => typeof key !== "string" || !EDITABLE_FIELDS.has(key))) throw new Error();
    const patch = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      const value = descriptor.value;
      if (key === "displayName") {
        if (typeof value !== "string" || value.trim() !== value || value.length < 2 || value.length > 80) throw new Error();
      } else if (key === "age") {
        if (!Number.isInteger(value) || value < 18 || value > 100) throw new Error();
      } else if (key === "gender") {
        if (!["female", "male", "other", "prefer_not_to_say"].includes(value)) throw new Error();
      } else if (EDITABLE_TEXT.has(key)) {
        if (typeof value !== "string" || value.length > EDITABLE_TEXT.get(key)) throw new Error();
      } else if (key === "profileVisibility") {
        if (!["members", "private"].includes(value)) throw new Error();
      } else if (key === "discoveryFieldVisibility") {
        if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
        const proto = Object.getPrototypeOf(value);
        if (proto !== Object.prototype && proto !== null) throw new Error();
        const fields = Object.create(null);
        for (const field of Reflect.ownKeys(value)) {
          if (typeof field !== "string" || !DISCOVERY_FIELDS.has(field)) throw new Error();
          const fieldDescriptor = Object.getOwnPropertyDescriptor(value, field);
          if (!fieldDescriptor || !Object.hasOwn(fieldDescriptor, "value") || !fieldDescriptor.enumerable ||
              typeof fieldDescriptor.value !== "boolean") throw new Error();
          fields[field] = fieldDescriptor.value;
        }
        patch[key] = Object.freeze(fields);
        continue;
      } else if (typeof value !== "boolean") {
        throw new Error();
      }
      patch[key] = value;
    }
    return Object.freeze(patch);
  } catch {
    throw new TypeError("MEMBER_PROFILE_PATCH_INVALID");
  }
}

/**
 * Persist a self-service profile edit using tenant-scoped optimistic concurrency.
 * The trusted authorization callback must verify an active authenticated account
 * and membership; the service additionally binds the member record to that actor.
 */
export async function updateMemberProfile(input, dependencies) {
  const args = snapshotRecord(input, new Set([
    "tenantScope", "actorId", "memberId", "expectedVersion", "patch", "notifications",
  ]), "MEMBER_PROFILE_MUTATION_INPUT_INVALID");
  const deps = snapshotRecord(dependencies, new Set([
    "connection", "runWithTenant", "AuditLog", "NotificationOutbox", "Member", "authorizeMember",
  ]), "MEMBER_PROFILE_MUTATION_DEPENDENCIES_INVALID");
  if (typeof args.actorId !== "string" || !OBJECT_ID.test(args.actorId) ||
      typeof args.memberId !== "string" || !OBJECT_ID.test(args.memberId) ||
      !Number.isSafeInteger(args.expectedVersion) || args.expectedVersion < 0 ||
      !deps.Member || typeof deps.Member.findOne !== "function" ||
      typeof deps.authorizeMember !== "function") {
    throw new TypeError("MEMBER_PROFILE_MUTATION_ARGUMENTS_INVALID");
  }
  const patch = snapshotPatch(args.patch);
  const changedFields = Object.freeze(Object.keys(patch).sort());
  return commitTenantMutation({
    tenantScope: args.tenantScope,
    actorId: args.actorId,
    action: "member.profile.updated",
    targetType: "Member",
    targetId: args.memberId,
    metadata: { expectedVersion: args.expectedVersion, changedFields },
    notifications: args.notifications ?? [],
    mutate: async ({ session, tenantId, actorId }) => {
      const authorized = await deps.authorizeMember({ session, tenantId, actorId, memberId: args.memberId });
      if (authorized !== true) throw new Error("MEMBER_PROFILE_MUTATION_NOT_AUTHORIZED");
      const query = deps.Member.findOne({ _id: args.memberId, tenantId });
      if (!query || typeof query.maxTimeMS !== "function" || typeof query.session !== "function") {
        throw new TypeError("MEMBER_PROFILE_QUERY_ADAPTER_INVALID");
      }
      const member = await query.maxTimeMS(MEMBER_QUERY_MAX_TIME_MS).session(session);
      if (!member) throw new Error("MEMBER_PROFILE_NOT_FOUND");
      if (String(member.accountId) !== actorId) throw new Error("MEMBER_PROFILE_SUBJECT_MISMATCH");
      if (!Number.isSafeInteger(member.version) || member.version < 0) throw new Error("MEMBER_PROFILE_VERSION_INVALID");
      if (member.version !== args.expectedVersion) throw new Error("MEMBER_PROFILE_VERSION_CONFLICT");
      member.set(patch);
      await member.save({ session });
      return Object.freeze({
        memberId: String(member._id),
        version: member.version,
        updatedAt: member.updatedAt instanceof Date ? member.updatedAt.toISOString() : undefined,
      });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
