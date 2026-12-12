import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../server/validation.ts', import.meta.url), 'utf8');

test('profile creation keeps age required', () => {
  assert.match(source, /export const profileSchema\s*=\s*z\.object\(\{[\s\S]*?age:z\.number\(\)\.int\(\)\.min\(18\)\.max\(100\)/);
});

test('profile update schema accepts partial updates', () => {
  assert.match(source, /export const profileUpdateSchema\s*=\s*profileSchema\.partial\(\)/);
});
