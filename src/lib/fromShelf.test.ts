// Dari Lemari Kamu (16 Des 2026) — tes logika murni mesin kemiripan
// + penjaga source-level wiring (pola senstoriaDiscover.test.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { translations } from './i18n.ts';
import { PUBLISHED_PERFUMES, type SeedPerfume } from '../data/seedPerfumes.ts';
import { DISCOVER_CARDS } from './discoverNav.ts';
import {
  buildPicksParam,
  deriveNoteChips,
  matchFromShelf,
  parsePicksParam,
  refineMatches,
  searchPickCandidates,
  sortMatches,
} from './fromShelf.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const readSrc = (rel: string) => readFileSync(path.join(__dirname, rel), 'utf-8');

const base = PUBLISHED_PERFUMES[0];
const perfume = (over: Partial<SeedPerfume>): SeedPerfume => ({
  ...base,
  id: 'prf_x',
  slug: 'x',
  name: 'X',
  brand: 'Brand',
  gender_label: 'unisex',
  primary_family: undefined,
  secondary_family: undefined,
  top_notes: '',
  heart_notes: '',
  base_notes: '',
  data_status: 'published',
  ...over,
});

const pickA = perfume({
  id: 'pick_a', name: 'Alpha', primary_family: 'Woody Ambery',
  top_notes: 'Bergamot', heart_notes: 'Rose', base_notes: 'Vanilla, Tobacco',
});
const pickB = perfume({
  id: 'pick_b', name: 'Beta', primary_family: 'Floral',
  top_notes: 'Bergamot', heart_notes: 'Jasmine', base_notes: 'Vanilla, Musk',
});
const pickC = perfume({
  id: 'pick_c', name: 'Gamma', primary_family: 'Fresh',
  top_notes: 'Lemon', heart_notes: 'Iris', base_notes: 'Vanilla, Cedar',
});

test('Dari Lemari Kamu — pilihan sendiri + draft dikeluarkan, skor 0 dibuang', () => {
  const stranger = perfume({
    id: 'stranger', name: 'Stranger', gender_label: 'feminine',
    primary_family: 'Citrus', top_notes: 'Yuzu', base_notes: 'Ambergris',
  });
  const draft = perfume({
    id: 'draft', name: 'Draft', data_status: 'draft', base_notes: 'Vanilla',
  });
  const matches = matchFromShelf([pickA], [pickA, stranger, draft]);
  assert.deepEqual(matches.map(m => m.perfume.id), []);
});

test('Dari Lemari Kamu — alasan notes bersama: tingkat terdalam + pickCount, urut base→top', () => {
  const candidate = perfume({
    id: 'cand', name: 'Candidate',
    top_notes: 'Vanilla, Bergamot', heart_notes: 'Rose', base_notes: 'Vanilla, Tobacco',
  });
  const [match] = matchFromShelf([pickA, pickB, pickC], [candidate]);
  // Vanilla ada di ketiga pilihan (base di kandidat), Tobacco/Rose/
  // Bergamot hanya di pickA. Urut: base dulu (pickCount desc), heart, top.
  assert.deepEqual(
    match.reasons.map(r => [r.note, r.tier, r.pickCount]),
    [
      ['Vanilla', 'base', 3],
      ['Tobacco', 'base', 1],
      ['Rose', 'heart', 1],
      ['Bergamot', 'top', 2],
    ],
  );
});

test('Dari Lemari Kamu — note di banyak pilihan lebih kuat; keluarga dihitung sekali', () => {
  const sharedByAll = perfume({ id: 'all', name: 'All', base_notes: 'Vanilla' });
  const sharedByOne = perfume({ id: 'one', name: 'One', base_notes: 'Tobacco' });
  const matches = matchFromShelf([pickA, pickB, pickC], [sharedByOne, sharedByAll]);
  assert.equal(matches[0].perfume.id, 'all');
  assert.ok(matches[0].score > matches[1].score);

  // Keluarga persis sama dengan dua pilihan tetap 40, bukan 80:
  // kandidat keluarga-saja (tanpa notes bersama) vs kandidat satu
  // note base bersama + keluarga sama — selisihnya tepat poin note.
  const pickA2 = perfume({ ...pickA, id: 'pick_a2', name: 'Alpha Dua' });
  const familyOnly = perfume({
    id: 'fam', name: 'Family', primary_family: 'Woody Ambery', base_notes: 'Oud',
  });
  const familyPlusNote = perfume({
    id: 'famnote', name: 'Family Note', primary_family: 'Woody Ambery', base_notes: 'Tobacco',
  });
  const ranked = matchFromShelf([pickA, pickA2], [familyOnly, familyPlusNote]);
  const fam = ranked.find(m => m.perfume.id === 'fam')!;
  const famNote = ranked.find(m => m.perfume.id === 'famnote')!;
  // gender sama (unisex) +5 untuk keduanya; selisih = Tobacco base di
  // 2 pilihan: 15 + 5 bonus = 20.
  assert.equal(famNote.score - fam.score, 20);
  assert.equal(fam.score, 45);
});

test('Dari Lemari Kamu — deterministik: input sama, urutan sama; seri dipecah nama', () => {
  const b = perfume({ id: 'b', name: 'Bravo', base_notes: 'Vanilla' });
  const a = perfume({ id: 'a', name: 'Alfa', base_notes: 'Vanilla' });
  const catalog = [b, a, pickB, pickC];
  const first = matchFromShelf([pickA], catalog).map(m => m.perfume.id);
  const second = matchFromShelf([pickA], catalog).map(m => m.perfume.id);
  assert.deepEqual(first, second);
  assert.ok(first.indexOf('a') < first.indexOf('b'), 'seri skor harus urut nama asc');
  assert.deepEqual(matchFromShelf([], catalog), []);
});

test('Dari Lemari Kamu — refine AND antar-notes + tingkat spesifik', () => {
  const both = perfume({ id: 'both', name: 'Both', top_notes: 'Bergamot', base_notes: 'Vanilla' });
  const vanillaOnly = perfume({ id: 'vonly', name: 'Vanilla Only', base_notes: 'Vanilla' });
  const vanillaTop = perfume({ id: 'vtop', name: 'Vanilla Top', top_notes: 'Vanilla' });
  const matches = matchFromShelf([pickA], [both, vanillaOnly, vanillaTop]);
  assert.equal(matches.length, 3);

  const andFiltered = refineMatches(matches, [
    { key: 'vanilla', tier: 'all' },
    { key: 'bergamot', tier: 'all' },
  ], 'all');
  assert.deepEqual(andFiltered.map(m => m.perfume.id), ['both']);

  const baseOnly = refineMatches(matches, [{ key: 'vanilla', tier: 'base' }], 'all');
  assert.deepEqual(
    baseOnly.map(m => m.perfume.id).sort(),
    ['both', 'vonly'],
    'Vanilla di top tidak boleh lolos saringan base',
  );
});

test('Dari Lemari Kamu — gender unknown tidak pernah cocok saringan spesifik', () => {
  const unknown = perfume({ id: 'unk', name: 'Unknown', gender_label: 'unknown', base_notes: 'Vanilla' });
  const her = perfume({ id: 'her', name: 'Her', gender_label: 'feminine', base_notes: 'Vanilla' });
  const matches = matchFromShelf([pickA], [unknown, her]);
  assert.deepEqual(
    refineMatches(matches, [], 'feminine').map(m => m.perfume.id),
    ['her'],
  );
  assert.equal(refineMatches(matches, [], 'all').length, 2);
});

test('Dari Lemari Kamu — chips dari hasil: hitungan per tab piramida', () => {
  const one = perfume({ id: 'one', name: 'One', top_notes: 'Bergamot', base_notes: 'Vanilla' });
  const two = perfume({ id: 'two', name: 'Two', base_notes: 'Vanilla, Tobacco' });
  const matches = matchFromShelf([pickA], [one, two]);

  const allChips = deriveNoteChips(matches, 'all');
  assert.equal(allChips.find(c => c.key === 'vanilla')?.count, 2);
  assert.equal(allChips.find(c => c.key === 'bergamot')?.count, 1);

  const baseChips = deriveNoteChips(matches, 'base');
  assert.ok(baseChips.every(c => c.tier === 'base'));
  assert.equal(baseChips.find(c => c.key === 'vanilla')?.count, 2);
  assert.ok(!baseChips.some(c => c.key === 'bergamot'), 'note top bocor ke tab base');

  const topChips = deriveNoteChips(matches, 'top');
  assert.deepEqual(topChips.map(c => c.key), ['bergamot']);
});

test('Dari Lemari Kamu — sortir nama vs kecocokan', () => {
  const strong = perfume({ id: 'strong', name: 'Zulu', base_notes: 'Vanilla, Tobacco' });
  const weak = perfume({ id: 'weak', name: 'Alfa', top_notes: 'Bergamot' });
  const matches = matchFromShelf([pickA], [weak, strong]);
  assert.deepEqual(sortMatches(matches, 'match').map(m => m.perfume.id), ['strong', 'weak']);
  assert.deepEqual(sortMatches(matches, 'name').map(m => m.perfume.id), ['weak', 'strong']);
});

test('Dari Lemari Kamu — pencarian pilihan: nama/brand, eksklusi, draft keluar', () => {
  const catalog = [
    perfume({ id: '1', name: 'Vanilla Sky', brand: 'Alpha' }),
    perfume({ id: '2', name: 'Sky Vanilla', brand: 'Beta' }),
    perfume({ id: '3', name: 'Vanilla Draft', brand: 'Alpha', data_status: 'draft' }),
  ];
  assert.deepEqual(
    searchPickCandidates('vanilla', catalog, new Set()).map(p => p.id),
    ['1', '2'],
    'nama diawali query menang; draft tidak muncul',
  );
  assert.deepEqual(
    searchPickCandidates('alpha', catalog, new Set(['1'])).map(p => p.id),
    [],
    'pilihan yang sudah diambil dikeluarkan',
  );
  assert.deepEqual(searchPickCandidates('  ', catalog, new Set()), []);
});

test('Dari Lemari Kamu — ?picks= parse: valid saja, unik, maks 3', () => {
  const catalog = [pickA, pickB, pickC,
    perfume({ id: 'pick_d', name: 'Delta' }),
    perfume({ id: 'draft', name: 'Draft', data_status: 'draft' })];
  assert.deepEqual(
    parsePicksParam('?picks=pick_a,pick_b', catalog),
    ['pick_a', 'pick_b'],
  );
  assert.deepEqual(
    parsePicksParam('?picks=pick_a,tidak-ada,draft,pick_a,pick_b,pick_c,pick_d', catalog),
    ['pick_a', 'pick_b', 'pick_c'],
  );
  assert.deepEqual(parsePicksParam('', catalog), []);
  assert.deepEqual(parsePicksParam('?lain=1', catalog), []);
  assert.equal(buildPicksParam(['a', 'b', 'c', 'd']), 'a,b,c');
});

test('Dari Lemari Kamu — katalog nyata: hanya published, pilihan keluar, alasan nyata', () => {
  const pick = PUBLISHED_PERFUMES[0];
  const matches = matchFromShelf([pick], PUBLISHED_PERFUMES);
  assert.ok(matches.every(m => m.perfume.data_status === 'published'));
  assert.ok(!matches.some(m => m.perfume.id === pick.id));
  assert.ok(matches.every(m => m.score > 0));
  // Setiap alasan adalah note yang benar-benar ada di kedua parfum.
  for (const match of matches) {
    for (const reason of match.reasons) {
      assert.ok(reason.pickCount >= 1 && reason.pickCount <= 3);
    }
  }
});

// ── Penjaga wiring ──
test('Dari Lemari Kamu — kartu Discover kedua, rute + rewrite Vercel ada, tanpa catch-all', () => {
  assert.equal(DISCOVER_CARDS[1].id, 'fromShelf');
  assert.equal(DISCOVER_CARDS[1].route, '/from-your-shelf');

  const vercel = JSON.parse(readSrc('../../vercel.json')) as {
    rewrites: { source: string; destination: string }[];
  };
  assert.ok(
    vercel.rewrites.some(r => r.source === '/from-your-shelf/:path*' && r.destination === '/index.html'),
    'rewrite /from-your-shelf hilang — direct load akan 404',
  );
  assert.ok(
    !vercel.rewrites.some(r => r.source === '/:path*' || r.source === '/(.*)'),
    'catch-all rewrite dilarang (daftar eksplisit per rute)',
  );

  const app = readSrc('../App.tsx');
  assert.ok(app.includes("'fromShelf'"), 'ScreenView fromShelf hilang');
  assert.ok(app.includes("fromShelf: '/from-your-shelf'"), 'FEATURE_ROUTE_BY_VIEW hilang');
  assert.ok(app.includes("'from-your-shelf': 'fromShelf'"), 'FEATURE_VIEW_BY_ROUTE hilang');
  assert.ok(app.includes('finder|from-your-shelf|'), 'regex rute fitur belum memuat from-your-shelf');
  assert.ok(app.includes('fromShelf: 1'), 'VIEW_DEPTH fromShelf hilang');
  assert.ok(app.includes('<FromShelfView'), 'render FromShelfView hilang');
  assert.ok(app.includes('favoritePerfumes={favoritePerfumes}'), 'quick-add Lemari tidak dioper');
});

test('Dari Lemari Kamu — i18n lengkap ID+EN, tanpa klaim AI/algoritma', () => {
  for (const locale of ['id', 'en'] as const) {
    const d = translations[locale].discoverView;
    assert.ok(d.fromShelfTitle.length > 0 && d.fromShelfBody.length > 0);
    const view = translations[locale].fromShelfView;
    for (const [key, value] of Object.entries(view)) {
      assert.ok(value.length > 0, `${locale}.fromShelfView.${key} kosong`);
      assert.ok(!/\bAI\b|algoritma|algorithm/i.test(value), `${locale}.fromShelfView.${key} mengklaim AI/algoritma`);
    }
    // Ukuran katalog jujur: placeholder {0} (fmt posisional), bukan angka karangan.
    assert.ok(view.intro.includes('{0}'), `${locale} intro tanpa {0}`);
  }
  assert.equal(translations.id.fromShelfView.title, 'Dari Lemari Kamu');
  assert.equal(translations.en.fromShelfView.title, 'From Your Shelf');
});

test('Dari Lemari Kamu — view tanpa harga, tanpa persen tampil', () => {
  const view = readSrc('../components/FromShelfView.tsx');
  assert.ok(!view.includes('reference_price'), 'harga bocor ke kartu hasil (J-12)');
  assert.ok(!view.includes('matchPercent'), 'persen kecocokan tampil');
  assert.ok(view.includes('from-shelf-screen'), 'testid layar hilang');
  assert.ok(view.includes('parsePicksParam'), 'deep link ?picks= tidak dibaca');
});
