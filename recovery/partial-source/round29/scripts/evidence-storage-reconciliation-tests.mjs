import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';
import { writeEvidence, listEvidenceFiles } from '../server/evidenceStorage.mjs';
import { auditEvidenceStorage } from '../server/evidenceStorageAudit.mjs';


test('read-only evidence audit identifies orphan files, missing files and invalid metadata', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ammb-evidence-audit-'));
  const previousDir = process.env.MODERATION_EVIDENCE_DIR;
  const previousKey = process.env.EVIDENCE_ENCRYPTION_KEY;
  process.env.MODERATION_EVIDENCE_DIR = dir;
  process.env.EVIDENCE_ENCRYPTION_KEY = '0123456789abcdef'.repeat(4);
  const present = 'a'.repeat(48), orphan = 'b'.repeat(48), missing = 'c'.repeat(48);
  try {
    await writeEvidence(present, Buffer.from('%PDF-1.4 present'));
    await writeEvidence(orphan, Buffer.from('%PDF-1.4 orphan'));
    await fs.writeFile(path.join(dir, 'unexpected.tmp'), 'not evidence');
    const result = await auditEvidenceStorage({
      listMetadata: async () => [{ _id:'1', storageKey:present }, { _id:'2', storageKey:missing }, { _id:'3', storageKey:'../bad' }, { _id:'4', storageKey:'d'.repeat(48), scanStatus:'infected' }],
      listFiles: listEvidenceFiles,
    });
    assert.deepEqual(result.missingFiles, [missing]);
    assert.deepEqual(result.orphanFiles, [orphan]);
    assert.deepEqual(result.invalidMetadataIds, ['3']);
    assert.equal(result.duplicateReferenceCount, 0);
    assert.equal(result.intentionallyPurgedInfectedCount, 1);
    assert.deepEqual(result.unexpectedEntries, ['unexpected.tmp']);
    assert.equal(await fs.readFile(path.join(dir, `${orphan}.enc`)).then(() => true), true, 'audit must not delete orphan files');
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
    if (previousDir === undefined) delete process.env.MODERATION_EVIDENCE_DIR; else process.env.MODERATION_EVIDENCE_DIR = previousDir;
    if (previousKey === undefined) delete process.env.EVIDENCE_ENCRYPTION_KEY; else process.env.EVIDENCE_ENCRYPTION_KEY = previousKey;
  }
});

test('missing evidence directory is an empty inventory, not a destructive failure', async () => {
  const previousDir = process.env.MODERATION_EVIDENCE_DIR;
  process.env.MODERATION_EVIDENCE_DIR = path.join(os.tmpdir(), `ammb-missing-${process.pid}-${Date.now()}`);
  try { assert.deepEqual(await listEvidenceFiles(), { storageKeys: [], unexpectedEntries: [] }); }
  finally { if (previousDir === undefined) delete process.env.MODERATION_EVIDENCE_DIR; else process.env.MODERATION_EVIDENCE_DIR = previousDir; }
});

test('audit refuses a tenant-scoped model query interface', async () => {
  await assert.rejects(() => auditEvidenceStorage({ evidenceModel: { find() {} }, listFiles: listEvidenceFiles }), /listMetadata and listFiles/);
});

test('infected evidence metadata is retained without requiring a deleted encrypted file', async () => {
  const infectedKey = 'e'.repeat(48);
  const result = await auditEvidenceStorage({
    listMetadata: async () => [{ _id:'infected-1', storageKey:infectedKey, scanStatus:'infected' }],
    listFiles: async () => ({ storageKeys:[], unexpectedEntries:[] }),
  });
  assert.deepEqual(result.missingFiles, []);
  assert.equal(result.intentionallyPurgedInfectedCount, 1);
  assert.equal(result.activeMetadataCount, 0);
});
