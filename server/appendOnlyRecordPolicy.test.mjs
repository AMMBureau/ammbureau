import test from 'node:test';
import assert from 'node:assert/strict';
import { assertAppendOnlyRecordMutationAllowed, assertAppendOnlyRecordMutationForbidden } from './appendOnlyRecordPolicy.mjs';

test('new append-only evidence records may be inserted', () => {
  assert.equal(assertAppendOnlyRecordMutationAllowed(true), true);
});
test('existing append-only evidence records cannot be saved', () => {
  assert.throws(() => assertAppendOnlyRecordMutationAllowed(false), /APPEND_ONLY_RECORD_MUTATION_FORBIDDEN/);
  assert.throws(() => assertAppendOnlyRecordMutationAllowed(undefined), /APPEND_ONLY_RECORD_MUTATION_FORBIDDEN/);
});
test('query mutation, replacement and deletion fail closed', () => {
  assert.throws(() => assertAppendOnlyRecordMutationForbidden(), /APPEND_ONLY_RECORD_MUTATION_FORBIDDEN/);
});
