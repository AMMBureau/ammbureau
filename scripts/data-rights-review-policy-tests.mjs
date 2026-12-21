import test from 'node:test';
import assert from 'node:assert/strict';
import { assertIndependentDataRightsReviewer } from '../server/dataRightsReviewPolicy.mjs';

const valid = Object.freeze({
  actorAccountId: 'reviewer-001',
  subjectAccountId: 'member-002',
  actorTenantId: 'tenant-a',
  requestTenantId: 'tenant-a',
});

test('independent reviewer policy accepts distinct same-tenant actors', () => {
  assert.deepEqual(assertIndependentDataRightsReviewer(valid), {
    reviewerAccountId: 'reviewer-001',
    tenantId: 'tenant-a',
  });
});

test('independent reviewer policy rejects self-review', () => {
  assert.throws(() => assertIndependentDataRightsReviewer({
    ...valid,
    subjectAccountId: 'reviewer-001',
  }), /DATA_RIGHTS_REVIEW_SELF_REVIEW_FORBIDDEN/);
});

test('independent reviewer policy rejects cross-tenant review', () => {
  assert.throws(() => assertIndependentDataRightsReviewer({
    ...valid,
    requestTenantId: 'tenant-b',
  }), /DATA_RIGHTS_REVIEW_TENANT_MISMATCH/);
});

test('independent reviewer policy rejects missing, extra, inherited and malformed context', () => {
  assert.throws(() => assertIndependentDataRightsReviewer({ ...valid, actorTenantId: '' }), /DATA_RIGHTS_REVIEW_ID_INVALID/);
  assert.throws(() => assertIndependentDataRightsReviewer({ ...valid, untrustedActorId: 'attacker' }), /DATA_RIGHTS_REVIEW_CONTEXT_FIELDS_INVALID/);
  assert.throws(() => assertIndependentDataRightsReviewer(Object.assign(Object.create({ actorAccountId: 'reviewer-001' }), {
    subjectAccountId: 'member-002', actorTenantId: 'tenant-a', requestTenantId: 'tenant-a',
  })), /DATA_RIGHTS_REVIEW_CONTEXT_MUST_BE_PLAIN/);
  assert.throws(() => assertIndependentDataRightsReviewer(null), /DATA_RIGHTS_REVIEW_CONTEXT_REQUIRED/);
});

test('independent reviewer policy rejects accessor-backed identity without invoking it', () => {
  let calls = 0;
  const hostile = { ...valid };
  Object.defineProperty(hostile, 'actorAccountId', {
    enumerable: true,
    get() { calls += 1; return 'reviewer-001'; },
  });
  assert.throws(() => assertIndependentDataRightsReviewer(hostile), /DATA_RIGHTS_REVIEW_CONTEXT_INVALID/);
  assert.equal(calls, 0);
});

test('independent reviewer result is immutable and contains no subject identity', () => {
  const result = assertIndependentDataRightsReviewer(valid);
  assert.equal(Object.isFrozen(result), true);
  assert.deepEqual(Object.keys(result).sort(), ['reviewerAccountId', 'tenantId']);
  assert.equal(result.subjectAccountId, undefined);
});
