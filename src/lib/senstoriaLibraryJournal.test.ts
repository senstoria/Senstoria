// Jurnal pindah ke dalam Pustaka (5 Des 2026, perintah founder) —
// tab Diary dihapus dari nav bar (tab bar 5 → 4), layar Pustaka
// mendapat segmen Lemari | Jurnal. Segmen = view di App: 'library' →
// Lemari, 'diary' (/journal) → Jurnal. Rute /journal tetap hidup
// sebagai alias yang me-render Pustaka + segmen Jurnal, supaya deep
// link dan bookmark lama tidak mati.
//
// Tes logika murni + penjaga source-level untuk wiring yang hanya ada di
// kode komponen (pola senstoriaN11.test.ts: readFileSync + includes).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { translations } from './i18n.ts';
import { NAV_TABS } from './discoverNav.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const readSrc = (rel: string) => readFileSync(path.join(__dirname, rel), 'utf-8');

// ── Tab bar: tepat 4 tab, tanpa Diary ──
test('LibraryJournal — tab bar: 4 tab (Home, Library, Discover, Profile), tanpa Diary', () => {
  assert.equal(NAV_TABS.length, 4);
  assert.deepEqual(
    NAV_TABS.map(t => t.view),
    ['home', 'library', 'discover', 'profile'],
  );
  assert.ok(!NAV_TABS.some(t => (t.view as string) === 'diary'), 'tab Diary masih di NAV_TABS');
  assert.ok(!NAV_TABS.some(t => t.href === '/journal'), 'href /journal masih di daftar tab');
  assert.equal(NAV_TABS[1].view, 'library');
  assert.equal(NAV_TABS[1].href, '/library');
});

// ── Rute /journal tetap hidup sebagai alias ──
test('LibraryJournal — rute /journal tetap terdaftar (alias ke Pustaka + segmen Jurnal)', () => {
  const app = readSrc('../App.tsx');
  assert.ok(app.includes("diary: '/journal'"), 'FEATURE_ROUTE_BY_VIEW tanpa diary → /journal');
  assert.ok(app.includes("journal: 'diary'"), 'FEATURE_VIEW_BY_ROUTE tanpa journal → diary');
  assert.ok(app.includes('library|journal|finder'), 'regex view awal tanpa journal');
  assert.ok(app.includes('library|journal|finder'), 'regex parseFeaturePath tanpa journal');
  assert.ok(app.includes('diary: 1,'), 'VIEW_DEPTH tanpa diary');
});

// ── Pustaka me-render untuk kedua view; Jurnal sebagai diaryContent ──
test('LibraryJournal — App: Pustaka dirender untuk view library DAN diary, Jurnal jadi diaryContent', () => {
  const app = readSrc('../App.tsx');
  assert.ok(
    app.includes("(view === 'library' || view === 'diary') && ("),
    'render LibraryView tidak mencakup kedua view',
  );
  assert.ok(
    app.includes("segment={view === 'diary' ? 'jurnal' : 'lemari'}"),
    'prop segment tidak diturunkan dari view',
  );
  assert.ok(
    app.includes("onSegmentChange={(seg) => setView(seg === 'jurnal' ? 'diary' : 'library')}"),
    'onSegmentChange tidak mengganti view',
  );
  // ScentDiaryView hanya ada sekali — sebagai diaryContent di dalam
  // LibraryView; tidak ada lagi blok render diary yang berdiri sendiri.
  assert.equal(app.split('<ScentDiaryView').length - 1, 1, 'ScentDiaryView dirender lebih dari sekali');
  assert.ok(!app.includes("{view === 'diary' && ("), 'blok render diary yang berdiri sendiri masih ada');
  // Semua prop Jurnal ikut pindah ke dalam diaryContent — tidak ada
  // fitur Jurnal yang hilang: log, cerita, berbagi N13, statistik.
  assert.ok(app.includes('stories={scentStories}'), 'diaryContent tanpa stories');
  assert.ok(app.includes('onSaveStory={handleSaveStory}'), 'diaryContent tanpa onSaveStory');
  assert.ok(app.includes('onShareStory={handleShareStory}'), 'diaryContent tanpa onShareStory (N13)');
  assert.ok(app.includes('sharedByStoryId={sharedByStoryId}'), 'diaryContent tanpa sharedByStoryId (N13)');
  assert.ok(app.includes('onLogWearDetail={handleLogWearDetail}'), 'diaryContent tanpa onLogWearDetail');
  assert.ok(app.includes('onDeleteWearLog={handleDeleteWearLog}'), 'diaryContent tanpa onDeleteWearLog');
});

// ── Tab Pustaka aktif juga saat view diary; nav desktop tanpa Diary ──
test('LibraryJournal — tab Pustaka aktif saat /journal; nav desktop tanpa tautan Diary', () => {
  const app = readSrc('../App.tsx');
  assert.ok(
    app.includes("const active = view === tab || (tab === 'library' && view === 'diary');"),
    'tab pill tidak menandai Pustaka aktif saat view diary',
  );
  assert.ok(
    app.includes("view === 'library' || view === 'diary' ? 'text-ink font-bold'"),
    'nav desktop tidak menandai Pustaka aktif saat view diary',
  );
  const desktopNav = app.split('<nav className="flex items-center gap-6 text-sm text-secondary">')[1].split('</nav>')[0];
  // Catatan: 'diary' masih muncul di nav desktop sebagai bagian dari
  // ekspresi aktif tab Pustaka (view 'diary' = segmen Jurnal) — yang
  // dilarang adalah TAUTAN Diary-nya, bukan kata itu sendiri.
  assert.ok(!desktopNav.includes('/journal'), 'nav desktop masih menautkan /journal');
  assert.ok(!desktopNav.includes("goViewLink('diary'"), 'nav desktop masih menautkan Diary');
  assert.ok(!desktopNav.includes('nav.diary'), 'nav desktop masih memakai label nav.diary');
  assert.ok(!app.includes("goViewLink('diary'"), 'masih ada goViewLink ke diary di nav');
});

// ── Segmen di LibraryView ──
test('LibraryJournal — LibraryView: kontrol segmen Lemari | Jurnal, konten berganti, header tetap', () => {
  const lib = readSrc('../components/LibraryView.tsx');
  assert.ok(lib.includes("segment: LibrarySegment;"), 'prop segment tidak ada');
  assert.ok(lib.includes("onSegmentChange: (segment: LibrarySegment) => void;"), 'prop onSegmentChange tidak ada');
  assert.ok(lib.includes('diaryContent?: React.ReactNode;'), 'prop diaryContent tidak ada');
  assert.ok(lib.includes("onSegmentChange('lemari')"), 'tombol segmen Lemari tidak memanggil onSegmentChange');
  assert.ok(lib.includes("onSegmentChange('jurnal')"), 'tombol segmen Jurnal tidak memanggil onSegmentChange');
  assert.ok(lib.includes('t.libraryView.segmentWardrobe'), 'label segmen Lemari tidak dipakai');
  assert.ok(lib.includes('t.libraryView.segmentJournal'), 'label segmen Jurnal tidak dipakai');
  assert.ok(lib.includes("{segment === 'lemari' && (<>"), 'konten Lemari tidak digerbang segmen');
  assert.ok(lib.includes("{segment === 'jurnal' && diaryContent}"), 'konten Jurnal tidak dirender di segmen jurnal');
  // Header (termasuk tombol Catat Semprot) ada DI ATAS kontrol segmen —
  // jadi tetap tampil di kedua segmen.
  const headerIdx = lib.indexOf('TOP SHELF BANNER & HEADER');
  const segmentIdx = lib.indexOf('SEGMENT: LEMARI | JURNAL');
  const lemariGateIdx = lib.indexOf("{segment === 'lemari' && (<>");
  assert.ok(headerIdx !== -1 && segmentIdx !== -1 && lemariGateIdx !== -1, 'penanda struktur tidak ditemukan');
  assert.ok(headerIdx < segmentIdx && segmentIdx < lemariGateIdx, 'header tidak di atas kontrol segmen');
  assert.ok(lib.includes('onOpenLogWearDetail && ('), 'tombol Catat Semprot hilang dari header Pustaka');
  assert.ok(lib.includes("layout={segment === 'jurnal' ? 'diary' : 'library'}"), 'skeleton ?state=loading tidak mengikuti segmen');
});

// ── i18n: kunci segmen ada, label nav diary dipensiunkan ──
test('LibraryJournal — i18n: kunci segmen Lemari/Jurnal ada di ID + EN; nav.diary dipensiunkan', () => {
  assert.equal(translations.id.libraryView.segmentWardrobe, 'Lemari');
  assert.equal(translations.id.libraryView.segmentJournal, 'Jurnal');
  assert.equal(translations.en.libraryView.segmentWardrobe, 'Wardrobe');
  assert.equal(translations.en.libraryView.segmentJournal, 'Journal');
  const i18n = readSrc('./i18n.ts');
  assert.ok(!i18n.includes("    diary: string;"), 'interface nav masih memuat diary');
  assert.ok(!i18n.includes("      diary: 'Jurnal',"), 'nilai nav.diary ID masih ada');
  assert.ok(!i18n.includes("      diary: 'Journal',"), 'nilai nav.diary EN masih ada');
  const app = readSrc('../App.tsx');
  assert.ok(!app.includes('nav.diary'), 'App masih memakai translations nav.diary');
  assert.ok(!app.includes('BookText'), 'ikon BookText (tab Diary) masih diimpor/dipakai');
});

// ── Pemicu "buka Jurnal" lama tetap berarti Pustaka + segmen Jurnal ──
test('LibraryJournal — pemicu lama setView(diary) tetap membuka Jurnal (Beranda, Detail, Pustaka)', () => {
  const app = readSrc('../App.tsx');
  assert.ok(app.includes("onClick={() => setView('diary')}"), 'tombol Beranda ke Jurnal hilang');
  assert.ok(app.includes("onNavigateToDiary={() => setView('diary')}"), 'onNavigateToDiary Pustaka hilang');
  // ScentDiaryView sendiri tidak diubah: tombol kembali ke Pustaka
  // (segmen Lemari) tetap ada di dalamnya.
  const diary = readSrc('../components/ScentDiaryView.tsx');
  assert.ok(diary.includes('onNavigateToLibrary'), 'ScentDiaryView kehilangan onNavigateToLibrary');
  assert.ok(diary.includes('t.diaryView.todayHeading'), 'judul Hari Ini hilang dari Jurnal');
  assert.ok(diary.includes('t.diaryView.archiveHeading'), 'judul Arsip hilang dari Jurnal');
});
