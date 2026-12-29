import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { assertBalancedJournal } from '../financeLedgerPolicy.mjs';

const JournalLineSchema = new Schema({
  accountCode: { type: String, required: true, trim: true, maxlength: 128 },
  fundClass: { type: String, required: true, trim: true, maxlength: 128 },
  side: { type: String, required: true, enum: ['debit', 'credit'] },
  amountMinor: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
}, { _id: false, strict: 'throw' });

const FinanceJournalSchema = new Schema({
  journalId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  idempotencyKey: { type: String, required: true, immutable: true, trim: true, maxlength: 180 },
  payloadHash: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  ledgerMode: { type: String, required: true, immutable: true, enum: ['shadow'], default: 'shadow' },
  effectiveAt: { type: Date, required: true, immutable: true },
  currency: { type: String, required: true, immutable: true, match: /^[A-Z]{3}$/ },
  lines: { type: [JournalLineSchema], required: true, immutable: true },
  sourceType: { type: String, required: true, immutable: true, trim: true, maxlength: 80 },
  sourceId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  createdBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
  reversalOfJournalId: { type: String, immutable: true, maxlength: 128 },
  reasonCode: { type: String, immutable: true, maxlength: 128 },
}, { timestamps: true, versionKey: false, strict: 'throw' });

FinanceJournalSchema.plugin(tenantIsolationPlugin);
FinanceJournalSchema.index({ tenantId: 1, journalId: 1 }, { unique: true });
FinanceJournalSchema.index({ tenantId: 1, idempotencyKey: 1 }, { unique: true });
FinanceJournalSchema.index({ tenantId: 1, sourceType: 1, sourceId: 1 });
FinanceJournalSchema.index(
  { tenantId: 1, reversalOfJournalId: 1 },
  { unique: true, partialFilterExpression: { reversalOfJournalId: { $type: 'string' } }, name: 'tenant_unique_finance_journal_reversal' }
);

FinanceJournalSchema.pre('validate', function () {
  try {
    assertBalancedJournal({
      journalId: this.journalId,
      currency: this.currency,
      lines: (this.lines || []).map((line: any) => ({
        accountCode: line.accountCode,
        fundClass: line.fundClass,
        side: line.side,
        amountMinor: line.amountMinor,
      })),
    });
  } catch {
    this.invalidate('lines', 'Journal must balance independently within each fund class using integer minor units.');
  }
});
FinanceJournalSchema.pre('validate', function () {
  if (this.reversalOfJournalId && (!this.reasonCode || this.reversalOfJournalId === this.journalId)) {
    this.invalidate('reversalOfJournalId', 'A reversal must reference a different original journal and include a reason code.');
  }
  if (!this.reversalOfJournalId && this.reasonCode) {
    this.invalidate('reasonCode', 'A reversal reason code requires an original journal reference.');
  }
});
FinanceJournalSchema.pre('save', function () {
  if (!this.isNew) throw new Error('FINANCE_JOURNAL_APPEND_ONLY');
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove', 'insertMany'] as const) {
  FinanceJournalSchema.pre(operation as any, function () {
    throw new Error('FINANCE_JOURNAL_APPEND_ONLY');
  });
}
FinanceJournalSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('FINANCE_JOURNAL_APPEND_ONLY');
});
FinanceJournalSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('FinanceJournal'); });
FinanceJournalSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('FinanceJournal'); });

export default mongoose.models.FinanceJournal || mongoose.model('FinanceJournal', FinanceJournalSchema);
