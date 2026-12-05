// Fragrance Library (Des 2026) — halaman afiliasi mandiri /fragrancelibrary.
//
// Tes logika murni + penjaga source-level untuk wiring yang hanya ada di
// kode komponen (pola senstoriaN11.test.ts: readFileSync + includes).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { translations } from './i18n.ts';
import {
  affiliateAvailabilityById,
  seedCatalogDocs,
  type PerfumeDoc,
} from './catalog.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const readSrc = (rel: string) => readFileSync(path.join(__dirname, rel), 'utf-8');
const appSrc = () => readSrc('../App.tsx');
const catalogSrc = () => readSrc('../components/CatalogView.tsx');
const librarySrc = () => readSrc('../components/FragranceLibraryView.tsx');

const doc = (over: Partial<PerfumeDoc>): PerfumeDoc => ({
  id: 'prf_x',
  brand: 'Brand',
  name: 'Name',
  data_status: 'published',
  ...over,
} as PerfumeDoc);

// ── Logika gerbang tautan afiliasi ──
test('FragranceLibrary — affiliateAvailabilityById: hanya URL asli yang dihitung ada', () => {
  const avail = affiliateAvailabilityById([
    doc({ id: 'a', affiliate_shopee_url: 'https://shopee.co.id/x', affiliate_tokopedia_url: 'https://tokopedia.com/x' }),
    doc({ id: 'b', affiliate_shopee_url: 'https://shopee.co.id/y' }),
    doc({ id: 'c', affiliate_shopee_url: '', affiliate_tokopedia_url: '   ' }),
    doc({ id: 'd' }),
  ]);
  assert.deepEqual(avail.a, { shopee: true, tokopedia: true });
  assert.deepEqual(avail.b, { shopee: true, tokopedia: false });
  assert.deepEqual(avail.c, { shopee: false, tokopedia: false });
  assert.deepEqual(avail.d, { shopee: false, tokopedia: false });
});

test('FragranceLibrary — affiliateAvailabilityById: draft/review/deleted tidak pernah masuk', () => {
  const avail = affiliateAvailabilityById([
    doc({ id: 'draft', data_status: 'draft', affiliate_shopee_url: 'https://shopee.co.id/x' }),
    doc({ id: 'review', data_status: 'review', affiliate_shopee_url: 'https://shopee.co.id/x' }),
    doc({ id: 'deleted', data_status: 'deleted', affiliate_shopee_url: 'https://shopee.co.id/x' }),
  ]);
  assert.deepEqual(avail, {});
});

test('FragranceLibrary — data seed: 0 produk terbit punya tautan afiliasi (fakta, bukan tebakan)', () => {
  // Seed tidak membawa URL afiliasi sama sekali (shopee_url/tokopedia_url
  // kosong; affiliate_* hanya diisi admin lewat Firestore). Bila suatu hari
  // seed/Firestore berisi tautan, tes ini GAGAL dengan sengaja — perbarui
  // angka ekspektasi, jangan hapus tesnya.
  const docs = seedCatalogDocs();
  const published = docs.filter(d => d.data_status === 'published');
  assert.ok(published.length > 0, 'tidak ada produk terbit di seed');
  const avail = affiliateAvailabilityById(docs);
  assert.equal(Object.keys(avail).length, published.length);
  const withLink = Object.values(avail).filter(v => v.shopee || v.tokopedia);
  assert.equal(withLink.length, 0, `${withLink.length} produk seed ternyata punya tautan afiliasi`);
});

// ── i18n ──
test('FragranceLibrary — i18n: title + subtitle ada di ID + EN, tanpa string kosong', () => {
  for (const locale of ['id', 'en'] as const) {
    const fl = translations[locale].fragranceLibrary;
    assert.equal(fl.title, 'Fragrance Library');
    assert.ok(fl.subtitle.trim().length > 0, `subtitle ${locale} kosong`);
  }
  // Label tombol + disclosure memakai kunci buySheet yang sudah ada.
  for (const locale of ['id', 'en'] as const) {
    assert.ok(translations[locale].buySheet.beliResmiDiShopeeMall.trim().length > 0);
    assert.ok(translations[locale].buySheet.beliResmiDiTokopediaOfficial.trim().length > 0);
    assert.ok(translations[locale].buySheet.kamiBisaMenerimaKomisiJikaKamuMembel.trim().length > 0);
  }
});

// ── Rute ──
test('FragranceLibrary — rute /fragrancelibrary terdaftar di semua tempat wiring', () => {
  const src = appSrc();
  assert.ok(src.includes("type ScreenView = 'home'") && src.includes("'fragranceLibrary'"), 'ScreenView tidak memuat fragranceLibrary');
  assert.ok(src.includes("fragrancelibrary: 'fragranceLibrary'"), 'FEATURE_VIEW_BY_ROUTE tidak memuat fragrancelibrary');
  assert.ok(src.includes("fragranceLibrary: '/fragrancelibrary'"), 'FEATURE_ROUTE_BY_VIEW tidak memuat /fragrancelibrary');
  assert.ok(src.includes('fragranceLibrary: 1,'), 'VIEW_DEPTH tidak memuat fragranceLibrary');
  // Kedua regex jalur (view awal + parseFeaturePath untuk popstate) harus memuatnya.
  const regexHits = src.split('fragrancelibrary)(?:\\/.*)?$').length - 1;
  assert.ok(regexHits >= 2, `hanya ${regexHits} regex jalur memuat fragrancelibrary`);
  assert.ok(src.includes("{view === 'fragranceLibrary' && ("), 'blok render fragranceLibrary tidak ada');
  assert.ok(src.includes('<FragranceLibraryView'), 'FragranceLibraryView tidak dirender');
  assert.ok(src.includes('perfumes={publicPerfumes}'), 'halaman tidak memakai daftar yang sama dengan Katalog');
  assert.ok(src.includes('affiliateLinks={affiliateLinks}'), 'halaman tidak menerima peta tautan afiliasi');
  assert.ok(existsSync(path.join(__dirname, '../components/FragranceLibraryView.tsx')), 'file FragranceLibraryView.tsx tidak ada');
});

// ── Direct open harus sampai ke index.html (SPA) ──
test('FragranceLibrary — vercel.json punya rewrite /fragrancelibrary/:path* → /index.html', () => {
  // 5 Des 2026: /fragrancelibrary 404 di produksi karena rewrite ini
  // tidak ada saat PR #128 merge — buka langsung jatuh ke 404 Vercel,
  // bukan ke SPA. Tanpa catch-all (pola yang sama seperti /admin).
  const vercel = JSON.parse(readFileSync(path.join(__dirname, '../../vercel.json'), 'utf-8')) as {
    rewrites: { source: string; destination: string }[];
  };
  assert.ok(
    vercel.rewrites.some(r => r.source === '/fragrancelibrary/:path*' && r.destination === '/index.html'),
    'vercel.json harus punya rewrite /fragrancelibrary/:path* → /index.html',
  );
  assert.ok(!vercel.rewrites.some(r => r.source === '/:path*' || r.source === '/(.*)'), 'jangan tambah catch-all');
});

// ── Chrome: tanpa tab bar / header / footer / tray ──
test('FragranceLibrary — chrome aplikasi disembunyikan (preseden sharedStory)', () => {
  const src = appSrc();
  assert.ok(src.includes("view !== 'fragranceLibrary' &&"), 'showTabBar tidak mengecualikan fragranceLibrary');
  assert.ok(src.includes("view !== 'sharedStory' && view !== 'admin' && view !== 'fragranceLibrary' && (<header"), 'header (mobile/desktop) tidak mengecualikan fragranceLibrary');
  // PR #127 (footer → Profil): footer dihapus seluruhnya dari App.tsx,
  // jadi fragranceLibrary tidak punya footer karena tidak ada footer sama sekali.
  assert.ok(!src.includes('<footer'), 'App.tsx masih memuat elemen <footer>');
  assert.ok(src.includes("{view !== 'fragranceLibrary' && (\n        <CompareTray"), 'CompareTray tidak digerbang untuk fragranceLibrary');
});

// ── Tanpa tautan masuk dari dalam aplikasi ──
test('FragranceLibrary — tidak ada tautan masuk dari dalam aplikasi (hanya URL langsung)', () => {
  const srcDir = path.join(__dirname, '..');
  const walk = (dir: string): string[] => {
    const out: string[] = [];
    for (const e of readdirSync(dir)) {
      const p = path.join(dir, e);
      if (statSync(p).isDirectory()) {
        if (e === 'node_modules' || e === 'dist') continue;
        out.push(...walk(p));
      } else if (/\.(ts|tsx)$/.test(e) && !e.endsWith('.test.ts')) {
        out.push(p);
      }
    }
    return out;
  };
  const allowedFiles = new Set(['App.tsx', 'CatalogView.tsx', 'FragranceLibraryView.tsx']);
  for (const file of walk(srcDir)) {
    const rel = path.relative(srcDir, file);
    const content = readFileSync(file, 'utf-8');
    for (const line of content.split('\n')) {
      if (!line.includes('fragrancelibrary')) continue;
      assert.ok(allowedFiles.has(path.basename(file)), `${rel} menyebut fragrancelibrary di luar App/wrapper`);
      assert.ok(!line.includes('href'), `${rel}: ada href ke /fragrancelibrary`);
      assert.ok(!line.includes('goViewLink'), `${rel}: ada goViewLink ke fragranceLibrary`);
      assert.ok(!line.includes("setView('fragranceLibrary'"), `${rel}: ada setView literal ke fragranceLibrary`);
    }
  }
  // Tanpa slot tab bar (NAV_TABS adalah satu sumber kebenaran tab bar).
  const nav = readSrc('./discoverNav.ts');
  assert.ok(!nav.includes('fragranceLibrary'), 'NAV_TABS memuat fragranceLibrary — slot tab baru dilarang');
});

// ── Perilaku kartu: tanpa jalan ke Detail, tombol afiliasi tergerbang ──
test('FragranceLibrary — CatalogView mode afiliasi: foto/nama bukan tombol, pill Lihat diganti', () => {
  const src = catalogSrc();
  assert.ok(src.includes('affiliateMode?: boolean;'), 'prop affiliateMode tidak ada');
  assert.ok(src.includes('affiliateLinks?: Record<string, AffiliateAvailability>;'), 'prop affiliateLinks tidak ada');
  // Foto: bukan role=button dalam mode afiliasi (spread kondisional).
  assert.ok(src.includes("affiliateMode ? {} : {"), 'foto tidak memakai spread kondisional affiliateMode');
  // Nama: teks biasa dalam mode afiliasi.
  assert.ok(src.includes('{affiliateMode ? (\n                                perfume.name'), 'nama tidak dirender sebagai teks biasa dalam mode afiliasi');
  // Pill Lihat diganti tombol afiliasi.
  assert.ok(src.includes('{affiliateMode ? (\n                            renderAffiliateButtons(perfume.id)'), 'pill Lihat tidak diganti tombol afiliasi');
  // Toggle Compare disembunyikan dalam mode afiliasi.
  assert.ok(src.includes('{!affiliateMode && ('), 'toggle Compare tidak disembunyikan dalam mode afiliasi');
});

test('FragranceLibrary — tombol afiliasi hanya tampil bila ada tautan asli, lewat /go', () => {
  const src = catalogSrc();
  assert.ok(src.includes('const links = affiliateLinks[perfumeId];'), 'gerbang tidak membaca affiliateLinks per id');
  assert.ok(src.includes('if (!links || (!links.shopee && !links.tokopedia)) return null;'), 'tanpa tautan tidak mengembalikan null');
  assert.ok(src.includes("goUrl(perfumeId, 'shopee', 'fragrance_library')"), 'tombol Shopee tidak memakai goUrl');
  assert.ok(src.includes("goUrl(perfumeId, 'tokopedia', 'fragrance_library')"), 'tombol Tokopedia tidak memakai goUrl');
  assert.ok(src.includes('rel="sponsored nofollow noopener"'), 'tautan afiliasi tanpa rel sponsored/nofollow');
  // TANPA harga di tombol afiliasi (J-12): potongan fungsi tidak menyebut harga.
  const start = src.indexOf('const renderAffiliateButtons');
  const end = src.indexOf('// Tahap 2 (§4): keadaan error', start);
  assert.ok(start !== -1 && end !== -1, 'fungsi renderAffiliateButtons tidak ditemukan');
  const fn = src.slice(start, end);
  assert.ok(!fn.includes('reference_price_idr'), 'tombol afiliasi menyebut harga');
  assert.ok(!fn.includes('formatCurrency'), 'tombol afiliasi memakai formatCurrency');
});

test('FragranceLibrary — wrapper: daftar sama, no-op anti-navigasi, tanpa harga', () => {
  const src = librarySrc();
  assert.ok(src.includes('affiliateMode'), 'wrapper tidak mengaktifkan affiliateMode');
  assert.ok(src.includes('affiliateLinks={affiliateLinks}'), 'wrapper tidak meneruskan affiliateLinks');
  assert.ok(src.includes('onSelectPerfume={() => {}}'), 'wrapper tidak memakai no-op onSelectPerfume');
  assert.ok(src.includes('compareIds={[]}'), 'wrapper tidak mengosongkan compareIds');
  assert.ok(src.includes('onToggleCompare={() => {}}'), 'wrapper tidak memakai no-op onToggleCompare');
  assert.ok(!src.includes('reference_price_idr'), 'wrapper menyebut harga');
  assert.ok(!src.includes('formatCurrency'), 'wrapper memakai formatCurrency');
});
