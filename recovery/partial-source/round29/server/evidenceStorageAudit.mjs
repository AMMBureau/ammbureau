/**
 * Read-only reconciliation between encrypted evidence objects and metadata.
 * `listMetadata` MUST enumerate every tenant using a trusted system-wide reader;
 * do not pass a normal tenant-scoped Mongoose model query here.
 * Infected evidence files are intentionally deleted after detection; their metadata
 * is retained as an audit record and is not expected to have a backing file.
 */
export async function auditEvidenceStorage({ listMetadata, listFiles }) {
  if (typeof listMetadata !== 'function' || typeof listFiles !== 'function') {
    throw new Error('Evidence storage audit requires listMetadata and listFiles functions.');
  }
  const rows = await listMetadata();
  if (!Array.isArray(rows)) throw new Error('Evidence metadata inventory must be an array.');
  const referenced = new Set();
  const invalidMetadataIds = [];
  let intentionallyPurgedInfectedCount = 0;
  let activeMetadataCount = 0;
  for (const row of rows) {
    if (typeof row?.storageKey !== 'string' || !/^[a-f0-9]{48}$/i.test(row.storageKey)) {
      invalidMetadataIds.push(String(row?._id ?? 'unknown'));
      continue;
    }
    if (row.scanStatus === 'infected') {
      intentionallyPurgedInfectedCount += 1;
      continue;
    }
    activeMetadataCount += 1;
    referenced.add(row.storageKey.toLowerCase());
  }
  const inventory = await listFiles();
  if (!inventory || !Array.isArray(inventory.storageKeys) || !Array.isArray(inventory.unexpectedEntries)) {
    throw new Error('Evidence file inventory has an invalid shape.');
  }
  const files = new Set(inventory.storageKeys.map(key => String(key).toLowerCase()));
  return {
    referencedMetadataCount: rows.length,
    activeMetadataCount,
    validReferencedCount: referenced.size,
    duplicateReferenceCount: activeMetadataCount - referenced.size,
    intentionallyPurgedInfectedCount,
    missingFiles: [...referenced].filter(key => !files.has(key)).sort(),
    orphanFiles: [...files].filter(key => !referenced.has(key)).sort(),
    invalidMetadataIds: invalidMetadataIds.sort(),
    unexpectedEntries: inventory.unexpectedEntries,
  };
}
