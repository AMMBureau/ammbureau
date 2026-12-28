import test from "node:test";
import assert from "node:assert/strict";
import {
  DATA_RIGHTS_API_CONTRACT_VERSION,
  DATA_RIGHTS_API_REQUEST_TYPES,
  assertDataRightsApiTypePersistable,
  classifyLegacyDataRightsRecord,
  classifyLegacyDataRightsStatus,
  classifyLegacyDataRightsType,
} from "../server/dataRightsApiCompatibilityPolicy.mjs";

test("publishes an explicit versioned API request type contract", () => {
  assert.equal(DATA_RIGHTS_API_CONTRACT_VERSION, 1);
  assert.deepEqual(DATA_RIGHTS_API_REQUEST_TYPES, ["access", "export", "rectification", "erasure"]);
});
test("legacy access_export remains ambiguous and is never guessed as access or export", () => {
  assert.deepEqual(classifyLegacyDataRightsType("access_export"), {
    classification: "ambiguous_legacy", apiType: null, actionable: false,
    reasonCode: "LEGACY_ACCESS_EXPORT_INTENT_AMBIGUOUS",
  });
});
test("legacy account deletion is not silently equated with complete erasure", () => {
  assert.deepEqual(classifyLegacyDataRightsType("account_deletion"), {
    classification: "legacy_semantics_unverified", apiType: null, actionable: false,
    reasonCode: "LEGACY_ACCOUNT_DELETION_SEMANTICS_UNVERIFIED",
  });
});
test("unknown legacy request types and statuses fail closed", () => {
  assert.equal(classifyLegacyDataRightsType("future_type").actionable, false);
  assert.equal(classifyLegacyDataRightsStatus("processing").actionable, false);
  assert.equal(classifyLegacyDataRightsStatus("failed").actionable, false);
});
test("no modern request type is persisted until the schema migration is implemented", () => {
  for (const type of DATA_RIGHTS_API_REQUEST_TYPES) {
    assert.throws(() => assertDataRightsApiTypePersistable(type), /DATA_RIGHTS_API_SCHEMA_MIGRATION_REQUIRED/);
  }
  assert.throws(() => assertDataRightsApiTypePersistable("legacy"), /DATA_RIGHTS_API_REQUEST_TYPE_UNSUPPORTED/);
});
test("legacy records are classified read-only for manual review without lossy mapping", () => {
  for (const requestType of ["access_export", "account_deletion"]) {
    const result = classifyLegacyDataRightsRecord({ requestType, status: "pending" });
    assert.equal(result.actionable, false);
    assert.equal(result.requiresManualReview, true);
    assert.equal(result.requestType.apiType, null);
    assert.equal(result.status.apiStatus, null);
  }
  assert.equal(classifyLegacyDataRightsRecord({ requestType: "future", status: "pending" }).actionable, false);
});
test("legacy record contract rejects accessor-backed fields without invoking getters", () => {
  let getterCalls = 0;
  const record = { status: "pending" };
  Object.defineProperty(record, "requestType", {
    enumerable: true, get() { getterCalls += 1; throw new Error("getter executed"); },
  });
  assert.throws(() => classifyLegacyDataRightsRecord(record), /LEGACY_DATA_RIGHTS_RECORD_FIELDS_INVALID/);
  assert.equal(getterCalls, 0);
});

test("legacy record classification normalizes revoked and hostile Proxy reflection", () => {
  const revoked = Proxy.revocable({}, {});
  revoked.revoke();
  assert.throws(() => classifyLegacyDataRightsRecord(revoked.proxy), /LEGACY_DATA_RIGHTS_RECORD_INVALID/);
  const hostile = new Proxy({ requestType: "access_export", status: "pending" }, {
    getOwnPropertyDescriptor() { throw new Error("descriptor trap"); },
  });
  assert.throws(() => classifyLegacyDataRightsRecord(hostile), /LEGACY_DATA_RIGHTS_RECORD_INVALID/);
});

test("legacy data-rights records require plain enumerable data fields", () => {
  const hidden = { status: "pending" };
  Object.defineProperty(hidden, "requestType", { value: "access_export", enumerable: false });
  assert.throws(() => classifyLegacyDataRightsRecord(hidden), /LEGACY_DATA_RIGHTS_RECORD_FIELDS_INVALID/);

  class LegacyRecord {
    constructor() { this.requestType = "access_export"; this.status = "pending"; }
  }
  assert.throws(() => classifyLegacyDataRightsRecord(new LegacyRecord()), /LEGACY_DATA_RIGHTS_RECORD_MUST_BE_PLAIN/);

  const inherited = Object.assign(Object.create({ requestType: "access_export" }), { status: "pending" });
  assert.throws(() => classifyLegacyDataRightsRecord(inherited), /LEGACY_DATA_RIGHTS_RECORD_MUST_BE_PLAIN/);
});
