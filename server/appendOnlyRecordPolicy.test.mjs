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

test('ConsentRecord model blocks legacy update query middleware before compilation', async () => {
  const { readFile } = await import('node:fs/promises');
  const source = await readFile(new URL('./models/ConsentRecord.ts', import.meta.url), 'utf8');
  assert.match(source, /for \(const operation of \['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace'/);
  assert.match(source, /ConsentRecordSchema\.pre\(operation/);
  assert.match(source, /assertAppendOnlyRecordMutationForbidden\(\)/);
  assert.ok(source.indexOf('ConsentRecordSchema.pre(operation') < source.indexOf("mongoose.model('ConsentRecord'"));
});
