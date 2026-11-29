// Brands — Firestore collection /brands (founder decision 29 Nov 2026).
// Only pure functions are unit-tested here; loadBrands/createBrand/
// updateBrand need Firestore live and are verified there, except the
// null-db guard for loadBrands.
import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  parseBrandDoc,
  validateBrandForSave,
  loadBrands,
  createBrand,
  updateBrand,
} from './brands.ts';

describe('brands — parseBrandDoc', () => {
  it('parses a valid brand and trims the name', () => {
    const brand = parseBrandDoc('b1', { name: '  HMNS  ', origin: 'ID' });
    assert.ok(brand);
    assert.strictEqual(brand.id, 'b1');
    assert.strictEqual(brand.name, 'HMNS');
    assert.strictEqual(brand.origin, 'ID');
  });

  it('returns null for missing/blank name', () => {
    assert.strictEqual(parseBrandDoc('b1', { origin: 'ID' }), null);
    assert.strictEqual(parseBrandDoc('b1', { name: '   ', origin: 'ID' }), null);
    assert.strictEqual(parseBrandDoc('b1', { name: 42, origin: 'ID' }), null);
  });

  it('returns null for missing/invalid origin', () => {
    assert.strictEqual(parseBrandDoc('b1', { name: 'HMNS' }), null);
    assert.strictEqual(parseBrandDoc('b1', { name: 'HMNS', origin: 'XX' }), null);
    assert.strictEqual(parseBrandDoc('b1', { name: 'HMNS', origin: 'INT' })?.origin, 'INT');
  });

  it('returns null for non-object data', () => {
    assert.strictEqual(parseBrandDoc('b1', null), null);
    assert.strictEqual(parseBrandDoc('b1', 'HMNS'), null);
  });
});

describe('brands — validateBrandForSave', () => {
  it('requires name and a valid origin', () => {
    const missingName = validateBrandForSave({ origin: 'ID' });
    assert.ok(missingName.some(r => r.field === 'name'));
    assert.match(missingName.find(r => r.field === 'name')!.message, /Nama brand wajib diisi/);

    const badOrigin = validateBrandForSave({ name: 'HMNS', origin: 'XX' as 'ID' });
    assert.ok(badOrigin.some(r => r.field === 'origin'));
    assert.match(badOrigin.find(r => r.field === 'origin')!.message, /Asal brand wajib dipilih/);
  });

  it('passes for a valid brand', () => {
    assert.deepStrictEqual(validateBrandForSave({ name: 'HMNS', origin: 'ID' }), []);
  });
});

describe('brands — Firestore guards (no live db)', () => {
  it('loadBrands(null) resolves to []', async () => {
    assert.deepStrictEqual(await loadBrands(null), []);
  });

  it('createBrand/updateBrand throw when db is null', async () => {
    await assert.rejects(() => createBrand(null, { name: 'HMNS', origin: 'ID' }));
    await assert.rejects(() =>
      updateBrand(null, { id: 'b1', name: 'HMNS', origin: 'ID' }),
    );
  });
});
