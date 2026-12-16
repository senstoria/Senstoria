import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  mainNotes, noteCategory, productSizes,
  rankYouMightLove, rankLayeringSuggestions, edwardsQuadrant,
} from './detailDossier';
import { translations } from './i18n';
import { SEED_PERFUMES, PUBLISHED_PERFUMES, type SeedPerfume } from '../data/seedPerfumes';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const detailSrc = readFileSync(
  path.join(__dirname, '../components/ProductDetailView.tsx'), 'utf-8');

const clubDeNuit = PUBLISHED_PERFUMES.find(p => p.slug === 'armaf-club-de-nuit-intense-man')!;

describe('Detail ala Dossier (15 Des 2026)', () => {
  it('ukuran: Club de Nuit 200 ml dari data, bukan pill hardcoded 30/50/100', () => {
    assert.equal(clubDeNuit.reference_price_size_ml, 200);
    assert.deepEqual(productSizes(clubDeNuit), [200]);
    assert.ok(!detailSrc.includes('[30, 50, 100].map'), 'pill ukuran hardcoded masih ada');
    assert.ok(detailSrc.includes('sizesForProduct.map'));
  });

  it('ukuran: varian menang, tanpa data → [] (tidak dikarang)', () => {
    const base = { ...clubDeNuit };
    assert.deepEqual(productSizes({ ...base, variants: [
      { price_idr: 1, size_ml: 100 }, { price_idr: 2, size_ml: 50 },
      { price_idr: 3, size_ml: 100 }, { price_idr: 4, size_ml: 0 },
    ] }), [50, 100]);
    assert.deepEqual(productSizes({ ...base, reference_price_size_ml: undefined }), []);
  });

  it('main notes: round-robin Top/Heart/Base, dedupe, maks 4', () => {
    assert.deepEqual(mainNotes(clubDeNuit), ['Apple', 'Rose', 'Musk', 'Bergamot']);
    assert.equal(noteCategory('Bergamot'), 'citrus');
    assert.equal(noteCategory('Rose'), 'floral');
    assert.equal(noteCategory('Cedarwood'), 'woody');
    assert.equal(noteCategory('Saffron'), 'spice');
    assert.equal(noteCategory('Amber'), 'amber');
    assert.equal(noteCategory('Musk'), 'musk');
    assert.equal(noteCategory('Pineapple'), 'fruity');
  });

  it('you might love: hanya published, skor > 0, deterministik', () => {
    const ranked = rankYouMightLove(clubDeNuit, SEED_PERFUMES);
    assert.ok(ranked.every(r => r.perfume.data_status === 'published'));
    assert.ok(ranked.every(r => r.perfume.id !== clubDeNuit.id && r.score > 0));
    const again = rankYouMightLove(clubDeNuit, SEED_PERFUMES);
    assert.deepEqual(ranked.map(r => r.perfume.id), again.map(r => r.perfume.id));
    for (let i = 1; i < ranked.length; i++) {
      assert.ok(ranked[i - 1].score >= ranked[i].score);
    }
  });

  it('layering: kuadran komplementer Edwards + berbagi notes', () => {
    assert.equal(edwardsQuadrant('Woody Spicy'), 'Woody');
    assert.equal(edwardsQuadrant('Floral'), 'Floral');
    assert.equal(edwardsQuadrant('Ambery'), 'Ambery');
    assert.equal(edwardsQuadrant('Aromatic'), 'Fresh');
    assert.equal(edwardsQuadrant(undefined), null);
    const suggestions = rankLayeringSuggestions(clubDeNuit, SEED_PERFUMES);
    for (const s of suggestions) {
      assert.equal(s.fromQuadrant, 'Woody');
      assert.equal(s.toQuadrant, 'Floral');
      assert.ok(s.sharedNotes >= 1);
      assert.equal(s.perfume.data_status, 'published');
    }
  });

  it('i18n: kunci Detail Dossier lengkap ID + EN', () => {
    const keys = [
      'detailSearchPill', 'detailShareProduct', 'detailYouMightLove',
      'detailLayeringTitle', 'detailIntensityLabel', 'detailMainNotes',
      'detailAccordionNotes', 'detailAccordionAbout',
      'detailAccordionBuying', 'detailAccordionFaq',
    ] as const;
    for (const key of keys) {
      assert.ok(translations.id.productDetail[key].length > 0, `id.${key}`);
      assert.ok(translations.en.productDetail[key].length > 0, `en.${key}`);
    }
    assert.equal(translations.id.productDetail.detailYouMightLove, 'Kamu mungkin suka');
    assert.equal(translations.en.productDetail.detailYouMightLove, 'You might love');
    assert.equal(translations.id.productDetail.detailLayeringTitle, 'Saran layering');
    assert.equal(translations.en.productDetail.detailLayeringTitle, 'Layering suggestion');
    assert.equal(translations.id.productDetail.detailIntensityLabel, 'Intensitas proyeksi');
    assert.equal(translations.en.productDetail.detailIntensityLabel, 'Projection intensity');
  });

  it('header + galeri + akordeon ada di source', () => {
    for (const marker of [
      'detail-search-pill', 'detail-share-button', 'detail-bag-button',
      'detail-gallery-notes', 'detail-accordion-${id}',
      'detail-intensity', 'detail-main-notes', 'detail-you-might-love',
    ]) assert.ok(detailSrc.includes(marker), marker);
    // Kartu terkait tidak menampilkan harga.
    const cardBlock = detailSrc.slice(
      detailSrc.indexOf('const renderRelatedCard'),
      detailSrc.indexOf('const renderRelatedCard') + 1600);
    assert.ok(!cardBlock.includes('reference_price'), 'harga di kartu terkait');
  });
});

export type { SeedPerfume };
