export type Country = Readonly<{ code: string; name: string }>;
export const COUNTRIES: readonly Country[];
export function searchCountries(query: string): readonly Country[];
