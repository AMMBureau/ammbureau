# Round720 — Tenant-scoped append-only FMP journal records

- Status: proposed; pending CI and database integration.
- Model: `server/models/FinanceJournal.ts`
- Validation: `server/financeLedgerPolicy.mjs`
- Tests: `server/financeJournalModelGuards.test.mjs`

The new FinanceJournal model persists validated journal evidence under the tenant-isolation plugin. Every fund class must balance independently in integer minor units and a single currency. The model uses immutable journal metadata and lines, unique tenant-scoped journal and idempotency keys, and append-only protections against document updates, query updates, replacements, bulk writes, insertMany and deletion.

The existing transaction coordinator can be used by a future authorized posting service to create a journal record with its audit event and outbox rows in one MongoDB transaction. This PR does not create a posting route, chart of accounts, account balance projection, period close, reconciliation, bank integration, ROI payable, wallet or payout adapter. Persisting a balanced journal record is not evidence that funds were received, cleared or settled.

FMP remains non-operational for real funds and all ROI/payout activation gates remain disabled. Replica-set integration tests, financial approval controls, independent reconciliation and jurisdiction-specific compliance sign-off remain required.
