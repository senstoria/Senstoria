// SFP taxonomy — 7 main families + 47 subfamilies, verbatim from
// https://www.sfp-parfumeurs.com/en/article/olfactive-families-introductions-62
import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  SFP_MAIN_FAMILIES,
  getSubfamilies,
  normalizeFamilyTokens,
} from './sfpFamilies.ts';

describe('SFP olfactive families', () => {
  it('has 7 main families with the exact SFP labels', () => {
    assert.deepStrictEqual(
      SFP_MAIN_FAMILIES.map(f => f.id),
      ['Citrus', 'Floral', 'Fougère', 'Chypre', 'Woody', 'Amber', 'Leather'],
    );
    for (const f of SFP_MAIN_FAMILIES) {
      assert.strictEqual(f.id, f.label);
    }
  });

  it('has 47 subfamilies in total', () => {
    const total = SFP_MAIN_FAMILIES.reduce((n, f) => n + f.subfamilies.length, 0);
    assert.strictEqual(total, 47);
    assert.deepStrictEqual(
      SFP_MAIN_FAMILIES.map(f => f.subfamilies.length),
      [7, 9, 6, 7, 9, 6, 3],
    );
  });

  it('getSubfamilies returns the 9 woody subfamilies; unknown/empty returns []', () => {
    assert.deepStrictEqual(getSubfamilies('Woody'), [
      'Woody',
      'Woody Citrus Coniferous',
      'Woody Spicy',
      'Woody Amber',
      'Woody Aromatic',
      'Woody Spicy Leather',
      'Woody Marine',
      'Woody Fruity',
      'Woody Musky',
    ]);
    assert.deepStrictEqual(getSubfamilies(''), []);
    assert.deepStrictEqual(getSubfamilies('Tidak Ada'), []);
    assert.deepStrictEqual(getSubfamilies('Citrus'), [
      'Citrus',
      'Spicy Citrus',
      'Aromatic Citrus',
      'Floral Chypre Citrus',
      'Woody Citrus',
      'Floral Woody Citrus',
      'Musky Citrus',
    ]);
  });

  it("getSubfamilies resolves the legacy id 'Amber-Oriental' to the Amber entry (Batch 1)", () => {
    const amber = getSubfamilies('Amber');
    assert.ok(amber.includes('Floral Amber'), 'Floriental was renamed Floral Amber');
    assert.ok(!amber.includes('Floriental'));
    assert.deepStrictEqual(getSubfamilies('Amber-Oriental'), amber);
    assert.deepStrictEqual(getSubfamilies('amber-oriental'), amber);
  });

  it('normalizeFamilyTokens maps SFP + legacy values to quiz tokens', () => {
    assert.deepStrictEqual([...normalizeFamilyTokens('Fougère')], ['aromatic']);
    assert.deepStrictEqual([...normalizeFamilyTokens('Citrus')], ['fresh']);
    assert.deepStrictEqual([...normalizeFamilyTokens('Soft Amber')], ['amber']);
    assert.deepStrictEqual([...normalizeFamilyTokens('Leather')], []);
    assert.deepStrictEqual([...normalizeFamilyTokens('Chypre')], []);
    assert.deepStrictEqual([...normalizeFamilyTokens('woody')], ['woody']);
    assert.deepStrictEqual([...normalizeFamilyTokens('amber')], ['amber']);
    assert.deepStrictEqual(
      [...normalizeFamilyTokens('Floral Ambery')].sort(),
      ['amber', 'floral'],
    );
    assert.deepStrictEqual(
      [...normalizeFamilyTokens('Floral Woody Citrus')].sort(),
      ['floral', 'fresh', 'woody'],
    );
    assert.deepStrictEqual([...normalizeFamilyTokens(undefined)], []);
    assert.deepStrictEqual([...normalizeFamilyTokens('')], []);
  });
});
