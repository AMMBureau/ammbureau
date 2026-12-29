import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateDeveloperWebhookDeliveryTransition,
  getDeveloperWebhookDeliveryLifecyclePolicy,
} from "./developerWebhookDeliveryLifecyclePolicy.mjs";

const input = (overrides = {}) => ({
  tenantId: "aaaaaaaaaaaaaaaaaaaaaaaa",
  deliveryId: "delivery-1",
  state: "queued",
  attemptCount: 0,
  maxAttempts: 5,
  nowSeconds: 1000,
  leaseUntilSeconds: null,
  nextAttemptAtSeconds: null,
  outcome: "claim",
  ...overrides,
});

test("claims due delivery with a bounded lease and tenant-scoped idempotency key", () => {
  const result = evaluateDeveloperWebhookDeliveryTransition(input());
  assert.equal(result.accepted, true);
  assert.equal(result.nextState, "processing");
  assert.equal(result.attemptCount, 1);
  assert.equal(result.leaseUntilSeconds, 1060);
  assert.equal(result.idempotencyKey, "aaaaaaaaaaaaaaaaaaaaaaaa:delivery-1");
  assert.equal(result.externalDispatchAllowedOnlyAfterLeaseCommit, true);
});

test("does not claim a future retry or a terminal delivery", () => {
  assert.equal(evaluateDeveloperWebhookDeliveryTransition(input({
    state: "retry_wait", nextAttemptAtSeconds: 1200,
  })).reason, "retry_not_due");
  assert.equal(evaluateDeveloperWebhookDeliveryTransition(input({
    state: "delivered", outcome: "claim",
  })).reason, "terminal_state");
});

test("reclaims an expired worker lease but not an active lease", () => {
  const reclaimed = evaluateDeveloperWebhookDeliveryTransition(input({
    state: "processing", attemptCount: 1, leaseUntilSeconds: 999, outcome: "claim",
  }));
  assert.equal(reclaimed.accepted, true);
  assert.equal(reclaimed.nextState, "processing");
  assert.equal(reclaimed.attemptCount, 2);
  assert.equal(reclaimed.leaseUntilSeconds, 1060);
  assert.equal(evaluateDeveloperWebhookDeliveryTransition(input({
    state: "processing", attemptCount: 1, leaseUntilSeconds: 1100, outcome: "claim",
  })).reason, "active_lease");
});

test("uses bounded exponential backoff and dead-letters after the attempt limit", () => {
  const retry = evaluateDeveloperWebhookDeliveryTransition(input({
    state: "processing", attemptCount: 2, leaseUntilSeconds: 1100, outcome: "retryable_failure",
  }));
  assert.equal(retry.nextState, "retry_wait");
  assert.equal(retry.retryDelaySeconds, 60);
  assert.equal(retry.nextAttemptAtSeconds, 1060);
  const dead = evaluateDeveloperWebhookDeliveryTransition(input({
    state: "processing", attemptCount: 5, leaseUntilSeconds: 1100, outcome: "retryable_failure",
  }));
  assert.equal(dead.nextState, "dead_letter");
});

test("records success and permanent failures as terminal states", () => {
  assert.equal(evaluateDeveloperWebhookDeliveryTransition(input({
    state: "processing", attemptCount: 1, leaseUntilSeconds: 1100, outcome: "success",
  })).nextState, "delivered");
  assert.equal(evaluateDeveloperWebhookDeliveryTransition(input({
    state: "processing", attemptCount: 1, leaseUntilSeconds: 1100, outcome: "permanent_failure",
  })).nextState, "dead_letter");
});

test("rejects stale leases and refuses cancellation during an active lease", () => {
  assert.equal(evaluateDeveloperWebhookDeliveryTransition(input({
    state: "processing", attemptCount: 1, leaseUntilSeconds: 999, outcome: "success",
  })).reason, "lease_not_active");
  assert.equal(evaluateDeveloperWebhookDeliveryTransition(input({
    state: "processing", attemptCount: 1, leaseUntilSeconds: 1100, outcome: "cancel",
  })).reason, "active_lease");
});

test("policy requires atomic lease/state CAS and tenant-scoped idempotency", () => {
  const policy = getDeveloperWebhookDeliveryLifecyclePolicy();
  assert.equal(policy.atomicLeaseAndStateCompareAndSwapRequired, true);
  assert.equal(policy.tenantScopedIdempotencyRequired, true);
  assert.equal(policy.externalDispatchBeforeLeaseCommitAllowed, false);
});
