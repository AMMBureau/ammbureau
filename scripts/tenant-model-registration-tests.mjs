import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const modelsDir = path.join(root, 'server', 'models');
const files = (await readdir(modelsDir)).filter((name) => name.endsWith('.ts') && name !== 'Tenant.ts').sort();
test('every tenant-owned model imports and registers tenantIsolationPlugin', async () => {
  assert.ok(files.length > 0, 'tenant model inventory must not be empty');
  const missing = [];
  for (const name of files) {
    const source = await readFile(path.join(modelsDir, name), 'utf8');
    if (!/import\s*\{\s*tenantIsolationPlugin\s*\}\s*from\s*['"]\.\.\/tenantContext\.js['"]/.test(source) ||
        !/\w+Schema\.plugin\(tenantIsolationPlugin\)/.test(source)) missing.push(name);
  }
  assert.deepEqual(missing, [], `tenant-owned models missing plugin registration: ${missing.join(', ')}`);
});
test('cross-border transfer approvals enforce separation of duties and evidence lifecycle', async () => {
  const source = await readFile(path.join(modelsDir, 'CrossBorderTransferAssessment.ts'), 'utf8');
  assert.match(source, /String\(this\.createdBy\) === String\(this\.approvedBy\)/);
  assert.match(source, /creator cannot approve their own transfer assessment/);
  assert.match(source, /this\.status === 'revoked'[\s\S]*?this\.revokedAt[\s\S]*?this\.revokedBy[\s\S]*?this\.revocationReason/);
  assert.match(source, /this\.highRisk === true && this\.dpiaStatus !== 'approved'/);
  assert.match(source, /this\.expiresAt <= this\.approvedAt/);
});

test('data-rights request model enforces independent reviewer and approver identities', async () => {
  const source = await readFile(path.join(modelsDir, 'DataRightsRequest.ts'), 'utf8');
  assert.match(source, /approvedBy: \{ type: Schema\.Types\.ObjectId/);
  assert.match(source, /this\.accountId && this\.reviewedBy/);
  assert.match(source, /String\(this\.accountId\) === String\(this\.reviewedBy\)/);
  assert.match(source, /request subject cannot review their own request/);
  assert.match(source, /this\.accountId && this\.approvedBy/);
  assert.match(source, /String\(this\.accountId\) === String\(this\.approvedBy\)/);
  assert.match(source, /request subject cannot approve their own request/);
  assert.match(source, /this\.approvedBy && !this\.reviewedBy/);
  assert.match(source, /approval requires a recorded independent reviewer/);
  assert.match(source, /this\.status === 'approved' && \(!this\.approvedBy \|\| !this\.approvedAt\)/);
  assert.match(source, /require approver identity and timestamp/);
  assert.match(source, /String\(this\.reviewedBy\) === String\(this\.approvedBy\)/);
  assert.match(source, /reviewer and approver must be different accounts/);
});

test('global Tenant registry is intentionally excluded from tenant-owned model plugin registration', async () => {
  const source = await readFile(path.join(modelsDir, 'Tenant.ts'), 'utf8');
  assert.doesNotMatch(source, /tenantIsolationPlugin/);
});

test('new tenant document saves overwrite caller-supplied demo provenance with trusted scope', async () => {
  const source = await readFile(path.join(root, 'server', 'tenantContext.ts'), 'utf8');
  assert.match(source, /if \(this\.isNew\)\s*\{[\s\S]*?this\.set\('demoBatchId', scope\.demoBatchId \|\| undefined\);[\s\S]*?this\.set\('isDemoData', Boolean\(scope\.demoBatchId\)\);/);
});
test('existing tenant document saves reject attempts to alter demo provenance', async () => {
  const source = await readFile(path.join(root, 'server', 'tenantContext.ts'), 'utf8');
  assert.match(source, /else if \(this\.isModified\('demoBatchId'\) \|\| this\.isModified\('isDemoData'\)\)/);
  assert.match(source, /Demo-data provenance is server-managed and cannot be changed through document saves/);
});
test('tenant insertMany overwrites caller-supplied demo provenance for every row', async () => {
  const source = await readFile(path.join(root, 'server', 'tenantContext.ts'), 'utf8');
  assert.match(source, /doc\.demoBatchId = scope\.demoBatchId \|\| undefined;/);
  assert.match(source, /doc\.isDemoData = Boolean\(scope\.demoBatchId\);/);
});

test('tenant query updates reject caller attempts to forge demo provenance', async () => {
  const source = await readFile(path.join(root, 'server', 'tenantContext.ts'), 'utf8');
  assert.match(source, /hasUnsafeTenantUpdate\(update\)/);
  assert.match(source, /setOnInsert\.demoBatchId = scope\.demoBatchId \|\| undefined;/);
  assert.match(source, /setOnInsert\.isDemoData = Boolean\(scope\.demoBatchId\);/);
  assert.match(source, /if \(this\.getOptions\(\)\.upsert\)\s*\{[\s\S]*?demoBatchId: scope\.demoBatchId \|\| undefined,[\s\S]*?isDemoData: Boolean\(scope\.demoBatchId\)/);
});

test('tenant isolation plugin registers Model.bulkWrite and Model.bulkSave overrides before tenant model compilation', async () => {
  const plugin = await readFile(path.join(root, 'server', 'tenantContext.ts'), 'utf8');
  assert.match(plugin, /schema\.static\('bulkWrite',[\s\S]*?assertTenantBulkWriteForbidden\('bulkWrite'/);
  assert.match(plugin, /schema\.static\('bulkSave',[\s\S]*?assertTenantBulkWriteForbidden\('bulkSave'/);
  assert.match(plugin, /schema\.static\('watch',[\s\S]*?TENANT_CHANGE_STREAM_FORBIDDEN/);
  for (const name of files) {
    const source = await readFile(path.join(modelsDir, name), 'utf8');
    const pluginAt = source.indexOf('.plugin(tenantIsolationPlugin)');
    const compileAt = source.indexOf('mongoose.model(');
    assert.ok(pluginAt >= 0 && compileAt > pluginAt, name + ' must apply tenant bulk guards before model compilation');
  }
});

test('auth token ownership, secret hash, purpose and expiry are immutable after issuance', async () => {
  const source = await readFile(path.join(modelsDir, 'AuthToken.ts'), 'utf8');
  for (const field of ['accountId', 'tokenHash', 'purpose', 'expiresAt']) {
    const declaration = source.split('\n').find((line) => line.trimStart().startsWith(field + ':'));
    assert.ok(declaration, field + ' declaration must exist');
    assert.ok(declaration.includes('immutable: true'), field + ' must be immutable after token issuance');
  }
  assert.ok(source.includes('consumedAt: { type: Date }'), 'one-time consumption remains mutable');
});

test('block relationship actor and target cannot be reassigned after creation', async () => {
  const source = await readFile(path.join(modelsDir, 'Block.ts'), 'utf8');
  for (const field of ['blockerId', 'blockedAccountId']) {
    const declaration = source.split('\n').find((line) => line.trimStart().startsWith(field + ':'));
    assert.ok(declaration, field + ' declaration must exist');
    assert.ok(declaration.includes('immutable: true'), field + ' must be immutable');
  }
});

test('introduction participant identities cannot be reassigned after creation', async () => {
  const source = await readFile(path.join(modelsDir, 'Introduction.ts'), 'utf8');
  for (const field of ['requesterId', 'recipientId']) {
    const declaration = source.split('\n').find((line) => line.includes(field + ':'));
    assert.ok(declaration, field + ' declaration must exist');
    assert.ok(declaration.includes('immutable:true'), field + ' must be immutable');
  }
});

test('member ownership cannot be reassigned to another account', async () => {
  const source = await readFile(path.join(modelsDir, 'Member.ts'), 'utf8');
  const declaration = source.split('\n').find((line) => line.trimStart().startsWith('accountId:'));
  assert.ok(declaration);
  assert.ok(declaration.includes('immutable: true'));
});

test('account tenant ownership cannot be reassigned after provisioning', async () => {
  const source = await readFile(path.join(modelsDir, 'Account.ts'), 'utf8');
  const declaration = source.split('\n').find((line) => line.trimStart().startsWith('tenantId:'));
  assert.ok(declaration);
  assert.ok(declaration.includes('immutable: true'));
});

test('Wali relationship member ownership cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'WaliRelationship.ts'), 'utf8');
  const declaration = source.split('\n').find((line) => line.trimStart().startsWith('memberId:'));
  assert.ok(declaration);
  assert.ok(declaration.includes('immutable: true'));
});

test('notification preference ownership cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'NotificationPreference.ts'), 'utf8');
  const declaration = source.split('\n').find((line) => line.trimStart().startsWith('accountId:'));
  assert.ok(declaration);
  assert.ok(declaration.includes('immutable: true'));
});

test('saved search ownership cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'SavedSearch.ts'), 'utf8');
  const declaration = source.split('\n').find((line) => line.trimStart().startsWith('accountId:'));
  assert.ok(declaration);
  assert.ok(declaration.includes('immutable: true'));
});

test('event organizer and registration account identities cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'Event.ts'), 'utf8');
  for (const field of ['organizerId', 'accountId']) {
    const declaration = source.split('\n').find((line) => line.includes(field + ':'));
    assert.ok(declaration, field + ' declaration must exist');
    assert.ok(declaration.includes('immutable:true'), field + ' must be immutable');
  }
});

test('appointment member ownership cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'Appointment.ts'), 'utf8');
  const declaration = source.split('\n').find((line) => line.includes('memberId:'));
  assert.ok(declaration);
  assert.ok(declaration.includes('immutable:true'));
});

test('mahr agreement ownership cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'MahrAgreement.ts'), 'utf8');
  const declaration = source.split('\n').find((line) => line.includes('accountId:'));
  assert.ok(declaration);
  assert.ok(declaration.includes('immutable:true'));
});

test('nikah checklist ownership cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'NikahChecklist.ts'), 'utf8');
  const declaration = source.split('\n').find((line) => line.includes('accountId:'));
  assert.ok(declaration);
  assert.ok(declaration.includes('immutable:true'));
});

test('tenant-owned schemas make tenantId immutable at plugin registration', async () => {
  const source = await readFile(path.join(root, 'server', 'tenantContext.ts'), 'utf8');
  assert.match(source, /tenantId:\s*\{[^}]*immutable:\s*true/);
  assert.match(source, /schema\.path\('tenantId'\)\?\.immutable\(true\)/);
});

test('tenant creator identity cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'Tenant.ts'), 'utf8');
  const declaration = source.split('\n').find((line) => line.includes('createdByPlatformAccountId:'));
  assert.ok(declaration);
  assert.match(declaration, /immutable:\s*true/);
});

test('data-rights request subject identity cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'DataRightsRequest.ts'), 'utf8');
  const declaration = source.split('\n').find((line) => line.includes('accountId:'));
  assert.ok(declaration);
  assert.match(declaration, /immutable:\s*true/);
});

test('erasure plan request, subject and preview actor identities cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'ErasurePlan.ts'), 'utf8');
  for (const field of ['requestId', 'accountId', 'previewedBy']) {
    const declaration = source.split('\n').find((line) => line.includes(field + ':'));
    assert.ok(declaration, field + ' declaration must exist');
    assert.match(declaration, /immutable:\s*true/, field + ' must be immutable');
  }
});

test('consent record subject identity cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'ConsentRecord.ts'), 'utf8');
  assert.match(source, /accountId:\s*\{[^}]*immutable:\s*true/);
});

test('erasure receipt provenance and digest identities cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'ErasureReceipt.ts'), 'utf8');
  for (const field of ['requestId', 'planId', 'subjectPseudonym', 'digest', 'issuedAt', 'issuedBy']) {
    const declaration = source.match(new RegExp(field + ':\\s*\\{[^\\n]*?immutable:\\s*true'));
    assert.ok(declaration, field + ' must be declared immutable');
  }
});

test('transfer assessment key, subject and legal-scope identities cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'CrossBorderTransferAssessment.ts'), 'utf8');
  const assessmentSchema = source.slice(source.indexOf('const CrossBorderTransferAssessmentSchema ='));
  for (const field of ['assessmentKey', 'originCountry', 'destinationCountry', 'recipientId', 'recipientType', 'purpose', 'dataCategories', 'processorIds', 'governingRegime', 'legalRuleSetVersion', 'createdBy']) {
    const declaration = assessmentSchema.split('\n').find((line) => line.trimStart().startsWith(field + ':'));
    assert.ok(declaration, field + ' declaration must exist');
    assert.match(declaration, /immutable:\s*true/, field + ' must be immutable on the assessment');
  }
});

test('legal hold target and creator identities cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'ErasureLegalHold.ts'), 'utf8');
  for (const field of ['targetType', 'targetId', 'createdBy']) {
    const declaration = source.split('\n').find((line) => line.trimStart().startsWith(field + ':'));
    assert.ok(declaration, field + ' declaration must exist');
    assert.match(declaration, /immutable:\s*true/);
  }
});

test('report reporter and subject identities cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'Report.ts'), 'utf8');
  for (const field of ['reporterId', 'reportedAccountId', 'caseId']) {
    assert.match(source, new RegExp(field + ':\\s*\\{[^}]*immutable:\\s*true'));
  }
});

test('verification case subject identity cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'VerificationCase.ts'), 'utf8');
  assert.match(source, /accountId:\s*\{[^}]*immutable:\s*true/);
});

test('moderation case number, source report, reporter and subject identities cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'ModerationCase.ts'), 'utf8');
  for (const field of ['caseNumber', 'sourceReportId', 'reporterId', 'subjectAccountId']) {
    assert.match(source, new RegExp(field + ':\\s*\\{[^}]*immutable:\\s*true'));
  }
});

test('appeal case and appellant identities cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'ModerationAppeal.ts'), 'utf8');
  for (const field of ['caseId', 'appellantId']) {
    assert.match(source, new RegExp(field + ':\\s*\\{[^}]*immutable:\\s*true'));
  }
});

test('notification outbox recipient and idempotency identity cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'NotificationOutbox.ts'), 'utf8');
  for (const field of ['recipientAccountId', 'idempotencyKey']) {
    assert.match(source, new RegExp(field + ':\\s*\\{[^}]*immutable:\\s*true'));
  }
});

test('audit event actor and target identities cannot be reassigned', async () => {
  const source = await readFile(path.join(modelsDir, 'AuditLog.ts'), 'utf8');
  for (const field of ['actorId', 'targetType', 'targetId']) {
    assert.match(source, new RegExp(field + ':\\s*\\{[^}]*immutable:\\s*true'));
  }
});


async function collectSourceFiles(directory, prefix, relative = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  const collected = [];
  for (const entry of entries) {
    const childRelative = relative ? relative + '/' + entry.name : entry.name;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) collected.push(...await collectSourceFiles(absolute, prefix, childRelative));
    else if (entry.isFile() && /\.(?:mjs|js|cjs|ts)$/.test(entry.name) &&
        !/\.(?:test|spec)\./i.test(entry.name) && !/-tests\./i.test(entry.name) &&
        !entry.name.endsWith('.d.mts')) {
      collected.push({ absolute, relative: prefix + '/' + childRelative });
    }
  }
  return collected;
}

test('raw MongoDB collection access remains confined to the explicitly gated index migration across server and operational scripts', async () => {
  const sourceFiles = [
    ...await collectSourceFiles(path.join(root, 'server'), 'server'),
    ...await collectSourceFiles(path.join(root, 'scripts'), 'scripts'),
  ];
  const rawAccessPatterns = [
    /\b(?:db|database)\.collection\s*\(/,
    /\bmongoose\.connection\b/,
    /\bMongoClient\b/,
    /\bconnection\.db\b/,
    /\bgetClient\s*\(/,
  ];
  const approvedMigration = 'server/activeRequestIndexPreflight.mjs';
  const unexpected = [];
  for (const file of sourceFiles) {
    const source = await readFile(file.absolute, 'utf8');
    for (const pattern of rawAccessPatterns) {
      if (pattern.test(source) && file.relative !== approvedMigration) {
        unexpected.push(file.relative + ' matches ' + pattern);
      }
    }
  }
  assert.deepEqual(unexpected, [], 'raw MongoDB access must remain in the explicitly gated migration module');
});

test('legacy Mongoose update queries pass through the same tenant scope and safety middleware', async () => {
  const source = await readFile(path.join(root, 'server', 'tenantContext.ts'), 'utf8');
  assert.match(source, /const queryOps = \[[^\]]*['"]update['"][^\]]*\]/);
  assert.match(source, /for \(const operation of queryOps\) schema\.pre\(operation, function \(next\)/);
  assert.match(source, /if \(hasUnsafeTenantFilter\(current\)\)/);
  assert.match(source, /if \(hasUnsafeTenantUpdate\(update\)\)/);
  assert.match(source, /this\.where\(\{ tenantId: scope\.tenantId \}\)/);
});

test('FinanceJournal is tenant-isolated, append-only, idempotent and shadow-only', async () => {
  const source = await readFile(path.join(modelsDir, 'FinanceJournal.ts'), 'utf8');
  assert.match(source, /import\s*\{\s*tenantIsolationPlugin\s*\}\s*from\s*['"]\.\.\/tenantContext\.js['"]/);
  assert.match(source, /FinanceJournalSchema\.plugin\(tenantIsolationPlugin\)/);
  assert.match(source, /ledgerMode:\s*\{[^}]*enum:\s*\['shadow'\]/);
  assert.match(source, /idempotencyKey:\s*\{[^}]*immutable:\s*true/);
  assert.match(source, /payloadHash:\s*\{[^}]*immutable:\s*true/);
  assert.match(source, /FinanceJournalSchema\.index\(\{\s*tenantId:\s*1,\s*idempotencyKey:\s*1\s*\},\s*\{\s*unique:\s*true\s*\}\)/);
  assert.match(source, /tenant_unique_finance_journal_reversal/);
  assert.match(source, /FINANCE_JOURNAL_APPEND_ONLY/);
  assert.match(source, /FinanceJournalSchema\.pre\('insertMany'/);
  assert.match(source, /FinanceJournalSchema\.static\('bulkWrite'/);
  assert.match(source, /reversalOfJournalId[\s\S]*?reasonCode/);
});

test('transactional FMP journal service uses the shared tenant mutation transaction', async () => {
  const source = await readFile(path.join(root, 'server', 'financeJournalAppendService.mjs'), 'utf8');
  assert.match(source, /import\s*\{\s*commitTenantMutation\s*\}\s*from\s*["']\.\/tenantMutationTransaction\.mjs["']/);
  assert.match(source, /ledgerMode:\s*["']shadow["']/);
  assert.match(source, /FMP_JOURNAL_IDEMPOTENCY_CONFLICT/);
  assert.match(source, /FMP_JOURNAL_REVERSAL_CONTENT_MISMATCH/);
  assert.match(source, /action:\s*["']finance\.shadow_journal\.append["']/);
});
