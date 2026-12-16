// Discover (Des 2026) — hub penemuan aroma di slot tab ke-3
// (5 Des 2026: tab Diary dihapus, Jurnal pindah ke dalam Pustaka).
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
test('Discover — tab bar: 4 tab, Discover slot ke-3, tanpa Katalog, tanpa Diary', () => {
  assert.equal(NAV_TABS.length, 4);
  assert.deepEqual(
    NAV_TABS.map(t => t.view),
    ['home', 'library', 'discover', 'profile'],
  );
  assert.equal(NAV_TABS[2].view, 'discover');
  assert.equal(NAV_TABS[2].href, '/discover');
  // deepEqual di atas sudah membuktikan tidak ada 'catalog'/'diary' di daftar view.
  assert.ok(!NAV_TABS.some(t => t.href === '/catalog'), 'href /catalog masih di daftar tab');
  assert.ok(!NAV_TABS.some(t => t.href === '/journal'), 'href /journal masih di daftar tab');
  assert.equal(DISCOVER_ROUTE, '/discover');
});

// ── Lima kartu hub (urutan dikunci: Finder dulu — Arah A, Des 2026;
// Dari Lemari Kamu kedua — perintah founder 16 Des 2026) ──
test('Discover — 5 kartu berurutan: Finder, Dari Lemari Kamu, Kurator, Try it First, Wishlist', () => {
  assert.deepEqual(
    DISCOVER_CARDS.map(c => c.id),
    ['finder', 'fromShelf', 'curator', 'tryItFirst', 'wishlist'],
  );
  assert.deepEqual(
    DISCOVER_CARDS.map(c => c.view),
    ['finder', 'fromShelf', 'curator', 'tryItFirst', 'wishlist'],
  );
  assert.deepEqual(
    DISCOVER_CARDS.map(c => c.route),
    ['/finder', '/from-your-shelf', '/tanya-kurator', '/try-it-first', '/wishlist'],
  );
});

// ── i18n ──
test('Discover — i18n: label tab + semua kartu ada di ID + EN, tanpa string kosong', () => {
  assert.equal(translations.id.nav.discover, 'Temukan');
  assert.equal(translations.en.nav.discover, 'Discover');
  const keys = [
    'title', 'intro',
    'heroCta', 'otherWaysHeading',
    'curatorTitle', 'curatorBody',
    'finderTitle', 'finderBody',
    'fromShelfTitle', 'fromShelfBody',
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
  // Arah A: CTA hero + sub-judul "Jalan lain".
  assert.equal(translations.id.discoverView.heroCta, 'Mulai kuis');
  assert.equal(translations.en.discoverView.heroCta, 'Start the quiz');
  assert.equal(translations.id.discoverView.otherWaysHeading, 'Jalan lain');
  assert.equal(translations.en.discoverView.otherWaysHeading, 'Other ways in');
  // P2-3: copy Coba Dulu dipadatkan, tanpa klaim harga/tanggal.
  assert.equal(translations.id.discoverView.tryItFirstBody, 'Decant 5 ml / 10 ml — hadir saat peluncuran.');
  assert.equal(translations.en.discoverView.tryItFirstBody, 'Decant 5 ml / 10 ml — coming at launch.');
  assert.ok(!/Harga diumumkan/i.test(translations.id.discoverView.tryItFirstBody));
  assert.ok(!/Price announced/i.test(translations.en.discoverView.tryItFirstBody));
});

// ── Arah A + P1/P2 (Des 2026): penjaga source-level ──
test('Discover — Arah A: hero Finder, max-w-2xl, hover/fokus/a11y, tanpa aria-label', () => {
  const discover = readSrc('../components/DiscoverView.tsx');
  // P1-2: hub dibatasi max-w-2xl, terpusat.
  assert.ok(discover.includes('max-w-2xl'), 'hub tanpa cap max-w-2xl');
  assert.ok(discover.includes('mx-auto'), 'hub tidak terpusat');
  // Arah A: hero Finder + sub-judul, tipografi saja (tanpa img/radar).
  assert.ok(discover.includes('discover-card-finder'), 'hero Finder hilang');
  assert.ok(discover.includes('t.heroCta'), 'CTA hero hilang');
  assert.ok(discover.includes('t.otherWaysHeading'), 'sub-judul Jalan lain hilang');
  assert.ok(!discover.includes('<img'), 'hero memakai gambar');
  assert.ok(!discover.includes('<Radar'), 'hero memakai radar');
  // P1-3: hover terlihat (bg), bukan hover:border-ink yang no-op.
  assert.ok(discover.includes('hover:bg-gray-100'), 'hover kartu tidak terlihat');
  assert.ok(!discover.includes('hover:border-ink'), 'hover:border-ink no-op masih ada');
  // P1-4: focus ring token app.
  assert.ok(discover.includes('focus-visible:ring-2 focus-visible:ring-focus'), 'focus ring token hilang');
  // P1-5: tanpa aria-label — isi tombol menjadi nama aksesibel.
  assert.ok(!discover.includes('aria-label'), 'aria-label masih menelan deskripsi');
  // P1-8: chip ikon punya tepi terlihat.
  assert.ok(discover.includes('border border-hairline bg-gray-100'), 'chip tanpa tepi');
  // P1-9: body leading 20px (13px/20px), bukan 18px.
  assert.ok(discover.includes('leading-[20px]'), 'body leading bukan 20px');
  assert.ok(!discover.includes('leading-[18px]'), 'body leading 18px masih ada');
  // P2-1: tracking h1 -0.02em; P2-2: header tanpa px-1.
  assert.ok(discover.includes('tracking-[-0.02em]'), 'tracking h1 bukan -0.02em');
  assert.ok(!discover.includes('tracking-[-0.025em]'), 'tracking h1 lama masih ada');
  assert.ok(!discover.includes('space-y-2 px-1'), 'px-1 header masih ada');
});

test('Discover — P1-6 (diubah Des 2026 — footer → Profil): padding bawah main pb-20 seragam', () => {
  const app = readSrc('../App.tsx');
  // Footer yang membenarkan pb-36 sudah dihapus; pengecualian kondisional
  // Discover tidak lagi diperlukan — semua layar memakai pb-20.
  assert.ok(!app.includes("view === 'discover' ? 'pb-20' : 'pb-36'"), 'pb kondisional Discover masih ada');
  assert.ok(!app.includes("'pb-36'"), 'pb-36 masih dipakai di className main');
  assert.ok(app.includes('space-y-8 pb-20 lg:pb-12'), 'pb-20 seragam hilang');
});

test('Discover — P1-7: penunjuk Wishlist di Discover dari Pustaka', () => {
  const lib = readSrc('../components/LibraryView.tsx');
  assert.ok(lib.includes('onNavigateToDiscover'), 'prop penunjuk Discover hilang di Pustaka');
  assert.ok(lib.includes('lihatWishlistDiDiscover'), 'string penunjuk Wishlist hilang');
  // CTA Katalog di empty-state Scent DNA tetap ada (penunjuk hanya tambahan).
  assert.ok(lib.includes('onNavigateToCatalog'), 'CTA Katalog ikut terhapus');
  const app = readSrc('../App.tsx');
  assert.ok(app.includes("onNavigateToDiscover={() => setView('discover')}"), 'wiring penunjuk ke Discover hilang');
  assert.equal(translations.id.libraryView.lihatWishlistDiDiscover, 'Lihat Wishlist di Discover');
  assert.equal(translations.en.libraryView.lihatWishlistDiDiscover, 'See your Wishlist in Discover');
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
