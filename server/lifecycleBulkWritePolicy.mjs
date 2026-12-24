export function assertLifecycleBulkWriteForbidden(modelName){
 if(typeof modelName!=="string"||!modelName.trim())throw new TypeError("LIFECYCLE_BULK_WRITE_MODEL_INVALID");
 throw new Error("LIFECYCLE_BULK_WRITE_FORBIDDEN:"+modelName);
}
