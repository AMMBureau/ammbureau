import test from 'node:test';
import assert from 'node:assert/strict';
import { accountAbuseRiskSignalCodes, evaluateAccountAbuseRisk } from '../server/accountAbuseRiskPolicy.mjs';

const signal = (code, evidenceRef = 'evidence-0001', corroborated = true) => ({ code, evidenceRef, corroborated });

test('empty and low-weight signals do not trigger automated enforcement', () => {
  assert.deepEqual(evaluateAccountAbuseRisk(), {
    score: 0,
    level: 'routine',
    recommendation: 'No additional review is indicated by these signals alone.',
    action: 'no_automated_action',
    evidence: [],
    automatedEnforcement: false,
  });
  const result = evaluateAccountAbuseRisk({ signals: [signal('disposable_email_domain')] });
  assert.equal(result.score, 5);
  assert.equal(result.level, 'routine');
  assert.equal(result.automatedEnforcement, false);
});

test('corroborated high-risk signals trigger expedited human review only', () => {
  const result = evaluateAccountAbuseRisk({
    signals: [
      signal('credential_stuffing_pattern', 'evidence-0001'),
      signal('identity_check_inconsistency', 'evidence-0002'),
    ],
  });
  assert.equal(result.score, 60);
  assert.equal(result.level, 'expedited_human_review');
  assert.equal(result.action, 'human_review_only');
  assert.equal(result.automatedEnforcement, false);
  assert.equal(result.evidence.length, 2);
});

test('duplicate copies of one signal family cannot inflate the score', () => {
  const result = evaluateAccountAbuseRisk({
    signals: [
      signal('repeated_signup_fingerprint', 'evidence-0001'),
      signal('repeated_signup_fingerprint', 'evidence-0002'),
    ],
  });
  assert.equal(result.score, 25);
  assert.equal(result.evidence.length, 1);
});

test('uncorroborated allegations and invalid evidence fail closed', () => {
  assert.throws(() => evaluateAccountAbuseRisk({ signals: [signal('credential_stuffing_pattern', 'evidence-0001', false)] }), /corroborated/);
  assert.throws(() => evaluateAccountAbuseRisk({ signals: [signal('credential_stuffing_pattern', 'short')] }), /opaque evidence/);
  assert.throws(() => evaluateAccountAbuseRisk({ signals: [signal('member_reported_bad_person')] }), /Unknown/);
});

test('unknown and malformed input is rejected', () => {
  assert.throws(() => evaluateAccountAbuseRisk({ signals: 'credential_stuffing_pattern' }), /array/);
  assert.throws(() => evaluateAccountAbuseRisk({ signals: [null] }), /object/);
  assert.throws(() => evaluateAccountAbuseRisk({ signals: [{ code: 'credential_stuffing_pattern', evidenceRef: 'evidence-0001' }] }), /corroborated/);
});

test('inherited properties cannot supply a signal code, corroboration or evidence reference', () => {
  const inheritedCode = Object.assign(Object.create({ code: 'credential_stuffing_pattern' }), {
    corroborated: true,
    evidenceRef: 'evidence-0001',
  });
  const inheritedCorroboration = Object.assign(Object.create({ corroborated: true }), {
    code: 'credential_stuffing_pattern',
    evidenceRef: 'evidence-0001',
  });
  const inheritedEvidence = Object.assign(Object.create({ evidenceRef: 'evidence-0001' }), {
    code: 'credential_stuffing_pattern',
    corroborated: true,
  });

  assert.throws(() => evaluateAccountAbuseRisk({ signals: [inheritedCode] }), /plain record/);
  assert.throws(() => evaluateAccountAbuseRisk({ signals: [inheritedCorroboration] }), /plain record/);
  assert.throws(() => evaluateAccountAbuseRisk({ signals: [inheritedEvidence] }), /plain record/);
});


test('Object.prototype pollution cannot supply missing security fields', () => {
  const cases = [
    ['code', 'credential_stuffing_pattern', { corroborated: true, evidenceRef: 'evidence-0001' }],
    ['corroborated', true, { code: 'credential_stuffing_pattern', evidenceRef: 'evidence-0001' }],
    ['evidenceRef', 'evidence-0001', { code: 'credential_stuffing_pattern', corroborated: true }],
  ];

  for (const [key, inheritedValue, ownFields] of cases) {
    Object.defineProperty(Object.prototype, key, {
      configurable: true,
      enumerable: false,
      value: inheritedValue,
    });
    try {
      assert.throws(
        () => evaluateAccountAbuseRisk({ signals: [ownFields] }),
        new RegExp(`own data property: ${key}`),
      );
    } finally {
      delete Object.prototype[key];
    }
  }
});

test('accessor properties and non-plain signal instances are rejected without invoking getters', () => {
  let getterCalls = 0;
  const accessorSignal = {
    corroborated: true,
    evidenceRef: 'evidence-0001',
    get code() {
      getterCalls += 1;
      return 'credential_stuffing_pattern';
    },
  };
  class SignalRecord {
    constructor() {
      this.code = 'credential_stuffing_pattern';
      this.corroborated = true;
      this.evidenceRef = 'evidence-0001';
    }
  }

  assert.throws(() => evaluateAccountAbuseRisk({ signals: [accessorSignal] }), /own data property: code/);
  assert.equal(getterCalls, 0);
  assert.throws(() => evaluateAccountAbuseRisk({ signals: [new SignalRecord()] }), /plain record/);
});

test('signal catalogue excludes protected characteristics and remains explicit', () => {
  assert.deepEqual(accountAbuseRiskSignalCodes, [
    'credential_stuffing_pattern',
    'repeated_signup_fingerprint',
    'identity_check_inconsistency',
    'known_automation_signature',
    'high_velocity_account_actions',
    'duplicate_profile_content',
    'repeated_contact_verification_failure',
    'disposable_email_domain',
  ]);
  for (const code of accountAbuseRiskSignalCodes) {
    assert.doesNotMatch(code, /religion|ethnicity|gender|nationality|disability|marital|age/);
  }
});
