// Dari Lemari Kamu / From Your Shelf (16 Des 2026, perintah founder) —
// rekomendasi kemiripan dari parfum yang sudah dicintai: pilih sampai 3
// parfum favorit, katalog terbit dicocokkan dari notes bersama.
//
// Pola dipelajari dari Fragrantica Perfume Finder (pilih-3 + refine
// notes), tapi skornya TIDAK kotak hitam: setiap match membawa alasan
// notes bersama yang nyata dari data, dan tidak ada persen/skor yang
// ditampilkan ke pengguna — hanya alasan + jumlah notes bersama.
//
// Rumus (deterministik, perluasan filosofi rankYouMightLove di
// detailDossier.ts ke banyak pilihan):
//   keluarga : 40 bila primary_family persis sama dengan salah satu
//              pilihan, selain itu 20 bila ada token keluarga bersama
//              dengan salah satu pilihan. Dihitung SEKALI (pilihan
//              terbaik), bukan per pilihan — keluarga tidak mendominasi.
//   notes    : per note bersama yang unik, poin tingkat terdalam note
//              itu di kandidat (base 15 / heart 10 / top 5 — base paling
//              menentukan karakter akhir aroma) + 5 untuk tiap pilihan
//              tambahan yang juga memuat note itu (maks +10 per note:
//              note yang muncul di ketiga favorit adalah bukti selera
//              yang lebih kuat). Total poin notes maks 60.
//   gender   : 5 bila gender_label kandidat sama dengan salah satu
//              pilihan dan bukan 'unknown'.
// Kandidat: hanya published, pilihan sendiri dikeluarkan, skor 0 dibuang.
// Urut: skor desc, jumlah notes bersama desc, nama asc (deterministik).
//
// Modul murni (tanpa DOM) — dites di fromShelf.test.ts.
import type { SeedPerfume } from '../data/seedPerfumes.ts';
import { parseNotes } from './detailDossier.ts';

export type NoteTier = 'top' | 'heart' | 'base';
export type PyramidTab = 'all' | NoteTier;
export type GenderFilter = 'all' | 'feminine' | 'masculine' | 'unisex';

const norm = (s: string) => s.trim().toLowerCase();

const TIER_ORDER: NoteTier[] = ['top', 'heart', 'base'];
const TIER_POINTS: Record<NoteTier, number> = { top: 5, heart: 10, base: 15 };
const NOTES_POINTS_CAP = 60;
const EXTRA_PICK_BONUS = 5;
const EXTRA_PICK_BONUS_CAP = 10;

/** Notes per tingkat: kunci ternormalisasi → bentuk tampil asli. */
function notesByTier(p: SeedPerfume): Record<NoteTier, Map<string, string>> {
  return {
    top: new Map(parseNotes(p.top_notes).map(n => [norm(n), n])),
    heart: new Map(parseNotes(p.heart_notes).map(n => [norm(n), n])),
    base: new Map(parseNotes(p.base_notes).map(n => [norm(n), n])),
  };
}

function allNoteKeys(p: SeedPerfume): Set<string> {
  const tiers = notesByTier(p);
  return new Set([...tiers.top.keys(), ...tiers.heart.keys(), ...tiers.base.keys()]);
}

function familyTokens(p: SeedPerfume): Set<string> {
  const tokens = new Set<string>();
  for (const f of [p.primary_family, p.secondary_family]) {
    for (const t of norm(f ?? '').split(/[\s/]+/).filter(Boolean)) tokens.add(t);
  }
  return tokens;
}

export interface SharedNoteReason {
  /** Bentuk tampil note (dari data kandidat). */
  note: string;
  /** Tingkat terdalam note ini di kandidat. */
  tier: NoteTier;
  /** Berapa pilihan favorit yang juga memuat note ini (1–3). */
  pickCount: number;
}

export interface ShelfMatch {
  perfume: SeedPerfume;
  /** Skor internal untuk pengurutan — tidak pernah ditampilkan. */
  score: number;
  /** Alasan match: notes bersama nyata, base → heart → top, lalu nama. */
  reasons: SharedNoteReason[];
}

export const MAX_PICKS = 3;

/** Cocokkan katalog terbit terhadap 1–3 parfum favorit. */
export function matchFromShelf(picks: SeedPerfume[], catalog: SeedPerfume[]): ShelfMatch[] {
  const chosen = picks.slice(0, MAX_PICKS);
  if (chosen.length === 0) return [];
  const pickIds = new Set(chosen.map(p => p.id));
  const pickNoteKeys = chosen.map(allNoteKeys);
  const pickFamilies = chosen.map(p => (p.primary_family ? norm(p.primary_family) : null));
  const pickTokens = chosen.map(familyTokens);

  return catalog
    .filter(p => p.data_status === 'published' && !pickIds.has(p.id))
    .map(candidate => {
      const tiers = notesByTier(candidate);
      // Note bersama unik: tingkat terdalam di kandidat + berapa pilihan
      // yang memuatnya.
      const shared = new Map<string, SharedNoteReason>();
      for (const tier of TIER_ORDER) {
        for (const [key, display] of tiers[tier]) {
          const pickCount = pickNoteKeys.filter(keys => keys.has(key)).length;
          if (pickCount === 0) continue;
          // TIER_ORDER berjalan top→base, jadi entri terakhir yang
          // menimpa adalah tingkat terdalam.
          shared.set(key, { note: display, tier, pickCount });
        }
      }
      const reasons = [...shared.values()].sort((a, b) =>
        TIER_POINTS[b.tier] - TIER_POINTS[a.tier]
        || b.pickCount - a.pickCount
        || a.note.localeCompare(b.note));
      const notesPoints = Math.min(
        reasons.reduce((sum, r) => sum
          + TIER_POINTS[r.tier]
          + Math.min((r.pickCount - 1) * EXTRA_PICK_BONUS, EXTRA_PICK_BONUS_CAP), 0),
        NOTES_POINTS_CAP,
      );

      let familyPoints = 0;
      const candidateFamily = candidate.primary_family ? norm(candidate.primary_family) : null;
      if (candidateFamily && pickFamilies.includes(candidateFamily)) familyPoints = 40;
      else if (pickTokens.some(tokens => [...familyTokens(candidate)].some(t => tokens.has(t)))) familyPoints = 20;

      const genderPoints = candidate.gender_label !== 'unknown'
        && chosen.some(p => p.gender_label === candidate.gender_label) ? 5 : 0;

      return {
        perfume: candidate,
        score: familyPoints + notesPoints + genderPoints,
        reasons,
      };
    })
    .filter(m => m.score > 0)
    .sort((a, b) => b.score - a.score
      || b.reasons.length - a.reasons.length
      || a.perfume.name.localeCompare(b.perfume.name));
}

// ── Refine: chips notes dari hasil + filter AND + gender ──

export interface NoteChip {
  /** Kunci ternormalisasi (identitas filter). */
  key: string;
  /** Bentuk tampil (dari hasil pertama yang memuatnya). */
  note: string;
  /** Tab asal chip: 'all' = note di tingkat mana pun. */
  tier: PyramidTab;
  /** Jumlah hasil saat ini yang memuat note ini (pada tingkat tab). */
  count: number;
}

export interface NoteFilter {
  key: string;
  tier: PyramidTab;
}

/** Chips diturunkan dari hasil match saat ini (bukan daftar notes global):
 *  pengguna tidak perlu tahu kosakata notes, dan angka pada chip memberi
 *  umpan balik prediktif. Urut: count desc, nama asc. */
export function deriveNoteChips(matches: ShelfMatch[], tab: PyramidTab): NoteChip[] {
  const byKey = new Map<string, NoteChip>();
  for (const match of matches) {
    const tiers = notesByTier(match.perfume);
    const seenInMatch = new Set<string>();
    for (const tier of TIER_ORDER) {
      if (tab !== 'all' && tier !== tab) continue;
      for (const [key, display] of tiers[tier]) {
        if (seenInMatch.has(key)) continue;
        seenInMatch.add(key);
        const chip = byKey.get(key);
        if (chip) chip.count += 1;
        else byKey.set(key, { key, note: display, tier: tab, count: 1 });
      }
    }
  }
  return [...byKey.values()].sort((a, b) => b.count - a.count || a.note.localeCompare(b.note));
}

function perfumeHasNote(p: SeedPerfume, filter: NoteFilter): boolean {
  const tiers = notesByTier(p);
  if (filter.tier === 'all') {
    return TIER_ORDER.some(tier => tiers[tier].has(filter.key));
  }
  return tiers[filter.tier].has(filter.key);
}

/** Filter refine: notes bersifat AND (hasil harus memuat semua note
 *  terpilih pada tingkat tab asalnya); gender spesifik tidak pernah
 *  cocok dengan 'unknown' (tidak ditebak). Urutan match dipertahankan. */
export function refineMatches(
  matches: ShelfMatch[],
  noteFilters: NoteFilter[],
  gender: GenderFilter,
): ShelfMatch[] {
  return matches.filter(match => {
    if (gender !== 'all' && match.perfume.gender_label !== gender) return false;
    return noteFilters.every(f => perfumeHasNote(match.perfume, f));
  });
}

export type ShelfSort = 'match' | 'name';

export function sortMatches(matches: ShelfMatch[], sort: ShelfSort): ShelfMatch[] {
  if (sort === 'match') return matches;
  return [...matches].sort((a, b) => a.perfume.name.localeCompare(b.perfume.name));
}

// ── Pencarian pilihan (autocomplete katalog terbit) ──

/** Cari parfum terbit berdasarkan nama/brand. Urut: nama diawali query,
 *  lalu brand diawali query, lalu nama asc. Pilihan yang sudah diambil
 *  dikeluarkan oleh pemanggil lewat excludeIds. */
export function searchPickCandidates(
  query: string,
  catalog: SeedPerfume[],
  excludeIds: ReadonlySet<string>,
  max = 8,
): SeedPerfume[] {
  const q = norm(query);
  if (!q) return [];
  const rank = (p: SeedPerfume) =>
    norm(p.name).startsWith(q) ? 0 : norm(p.brand).startsWith(q) ? 1 : 2;
  return catalog
    .filter(p => p.data_status === 'published' && !excludeIds.has(p.id)
      && (norm(p.name).includes(q) || norm(p.brand).includes(q)))
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))
    .slice(0, max);
}

// ── Tautan berbagi: ?picks=<id,id,id> ──

export function buildPicksParam(pickIds: string[]): string {
  return pickIds.slice(0, MAX_PICKS).join(',');
}

/** Baca ?picks= dari query string. Hanya id yang ada di katalog terbit
 *  yang diterima (id tak dikenal/draft diabaikan, bukan ditebak), unik,
 *  maks 3, urutan dipertahankan. */
export function parsePicksParam(search: string, catalog: SeedPerfume[]): string[] {
  const raw = new URLSearchParams(search).get('picks');
  if (!raw) return [];
  const publishedIds = new Set(
    catalog.filter(p => p.data_status === 'published').map(p => p.id),
  );
  const out: string[] = [];
  for (const id of raw.split(',').map(s => s.trim()).filter(Boolean)) {
    if (publishedIds.has(id) && !out.includes(id)) out.push(id);
    if (out.length >= MAX_PICKS) break;
  }
  return out;
}
