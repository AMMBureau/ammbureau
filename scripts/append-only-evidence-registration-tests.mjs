import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const models = [
  ['ConsentRecord', 'ConsentRecordSchema'],
  ['ErasureReceipt', 'ErasureReceiptSchema'],
];
test('append-only consent and erasure evidence guards register before model compilation', async () => {
  for (const [model, schema] of models) {
    const source = await readFile(new URL('../server/models/' + model + '.ts', import.meta.url), 'utf8');
    const compileAt = source.indexOf("mongoose.model('" + model + "'");
    assert.notEqual(compileAt, -1, model + ' model compilation exists');
    assert.ok(source.indexOf(schema + ".pre('save'") < compileAt, model + ' save guard precedes compilation');
    assert.ok(source.indexOf(schema + '.pre(operation') < compileAt, model + ' query guards precede compilation');
    assert.ok(source.includes("for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'"), model + ' deprecated update query is guarded');
    assert.ok(source.indexOf(schema + ".pre('deleteOne', { document: true, query: false }") < compileAt, model + ' document delete guard precedes compilation');
    assert.ok(source.indexOf(schema + ".static('bulkWrite'") < compileAt, model + ' bulkWrite guard precedes compilation');
    assert.ok(source.indexOf(schema + ".static('bulkSave'") < compileAt, model + ' bulkSave guard precedes compilation');
  }
});
