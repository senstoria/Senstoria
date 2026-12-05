// Discover (Des 2026) — hub penemuan aroma di slot tab ke-4.
//
// Tes logika murni + penjaga source-level untuk wiring yang hanya ada di
// kode komponen (pola senstoriaN11.test.ts: readFileSync + includes).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { translations } from './i18n.ts';
import { DISCOVER_CARDS, DISCOVER_ROUTE, NAV_TABS } from './discoverNav.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const readSrc = (rel: string) => readFileSync(path.join(__dirname, rel), 'utf-8');

// ── Daftar tab nav (satu sumber kebenaran untuk tab bar App.tsx) ──
test('Discover — tab bar: 5 tab, Discover slot ke-4, tanpa Katalog', () => {
  assert.equal(NAV_TABS.length, 5);
  assert.deepEqual(
    NAV_TABS.map(t => t.view),
    ['home', 'library', 'diary', 'discover', 'profile'],
  );
  assert.equal(NAV_TABS[3].view, 'discover');
  assert.equal(NAV_TABS[3].href, '/discover');
  // deepEqual di atas sudah membuktikan tidak ada 'catalog' di daftar view.
  assert.ok(!NAV_TABS.some(t => t.href === '/catalog'), 'href /catalog masih di daftar tab');
  assert.equal(DISCOVER_ROUTE, '/discover');
});

// ── Empat kartu hub (urutan dikunci) ──
test('Discover — 4 kartu berurutan: Kurator, Finder, Try it First, Wishlist', () => {
  assert.deepEqual(
    DISCOVER_CARDS.map(c => c.id),
    ['curator', 'finder', 'tryItFirst', 'wishlist'],
  );
  assert.deepEqual(
    DISCOVER_CARDS.map(c => c.view),
    ['curator', 'finder', 'tryItFirst', 'wishlist'],
  );
  assert.deepEqual(
    DISCOVER_CARDS.map(c => c.route),
    ['/tanya-kurator', '/finder', '/try-it-first', '/wishlist'],
  );
});

// ── i18n ──
test('Discover — i18n: label tab + semua kartu ada di ID + EN, tanpa string kosong', () => {
  assert.equal(translations.id.nav.discover, 'Temukan');
  assert.equal(translations.en.nav.discover, 'Discover');
  const keys = [
    'title', 'intro',
    'curatorTitle', 'curatorBody',
    'finderTitle', 'finderBody',
    'tryItFirstTitle', 'tryItFirstBody',
    'wishlistTitle', 'wishlistBody',
  ] as const;
  for (const locale of ['id', 'en'] as const) {
    const d = translations[locale].discoverView;
    for (const key of keys) {
      assert.ok(d[key] && d[key].length > 0, `${locale}.discoverView.${key} kosong`);
    }
  }
  // Copy kurator jujur: pemandu ke Finder, bukan LLM live.
  assert.match(translations.id.discoverView.curatorBody, /tidak memilih produk/);
  assert.match(translations.en.discoverView.curatorBody, /never picks a product/);
  // Tanpa klaim "chat dengan AI" yang menyiratkan LLM live.
  assert.ok(!/chat dengan ai/i.test(translations.id.discoverView.curatorBody));
  assert.ok(!/ai chat/i.test(translations.en.discoverView.curatorBody));
});

// ── Penjaga wiring App.tsx ──
test('Discover — App: rute /discover terdaftar di map fitur DAN regex parseFeaturePath', () => {
  const app = readSrc('../App.tsx');
  assert.ok(app.includes("discover: '/discover'"), 'FEATURE_ROUTE_BY_VIEW tanpa discover');
  assert.ok(app.includes("discover: 'discover'"), 'FEATURE_VIEW_BY_ROUTE tanpa discover');
  assert.ok(app.includes('scent-dna|admin|discover'), 'regex rute tanpa discover di ujung alternation');
  assert.ok(app.includes("view === 'discover'"), 'render DiscoverView tidak ada');
  assert.ok(app.includes('NAV_TABS'), 'tab bar tidak memakai NAV_TABS');
  assert.ok(!app.includes("['catalog', '/catalog', Grid2X2]"), 'tab Katalog masih ada');
  assert.ok(app.includes("goViewLink('discover'"), 'nav desktop tanpa Discover');
  assert.ok(!app.includes("goViewLink('catalog'"), 'nav desktop masih menautkan Katalog');
});

test('Discover — Wishlist: rute + layar penuh tetap ada (hanya jalan masuk yang pindah)', () => {
  const app = readSrc('../App.tsx');
  assert.ok(app.includes("wishlist: '/wishlist'"), 'rute /wishlist hilang');
  assert.ok(app.includes("view === 'wishlist'"), 'render WishlistView hilang');
  assert.ok(app.includes('WishlistView'), 'WishlistView hilang dari App');
});

// ── Penjaga penghapusan: Katalog (banner Finder) ──
test('Discover — Katalog: banner kuis Finder dihapus, tombol Compare tetap', () => {
  const catalog = readSrc('../components/CatalogView.tsx');
  assert.ok(!catalog.includes('onGoToFinder'), 'CatalogView masih punya onGoToFinder');
  assert.ok(!catalog.includes('finderButton'), 'CatalogView masih merujuk tombol Finder');
  assert.ok(!catalog.includes('coldStartBanner'), 'CatalogView masih merujuk coldStartBanner');
  assert.ok(catalog.includes('compareShort'), 'tombol Compare ikut terhapus');
  // Banner Finder di Detail PERTAHANKAN (jalan kontekstual, bukan navigasi).
  const detail = readSrc('../components/ProductDetailView.tsx');
  assert.ok(detail.includes('onGoToFinder'), 'banner Finder Detail ikut terhapus');
  assert.ok(detail.includes('finderButton'), 'tombol Finder Detail ikut terhapus');
});

// ── Penjaga penghapusan: Profil (baris Try it First) ──
test('Discover — Profil: baris Try it First dihapus', () => {
  const profile = readSrc('../components/ProfileView.tsx');
  assert.ok(!profile.includes('onNavigateToTryItFirst'), 'ProfileView masih punya prop Try it First');
  assert.ok(!profile.includes('tryItFirst'), 'ProfileView masih merujuk Try it First');
  const app = readSrc('../App.tsx');
  assert.ok(!app.includes('onNavigateToTryItFirst'), 'App masih mewiring Try it First ke Profil');
});

// ── Penjaga penghapusan: Pustaka (rak Wishlist) ──
test('Discover — Pustaka: rak Wishlist dihapus, rak lain utuh', () => {
  const lib = readSrc('../components/LibraryView.tsx');
  assert.ok(
    lib.includes("export type ShelfTab = 'wearing' | 'favorites' | 'memories';"),
    'union ShelfTab masih berisi wishlist',
  );
  assert.ok(!lib.includes("activeShelf === 'wishlist'"), 'seksi rak wishlist masih ada');
  assert.ok(!lib.includes('onNavigateToWishlist'), 'prop onNavigateToWishlist masih ada');
  assert.ok(!lib.includes('shelfButtonWishlist'), 'tombol rak wishlist masih ada');
  assert.ok(!lib.includes('wishlistPerfumes'), 'turunan wishlistPerfumes masih ada');
  assert.ok(!lib.includes('onRemoveWishlist'), 'prop onRemoveWishlist masih ada');
  assert.ok(!lib.includes("activeShelf === 'waitlist'"), 'rak Dinanti masih ada');
  assert.ok(lib.includes("activeShelf === 'favorites'"), 'rak Disukai ikut terhapus');
  assert.ok(lib.includes("activeShelf === 'memories'"), 'rak Kenangan ikut terhapus');
  const app = readSrc('../App.tsx');
  assert.ok(!app.includes('onNavigateToWishlist'), 'App masih mewiring Wishlist ke Pustaka');
});

// ── Penjaga penghapusan waitlist (5 Des 2026): fitur dihapus seluruhnya ──
test('Discover — Waitlist: file, impor, rak Dinanti, tab admin, dan rules hilang', () => {
  // File waitlist + modalnya tidak ada lagi.
  assert.ok(!existsSync(path.join(__dirname, 'waitlist.ts')), 'src/lib/waitlist.ts masih ada');
  assert.ok(!existsSync(path.join(__dirname, '../components/TryItFirstModal.tsx')), 'TryItFirstModal.tsx masih ada');
  assert.ok(!existsSync(path.join(__dirname, 'waitlist.test.ts')), 'src/lib/waitlist.test.ts masih ada');
  // Tidak ada impor submitWaitlist di src (modal + tesnya sudah dihapus).
  const app = readSrc('../App.tsx');
  assert.ok(!app.includes('submitWaitlist'), 'App masih merujuk submitWaitlist');
  assert.ok(!app.includes('TryItFirstModal'), 'App masih merujuk TryItFirstModal');
  assert.ok(!app.includes('isWaitlistOpen'), 'App masih punya state waitlist');
  assert.ok(!app.includes('onOpenTryItFirst'), 'App masih mewiring pembuka modal waitlist');
  assert.ok(!app.includes('onOpenWaitlist'), 'App masih mewiring pembuka modal waitlist');
  // Pustaka: rak Dinanti hilang, rak lain utuh.
  const lib = readSrc('../components/LibraryView.tsx');
  assert.ok(!lib.includes("'waitlist'"), 'ShelfTab Pustaka masih berisi waitlist');
  assert.ok(!lib.includes('waitlistShelf'), 'seksi rak Dinanti masih ada');
  // Admin: tab waitlist hilang.
  const admin = readSrc('../components/AdminDashboardView.tsx');
  assert.ok(!admin.includes("{ id: 'waitlist'"), 'item tab admin waitlist masih ada');
  assert.ok(!admin.includes("activeTab === 'waitlist'"), 'panel admin waitlist masih ada');
  assert.ok(!admin.includes('fetchAllWaitlistEntriesForAdmin'), 'fetch admin waitlist masih ada');
  assert.ok(!admin.includes('WaitlistState'), 'Admin masih memakai tipe WaitlistState');
  // firestore.rules: blok waitlist_entries hilang.
  const rules = readSrc('../../firestore.rules');
  assert.ok(!rules.includes('waitlist_entries'), 'blok waitlist_entries masih ada di firestore.rules');
  // Try It First: tidak ada lagi jalur waitlist, etalase decant + keranjang utuh.
  const tif = readSrc('../components/TryItFirstView.tsx');
  assert.ok(!tif.includes('onOpenWaitlist'), 'TryItFirstView masih punya prop waitlist');
  assert.ok(!tif.includes("label: t.filterWaitlist"), 'chip filter waitlist masih ada');
  assert.ok(!tif.includes('t.interestButton'), 'tombol Interest masih ada');
  assert.ok(tif.includes('decant-add-to-cart'), 'aksi keranjang decant ikut terhapus');
  const decants = readSrc('../data/dummyDecants.ts');
  assert.ok(!decants.includes("'waitlist'"), 'status decant waitlist masih ada');
  assert.ok(decants.includes("'upcoming'"), 'status upcoming hilang dari decant dummy');
});
