import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const models = [
  ['Report', 'REPORT'],
  ['ModerationCase', 'MODERATIONCASE'],
  ['ModerationAppeal', 'MODERATIONAPPEAL'],
  ['ModerationEvidence', 'MODERATIONEVIDENCE'],
  ['VerificationCase', 'VERIFICATIONCASE'],
];

for (const [model, errorName] of models) {
  test(`${model} blocks bulkWrite and bulkSave before model compilation`, async () => {
    const source = await readFile(new URL(`./models/${model}.ts`, import.meta.url), 'utf8');
    assert.match(source, /import \{ assertLifecycleBulkWriteForbidden \} from '\.\.\/lifecycleBulkWritePolicy\.mjs';/);
    assert.match(source, new RegExp(`${model}Schema\\.static\\('bulkWrite', function \\(\\) \\{ assertLifecycleBulkWriteForbidden\\('${model}'\\); \\}\\);`));
    assert.match(source, new RegExp(`${model}Schema\\.static\\('bulkSave', function \\(\\) \\{ assertLifecycleBulkWriteForbidden\\('${model}'\\); \\}\\);`));
    assert.ok(source.indexOf(`${model}Schema.static('bulkWrite'`) < source.indexOf(`mongoose.model('${model}'`));
    assert.ok(errorName.length > 0);
  });
}
