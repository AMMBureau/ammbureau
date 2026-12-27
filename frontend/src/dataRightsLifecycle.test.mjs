import test from "node:test";
import assert from "node:assert/strict";
import { isDataRightsRequestTerminal, transitionDataRightsRequest } from "./dataRightsLifecycle.mjs";

const now = "2026-12-20T12:00:00.000Z";
const member = { id: "member-1", tenantId: "tenant-1", role: "member" };
const foreignOfficer = { id: "privacy-foreign", tenantId: "tenant-2", role: "privacy-officer" };
const officer = { id: "privacy-1", tenantId: "tenant-1", role: "privacy-officer" };
const approver = { id: "privacy-2", tenantId: "tenant-1", role: "privacy-officer" };
const system = { id: "worker-1", tenantId: "tenant-1", role: "system" };
const request = (type = "erasure") => ({ id: "dr-1", tenantId: "tenant-1", subjectId: "member-1", type, status: "requested", attempts: 0 });
const step = (record, type, actor, command = {}, context = {}) => transitionDataRightsRequest(record, { type, ...command }, actor, { now, ...context });

test("access request follows request, review, approval, processing and completion", () => {
  const reviewed = step(request("access"), "start-review", officer);
  const approved = step(reviewed, "approve", approver, { evidenceId: "evidence-1" });
  const processing = step(approved, "begin-processing", officer);
  const completed = step(processing, "complete", system, { completionEvidenceId: "receipt-1" });
  assert.equal(completed.status, "completed");
  assert.equal(completed.completionEvidenceId, "receipt-1");
  assert.equal(isDataRightsRequestTerminal(completed.status), true);
});

test("erasure is blocked by legal hold and requires verified backup propagation", () => {
  const approved = step(step(request(), "start-review", officer), "approve", approver, { evidenceId: "approval-evidence-erasure" });
  assert.throws(() => step(approved, "begin-processing", officer, {}, { legalHoldActive: true }), /LEGAL_HOLD_ACTIVE/);
  const processing = step(approved, "begin-processing", officer);
  assert.throws(() => step(processing, "complete", system, { completionEvidenceId: "receipt-1" }), /BACKUP_PROPAGATION_UNVERIFIED/);
  const completed = step(processing, "complete", system, { completionEvidenceId: "receipt-1" }, { backupPropagationVerified: true });
  assert.equal(completed.status, "completed");
});

test("only privacy staff can review, approve or deny, and approval requires evidence", () => {
  assert.throws(() => step(request("export"), "start-review", member), /REVIEW_NOT_ALLOWED/);
  assert.throws(() => step(request("export"), "start-review", system), /REVIEW_NOT_ALLOWED/);
  const reviewed = step(request("export"), "start-review", officer);
  assert.throws(() => step(reviewed, "approve", officer, { evidenceId: "same-reviewer" }), /APPROVAL_NOT_ALLOWED/);
  assert.throws(() => step(reviewed, "approve", approver), /INVALID_EVIDENCE_ID/);
  assert.throws(() => step(reviewed, "approve", member, { evidenceId: "evidence-1" }), /APPROVAL_NOT_ALLOWED/);
  assert.equal(step(reviewed, "deny", officer, { reasonCode: "INSUFFICIENT_PROOF" }).status, "denied");
});

test("failed requests can retry within a bounded attempt count", () => {
  const approved = step(step(request("export"), "start-review", officer), "approve", approver, { evidenceId: "approval-evidence-2" });
  const processing = step(approved, "begin-processing", officer);
  const failed = step(processing, "fail", officer, { reasonCode: "PROVIDER_UNAVAILABLE" });
  const retried = step(failed, "retry", officer, {}, { maxAttempts: 3 });
  assert.equal(retried.status, "processing");
  assert.equal(retried.attempts, 2);
  const failedAgain = step(retried, "fail", officer, { reasonCode: "TIMEOUT" });
  const retriedAgain = step(failedAgain, "retry", officer, {}, { maxAttempts: 3 });
  assert.equal(retriedAgain.attempts, 3);
  assert.throws(() => step(step(retriedAgain, "fail", officer, { reasonCode: "TIMEOUT" }), "retry", officer, {}, { maxAttempts: 3 }), /RETRY_LIMIT_REACHED/);
});

test("subjects can cancel before processing; terminal requests cannot transition", () => {
  const cancelled = step(request("rectification"), "cancel", member);
  assert.equal(cancelled.status, "cancelled");
  assert.throws(() => step(cancelled, "start-review", officer), /REQUEST_TERMINAL/);
  assert.throws(() => step(request("erasure"), "cancel", { id: "other-member", tenantId: "tenant-1", role: "member" }), /CANCELLATION_NOT_ALLOWED/);
});

test("unknown and unsupported operations fail closed", () => {
  assert.throws(() => step(request("unknown"), "start-review", officer), /UNSUPPORTED_REQUEST_TYPE/);
  assert.throws(() => step(request("access"), "do-anything", officer), /UNKNOWN_DATA_RIGHTS_COMMAND/);
});

test("data-rights staff and system actors cannot cross tenant boundaries", () => {
  const record = request("erasure");
  assert.throws(() => step(record, "start-review", foreignOfficer), /TENANT_SCOPE_MISMATCH/);
  const reviewed = step(record, "start-review", officer);
  assert.throws(() => step(reviewed, "approve", foreignOfficer, { evidenceId: "evidence-foreign" }), /TENANT_SCOPE_MISMATCH/);
  assert.throws(() => step(reviewed, "deny", foreignOfficer, { reasonCode: "DENIED" }), /TENANT_SCOPE_MISMATCH/);
  const approved = step(reviewed, "approve", approver, { evidenceId: "evidence-local" });
  assert.throws(() => step(approved, "begin-processing", foreignOfficer), /TENANT_SCOPE_MISMATCH/);
  const processing = step(approved, "begin-processing", officer);
  assert.throws(() => step(processing, "complete", { ...system, tenantId: "tenant-2" }, { completionEvidenceId: "receipt-foreign" }, { backupPropagationVerified: true }), /TENANT_SCOPE_MISMATCH/);
  assert.throws(() => step(processing, "fail", foreignOfficer, { reasonCode: "FOREIGN_FAILURE" }), /TENANT_SCOPE_MISMATCH/);
  assert.throws(() => step(request("erasure"), "cancel", foreignOfficer), /TENANT_SCOPE_MISMATCH/);
});

test("every actor must carry a tenant scope, including the subject and system worker", () => {
  assert.throws(() => step(request("access"), "start-review", { id: "privacy-unscoped", role: "privacy-officer" }), /INVALID_ACTOR_TENANT_ID/);
  const reviewed = step(request("access"), "start-review", officer);
  const approved = step(reviewed, "approve", approver, { evidenceId: "approval-evidence" });
  const processing = step(approved, "begin-processing", officer);
  assert.throws(() => step(processing, "complete", { id: system.id, role: "system" }, { completionEvidenceId: "receipt-unscoped" }), /INVALID_ACTOR_TENANT_ID/);
});

test("processing can begin only from an evidence-backed approval and retry only from a failed request", () => {
  const reviewed = step(request("export"), "start-review", officer);
  const approved = step(reviewed, "approve", approver, { evidenceId: "approval-evidence" });
  const missingApprovalEvidence = { ...approved };
  delete missingApprovalEvidence.decisionEvidenceId;
  assert.throws(() => step(missingApprovalEvidence, "begin-processing", officer), /INVALID_DECISION_EVIDENCE_ID/);
  assert.throws(() => step(approved, "retry", officer, {}, { maxAttempts: 3 }), /PROCESSING_NOT_ALLOWED/);
  const processing = step(approved, "begin-processing", officer);
  const failed = step(processing, "fail", officer, { reasonCode: "PROVIDER_UNAVAILABLE" });
  assert.throws(() => step(failed, "begin-processing", officer, {}, { maxAttempts: 3 }), /PROCESSING_NOT_ALLOWED/);
  const missingFailureReason = { ...failed };
  delete missingFailureReason.failureReasonCode;
  assert.throws(() => step(missingFailureReason, "retry", officer, {}, { maxAttempts: 3 }), /INVALID_FAILURE_REASON_CODE/);
  assert.equal(step(failed, "retry", officer, {}, { maxAttempts: 3 }).status, "processing");
});

test("malformed persisted attempt counters fail closed instead of resetting retry limits", () => {
  const approved = step(step(request("export"), "start-review", officer), "approve", approver, { evidenceId: "approval-evidence-attempts" });
  for (const attempts of [-1, 1.5, "2", Number.NaN]) {
    assert.throws(() => step({ ...approved, attempts }, "begin-processing", officer), /INVALID_ATTEMPTS/);
  }
});

test("initial processing and retries share a validated safe-integer attempt ceiling", () => {
  const approved = step(step(request("export"), "start-review", officer), "approve", approver, {
    evidenceId: "approval-evidence-attempt-ceiling",
  });
  for (const maxAttempts of [0, -1, 1.5, "3", Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => step(approved, "begin-processing", officer, {}, { maxAttempts }), /INVALID_MAX_ATTEMPTS/);
  }
  assert.throws(() => step({ ...approved, attempts: 3 }, "begin-processing", officer, {}, {
    maxAttempts: 3,
  }), /RETRY_LIMIT_REACHED/);
  const processing = step(approved, "begin-processing", officer, {}, { maxAttempts: 3 });
  const failed = step(processing, "fail", officer, { reasonCode: "PROVIDER_UNAVAILABLE" });
  assert.throws(() => step(failed, "retry", officer, {}, { maxAttempts: "3" }), /INVALID_MAX_ATTEMPTS/);
  assert.throws(() => step({ ...failed, attempts: 3 }, "retry", officer, {}, {
    maxAttempts: 3,
  }), /RETRY_LIMIT_REACHED/);
});

test("unsafe integer attempt counters fail closed", () => {
  const approved = step(step(request("export"), "start-review", officer), "approve", approver, {
    evidenceId: "approval-evidence-unsafe-attempts",
  });
  assert.throws(() => step({ ...approved, attempts: Number.MAX_SAFE_INTEGER + 1 },
    "begin-processing", officer), /INVALID_ATTEMPTS/);
});

test("privacy officers cannot review or process their own data-rights requests", () => {
  const selfOfficer = { id: "member-1", tenantId: "tenant-1", role: "privacy-officer" };
  assert.throws(() => step(request("access"), "start-review", selfOfficer), /REVIEW_NOT_ALLOWED/);

  const awaitingDecision = { ...request("export"), status: "identity-review", reviewedBy: "another-officer" };
  assert.throws(() => step(awaitingDecision, "approve", selfOfficer, { evidenceId: "self-approval" }), /APPROVAL_NOT_ALLOWED/);
  assert.throws(() => step(awaitingDecision, "deny", selfOfficer, { reasonCode: "SELF-DENIAL" }), /DENIAL_NOT_ALLOWED/);

  const approved = { ...request("erasure"), status: "approved", decisionEvidenceId: "prior-independent-approval" };
  assert.throws(() => step(approved, "begin-processing", selfOfficer), /PROCESSING_NOT_ALLOWED/);

  const failed = { ...request("erasure"), status: "failed", attempts: 1, decisionEvidenceId: "prior-independent-approval", failureReasonCode: "RETRYABLE" };
  assert.throws(() => step(failed, "retry", selfOfficer), /PROCESSING_NOT_ALLOWED/);

  const processing = { ...request("erasure"), status: "processing", attempts: 1, decisionEvidenceId: "prior-independent-approval" };
  assert.throws(() => step(processing, "fail", selfOfficer, { reasonCode: "SELF-FAIL" }), /FAILURE_NOT_ALLOWED/);
});


test("data-rights lifecycle rejects inherited records and accessor-backed trust-boundary fields without invoking getters", () => {
  let getterCalls = 0;
  const inheritedRequest = Object.create({ status: "requested" });
  Object.assign(inheritedRequest, request("access"));
  assert.throws(() => step(inheritedRequest, "start-review", officer), /INVALID_REQUEST_RECORD/);

  const accessorRequest = request("access");
  Object.defineProperty(accessorRequest, "status", {
    enumerable: true,
    get() { getterCalls += 1; return "requested"; },
  });
  assert.throws(() => step(accessorRequest, "start-review", officer), /ACCESSOR_REQUEST_REJECTED/);

  const accessorCommand = Object.defineProperty({}, "type", {
    enumerable: true,
    get() { getterCalls += 1; return "start-review"; },
  });
  assert.throws(
    () => transitionDataRightsRequest(request("access"), accessorCommand, officer, { now }),
    /ACCESSOR_COMMAND_REJECTED/,
  );

  const accessorActor = Object.defineProperty({ tenantId: "tenant-1", role: "privacy-officer" }, "id", {
    enumerable: true,
    get() { getterCalls += 1; return "privacy-1"; },
  });
  assert.throws(
    () => transitionDataRightsRequest(request("access"), { type: "start-review" }, accessorActor, { now }),
    /ACCESSOR_ACTOR_REJECTED/,
  );

  const accessorContext = Object.defineProperty({}, "now", {
    enumerable: true,
    get() { getterCalls += 1; return now; },
  });
  assert.throws(
    () => transitionDataRightsRequest(request("access"), { type: "start-review" }, officer, accessorContext),
    /ACCESSOR_CONTEXT_REJECTED/,
  );
  assert.equal(getterCalls, 0);
});

test("data-rights lifecycle rejects custom-prototype actors and contexts", () => {
  const customActor = Object.assign(Object.create({ role: "privacy-officer" }), {
    id: "privacy-1",
    tenantId: "tenant-1",
  });
  assert.throws(
    () => transitionDataRightsRequest(request("access"), { type: "start-review" }, customActor, { now }),
    /INVALID_ACTOR_RECORD/,
  );

  const customContext = Object.assign(Object.create({ maxAttempts: 99 }), { now });
  assert.throws(
    () => transitionDataRightsRequest(request("access"), { type: "start-review" }, officer, customContext),
    /INVALID_CONTEXT_RECORD/,
  );
});


test("explicit null and malformed evaluation clocks fail closed", () => {
  for (const suppliedNow of [null, "", "not-a-date", 0, "2026-12-20"]) {
    assert.throws(
      () => transitionDataRightsRequest(
        request("access"),
        { type: "start-review" },
        officer,
        { now: suppliedNow },
      ),
      /INVALID_NOW/,
    );
  }
});

test("an omitted evaluation clock is rejected instead of reading the host clock", () => {
  assert.throws(() => transitionDataRightsRequest(request("access"), { type: "start-review" }, officer), /DATA_RIGHTS_NOW_REQUIRED/);
});


test("data-rights lifecycle snapshots request, command, actor and context before policy reads", () => {
  let reads = 0;
  const hostile = (value) => new Proxy(value, {
    get() { reads += 1; throw new Error("get trap invoked"); },
  });
  const result = transitionDataRightsRequest(
    hostile(request("access")),
    hostile({ type: "start-review" }),
    hostile(officer),
    hostile({ now }),
  );
  assert.equal(result.status, "identity-review");
  assert.equal(result.reviewedBy, officer.id);
  assert.equal(reads, 0);
});

test("data-rights lifecycle normalizes revoked and hostile Proxy inspection failures", () => {
  const revoked = Proxy.revocable(request("access"), {});
  revoked.revoke();
  assert.throws(
    () => transitionDataRightsRequest(revoked.proxy, { type: "start-review" }, officer, { now }),
    /INVALID_REQUEST_RECORD/,
  );

  const hostileContext = new Proxy({ now }, {
    getOwnPropertyDescriptor() { throw new Error("descriptor trap"); },
  });
  assert.throws(
    () => transitionDataRightsRequest(request("access"), { type: "start-review" }, officer, hostileContext),
    /INVALID_CONTEXT_RECORD/,
  );

  const revokedCommand = Proxy.revocable({ type: "start-review" }, {});
  revokedCommand.revoke();
  assert.throws(
    () => transitionDataRightsRequest(request("access"), revokedCommand.proxy, officer, { now }),
    /INVALID_COMMAND_RECORD/,
  );
});


test("data-rights lifecycle requires explicit canonical caller time", () => {
  assert.throws(() => transitionDataRightsRequest(request("access"), { type: "start-review" }, officer), /DATA_RIGHTS_NOW_REQUIRED/);
  assert.throws(() => transitionDataRightsRequest(request("access"), { type: "start-review" }, officer, { now: "2026-12-20T12:00:00Z" }), /INVALID_NOW/);
});


test("data-rights lifecycle requires explicit canonical caller time", () => {
  assert.throws(() => transitionDataRightsRequest(request("access"), { type: "start-review" }, officer), /DATA_RIGHTS_NOW_REQUIRED/);
  assert.throws(() => transitionDataRightsRequest(request("access"), { type: "start-review" }, officer, { now: "2026-12-20T12:00:00Z" }), /INVALID_NOW/);
});


test("an explicitly undefined data-rights clock is treated as missing and rejected", () => {
  assert.throws(() => transitionDataRightsRequest(request("access"), { type: "start-review" }, officer, { now: undefined }), /DATA_RIGHTS_NOW_REQUIRED/);
});
