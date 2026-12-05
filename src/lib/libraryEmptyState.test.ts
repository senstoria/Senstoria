// Library empty-state redesign (Des 2026) — pola @startuxdesign "3 jobs":
// what / why / what-next, plus progres jujur Scent DNA ("X dari 3 parfum").
// Tes nilai i18n + penjaga source-level untuk wiring komponen
// (pola senstoriaDiscover.test.ts: readFileSync + includes).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { translations, fmt } from './i18n.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const readSrc = (rel: string) => readFileSync(path.join(__dirname, rel), 'utf-8');
const emptyStateSrc = readSrc('../components/EmptyState.tsx');
const librarySrc = readSrc('../components/LibraryView.tsx');

// ── Shared component: token baru (p-6, ikon 48px, gap 16px, judul 20px) ──
test('EmptyState redesign — token ringkas: p-6, ikon w-12 h-12, space-y-4, judul 20/28, body leading 20', () => {
  assert.ok(emptyStateSrc.includes('p-6 text-center'), 'container harus p-6');
  assert.ok(!emptyStateSrc.includes('p-10'), 'p-10 lama harus hilang');
  assert.ok(!emptyStateSrc.includes('md:p-14'), 'md:p-14 lama harus hilang');
  assert.ok(emptyStateSrc.includes('w-12 h-12'), 'ikon harus 48px (w-12 h-12)');
  assert.ok(!emptyStateSrc.includes('w-20 h-20'), 'ikon 80px lama harus hilang');
  assert.ok(emptyStateSrc.includes('space-y-4'), 'gap antar elemen harus 16px');
  assert.ok(!emptyStateSrc.includes('space-y-5'), 'space-y-5 lama harus hilang');
  assert.ok(emptyStateSrc.includes('text-[20px] leading-[28px]'), 'judul harus 20px/28px');
  assert.ok(!emptyStateSrc.includes('text-2xl'), 'judul 24px lama harus hilang');
  assert.ok(emptyStateSrc.includes('leading-[20px]'), 'body harus leading 20px (≥ lantai 1.4)');
  assert.ok(emptyStateSrc.includes('max-w-sm'), 'body harus max-w-sm');
  // Aksesibilitas & CTA tidak berubah.
  assert.ok(emptyStateSrc.includes('role="region"'), 'role region harus tetap');
  assert.ok(emptyStateSrc.includes('min-h-[44px]'), 'target sentuh 44px harus tetap');
});

// ── Ikon hati baru + pemakaian per state ──
test('EmptyState redesign — ikon heart baru, dipakai Disukai; Kenangan pakai bottle', () => {
  assert.ok(emptyStateSrc.includes("'heart'"), "'heart' harus ada di EmptyStateIconType");
  assert.ok(
    emptyStateSrc.includes('M40 64C40 64 14 48 14 30'),
    'SVG hati line-art harus ada di EmptyState',
  );
  assert.ok(librarySrc.includes('iconType="heart"'), 'rak Disukai harus pakai ikon heart');
  assert.ok(librarySrc.includes('iconType="bottle"'), 'rak Kenangan harus pakai ikon bottle');
  const shelfUses = librarySrc.match(/iconType="shelf"/g) ?? [];
  assert.equal(shelfUses.length, 2, 'hanya Sedang Dipakai + Scent DNA yang tetap shelf');
});

// ── Progres jujur Scent DNA ──
test('EmptyState redesign — progress prop: label + 3 segmen, terisi dari hitungan nyata', () => {
  assert.ok(emptyStateSrc.includes('EmptyStateProgress'), 'interface progress harus ada');
  assert.ok(emptyStateSrc.includes('progress?: EmptyStateProgress'), 'prop progress harus opsional');
  assert.ok(emptyStateSrc.includes('role="status"'), 'progres harus role=status');
  assert.ok(emptyStateSrc.includes('h-1 w-6'), 'segmen harus 24×4px');
  assert.ok(emptyStateSrc.includes("'bg-ink'"), 'segmen terisi harus ink');
  assert.ok(emptyStateSrc.includes("'bg-photo'"), 'segmen kosong harus photo');
  assert.ok(
    emptyStateSrc.includes('Math.min(Math.max(progress.current, 0), progress.total)'),
    'jumlah segmen terisi harus di-clamp 0..total',
  );
  // Wiring DNA: current = min(profilePerfumesCount, 3), total 3, label dari fmt.
  assert.ok(librarySrc.includes('progress={{'), 'DNA harus meneruskan progress');
  assert.ok(
    librarySrc.includes('current: Math.min(profilePerfumesCount, 3)'),
    'progress.current harus min(profilePerfumesCount, 3)',
  );
  assert.ok(librarySrc.includes('total: 3'), 'progress.total harus 3');
  assert.ok(
    librarySrc.includes('fmt(translations[locale].emptyStates.libraryDnaProgress, Math.min(profilePerfumesCount, 3))'),
    'label progres harus dari fmt(libraryDnaProgress, count)',
  );
});

// ── Copy baru: 4 body ID + EN (string persis sesuai spek) ──
test('EmptyState redesign — body baru ID', () => {
  const es = translations.id.emptyStates;
  assert.equal(
    es.libraryWearingBody,
    'Botol yang sedang kamu pakai tinggal di sini — sisa isinya tercatat, dan kamu diingatkan saat hampir habis.',
  );
  assert.equal(
    es.libraryFavoritesBody,
    'Tandai botol yang kamu sukai dengan hati, supaya yang paling kamu cinta gampang ditemukan lagi.',
  );
  assert.equal(
    es.libraryMemoriesBody,
    'Setiap botol yang habis tersimpan di sini sebagai arsip — lengkap dengan berapa kali kamu memakainya.',
  );
  assert.equal(es.libraryDnaProgress, '{0} dari 3 parfum');
  assert.equal(
    translations.id.libraryView.tambahkanMinimal3ParfumKeLemarimuUnt,
    'Scent DNA membaca karakter aromamu dari isi lemarimu — makin banyak botol, makin tajam profilnya.',
  );
});

test('EmptyState redesign — body baru EN', () => {
  const es = translations.en.emptyStates;
  assert.equal(
    es.libraryWearingBody,
    "Bottles you're wearing now live here — what's left is tracked, and you'll be nudged when one runs low.",
  );
  assert.equal(
    es.libraryFavoritesBody,
    'Tap the heart on bottles you love, so your favorites are easy to find again.',
  );
  assert.equal(
    es.libraryMemoriesBody,
    'Every finished bottle is kept here as an archive — with how many times you wore it.',
  );
  assert.equal(es.libraryDnaProgress, '{0} of 3 fragrances');
  assert.equal(
    translations.en.libraryView.tambahkanMinimal3ParfumKeLemarimuUnt,
    'Scent DNA reads your taste from your library — the more bottles, the sharper your profile.',
  );
});

test('EmptyState redesign — label progres terformat dari hitungan nyata, tanpa angka karangan', () => {
  assert.equal(fmt(translations.id.emptyStates.libraryDnaProgress, 0), '0 dari 3 parfum');
  assert.equal(fmt(translations.id.emptyStates.libraryDnaProgress, 1), '1 dari 3 parfum');
  assert.equal(fmt(translations.id.emptyStates.libraryDnaProgress, 2), '2 dari 3 parfum');
  assert.equal(fmt(translations.en.emptyStates.libraryDnaProgress, 1), '1 of 3 fragrances');
  // Kunci scentDna.* yang bernama sama BUKAN bagian redesign ini — harus utuh.
  assert.equal(
    translations.id.scentDna.tambahkanMinimal3ParfumKeLemarimuUnt,
    'Tambahkan minimal 3 parfum ke lemarimu untuk mengaktifkan analisis Scent DNA.',
  );
  assert.equal(
    translations.en.scentDna.tambahkanMinimal3ParfumKeLemarimuUnt,
    'Add at least 3 fragrances to your library to activate Scent DNA analysis.',
  );
});

// ── Judul + CTA tidak berubah; satu CTA utama per state ──
test('EmptyState redesign — judul & CTA tetap (tidak ada yang diganti)', () => {
  const id = translations.id.emptyStates;
  const en = translations.en.emptyStates;
  assert.equal(id.libraryWearingTitle, 'Rak Sedang Dipakai Kosong');
  assert.equal(id.libraryWearingCta, 'Cari Parfum');
  assert.equal(id.libraryFavoritesTitle, 'Belum Ada Favorit');
  assert.equal(id.libraryFavoritesCta, 'Lihat Koleksi');
  assert.equal(id.libraryMemoriesTitle, 'Belum Ada Botol Habis');
  assert.equal(id.libraryMemoriesCta, 'Jelajahi Katalog');
  assert.equal(id.libraryWishlistCta, 'Jelajahi Katalog');
  assert.equal(en.libraryWearingTitle, 'No bottles in rotation');
  assert.equal(en.libraryWearingCta, 'Find a Perfume');
  assert.equal(en.libraryFavoritesTitle, 'No favorites yet');
  assert.equal(en.libraryFavoritesCta, 'Explore Collection');
  assert.equal(en.libraryMemoriesTitle, 'No finished bottles');
  assert.equal(en.libraryMemoriesCta, 'View Catalog');
  assert.equal(en.libraryWishlistCta, 'Browse Catalog');
  // Keempat call site EmptyState di Library tidak memakai secondary CTA.
  assert.ok(!librarySrc.includes('secondaryCtaLabel'), 'Library tidak boleh memakai secondary CTA');
  const ctaLabels = librarySrc.match(/ctaLabel=\{/g) ?? [];
  assert.ok(ctaLabels.length >= 4, 'keempat state harus punya ctaLabel');
});

// ── Penunjuk Wishlist di Discover (PR #124 P1-7) tidak tersentuh ──
test('EmptyState redesign — penunjuk "Lihat Wishlist di Discover" di bawah DNA tetap utuh', () => {
  assert.ok(
    librarySrc.includes('lihatWishlistDiDiscover'),
    'kunci penunjuk Wishlist harus tetap dipakai',
  );
  assert.ok(
    librarySrc.includes('onNavigateToDiscover'),
    'tombol penunjuk harus tetap memanggil onNavigateToDiscover',
  );
  // Penunjuk berada tepat setelah EmptyState DNA (bukan di tempat lain).
  const dnaIdx = librarySrc.indexOf('profilScentDnaMembutuhkanMinimal3Par');
  const pointerIdx = librarySrc.indexOf('P1-7: penunjuk Wishlist di Discover');
  assert.ok(dnaIdx > 0 && pointerIdx > dnaIdx, 'penunjuk harus tetap di bawah EmptyState DNA');
  assert.ok(
    pointerIdx - dnaIdx < 2000,
    'penunjuk harus tetap berdekatan dengan EmptyState DNA',
  );
});
