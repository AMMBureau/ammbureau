export type NormalizedTenantScope = Readonly<{
  tenantId: string;
  tenantSlug: string;
  demoBatchId?: string;
}>;
export function normalizeTenantScope(scope: unknown): NormalizedTenantScope;
