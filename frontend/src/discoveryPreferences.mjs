import { COUNTRIES } from "./countries.mjs";

export const DISCOVERY_COUNTRY_PREFERENCES_KEY = "ammb.discovery.country-preferences.v1";
const VALID_CODES = new Set(COUNTRIES.map(({ code }) => code));

function getLocalStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** Read browser-local preview preferences. Invalid, stale or unavailable storage safely falls back to no restriction. */
export function readCountryPreferences(storage = getLocalStorage()) {
  if (!storage) return [];
  try {
    if (typeof storage.getItem !== "function") return [];
    const raw = storage.getItem(DISCOVERY_COUNTRY_PREFERENCES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((code) => typeof code === "string" && VALID_CODES.has(code)))].sort();
  } catch {
    return [];
  }
}

function snapshotCountryCodes(codes) {
  if (!Array.isArray(codes) || Object.getPrototypeOf(codes) !== Array.prototype) return [];
  const lengthDescriptor = Object.getOwnPropertyDescriptor(codes, "length");
  if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
      !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 ||
      lengthDescriptor.value > COUNTRIES.length) return [];
  const length = lengthDescriptor.value;
  const keys = Reflect.ownKeys(codes);
  if (keys.length !== length + 1 ||
      keys.some((key) => key !== "length" &&
        (typeof key !== "string" || !/^(0|[1-9]\\d*)$/.test(key) || Number(key) >= length))) return [];
  const result = [];
  for (let index = 0; index < length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(codes, String(index));
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return [];
    const code = descriptor.value;
    if (typeof code === "string" && VALID_CODES.has(code)) result.push(code);
  }
  return result;
}

/** Persist only recognized ISO alpha-2 codes in browser-local storage; this is not account or server persistence. */
export function writeCountryPreferences(codes, storage = getLocalStorage()) {
  if (!storage) return false;
  try {
    if (typeof storage.setItem !== "function") return false;
    const normalized = [...new Set(snapshotCountryCodes(codes))].sort();
    storage.setItem(DISCOVERY_COUNTRY_PREFERENCES_KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}
