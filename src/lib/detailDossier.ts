// Derivasi jujur halaman Detail ala Dossier (15 Des 2026).
// Semua fungsi murni + deterministik dari data katalog yang ada:
// tidak ada pasangan/rating/angka karangan. Lihat
// workspace/your_files/dossier-reference-2026-12-15.md.
import type { SeedPerfume } from '../data/seedPerfumes.ts';

export function parseNotes(raw: string | undefined): string[] {
  return (raw ?? '').split(',').map(n => n.trim()).filter(Boolean);
}

const norm = (s: string) => s.trim().toLowerCase();

/** Main Notes: ambil bergiliran (round-robin) dari Top → Heart → Base
 *  (note pertama tiap tingkat, lalu note kedua, dst.), dedupe
 *  case-insensitive, maksimal 4. Jadi ikon mewakili ketiga tingkat,
 *  bukan hanya pembuka. */
export function mainNotes(perfume: SeedPerfume, max = 4): string[] {
  const tiers = [parseNotes(perfume.top_notes), parseNotes(perfume.heart_notes), parseNotes(perfume.base_notes)];
  const out: string[] = [];
  const seen = new Set<string>();
  for (let i = 0; out.length < max; i++) {
    let progressed = false;
    for (const tier of tiers) {
      if (i < tier.length) {
        progressed = true;
        const note = tier[i];
        if (!seen.has(norm(note)) && out.length < max) {
          seen.add(norm(note));
          out.push(note);
        }
      }
    }
    if (!progressed) break;
  }
  return out;
}

export type NoteCategory =
  | 'citrus' | 'floral' | 'woody' | 'spice' | 'amber'
  | 'musk' | 'fruity' | 'green' | 'herbal' | 'other';

const CATEGORY_KEYWORDS: [NoteCategory, string[]][] = [
  ['floral', ['rose', 'jasmine', 'peony', 'tuberose', 'lily', 'iris', 'violet', 'orchid', 'magnolia', 'freesia', 'gardenia', 'ylang', 'orange blossom', 'blossom', 'flower', 'floral', 'lavender flower', 'saffron flower']],
  ['citrus', ['bergamot', 'lemon', 'lime', 'orange', 'grapefruit', 'mandarin', 'citrus', 'yuzu', 'neroli', 'petitgrain', 'tangerine', 'pomelo']],
  ['fruity', ['apple', 'pineapple', 'blackcurrant', 'currant', 'pear', 'peach', 'plum', 'berry', 'berries', 'mango', 'fig', 'melon', 'coconut', 'cherry', 'raspberry', 'strawberry']],
  ['spice', ['saffron', 'cardamom', 'cinnamon', 'pepper', 'ginger', 'nutmeg', 'clove', 'spice', 'cumin', 'anise', 'pink pepper']],
  ['amber', ['amber', 'vanilla', 'tonka', 'benzoin', 'labdanum', 'resin', 'ambergris', 'amberwood', 'cacao', 'coffee', 'caramel', 'honey']],
  ['musk', ['musk', 'ambrette', 'suede', 'leather']],
  ['green', ['green', 'leaf', 'leaves', 'fig leaf', 'tea', 'basil', 'mint', 'eucalyptus', 'galbanum', 'grass']],
  ['herbal', ['sage', 'lavender', 'rosemary', 'thyme', 'juniper', 'herb', 'aromatic', 'geranium', 'clary']],
  ['woody', ['cedar', 'sandalwood', 'vetiver', 'patchouli', 'oud', 'birch', 'wood', 'pine', 'cypress', 'guaiac', 'cashmere']],
];

export function noteCategory(note: string): NoteCategory {
  const n = norm(note);
  for (const [category, keywords] of CATEGORY_KEYWORDS) {
    if (keywords.some(k => n.includes(k))) return category;
  }
  return 'other';
}

/** Ukuran nyata produk ini: ukuran varian (>0, unik, urut) bila ada;
 *  kalau tidak, reference_price_size_ml bila >0; kalau tidak, [] —
 *  tidak pernah ukuran standar karangan (30/50/100). */
export function productSizes(perfume: SeedPerfume): number[] {
  const fromVariants = [...new Set((perfume.variants ?? [])
    .map(v => v.size_ml)
    .filter(s => Number.isFinite(s) && s > 0))].sort((a, b) => a - b);
  if (fromVariants.length > 0) return fromVariants;
  const ref = perfume.reference_price_size_ml;
  return ref != null && ref > 0 ? [ref] : [];
}

function allNotes(p: SeedPerfume): Set<string> {
  return new Set([...parseNotes(p.top_notes), ...parseNotes(p.heart_notes), ...parseNotes(p.base_notes)].map(norm));
}

function familyTokens(p: SeedPerfume): Set<string> {
  const tokens = new Set<string>();
  for (const f of [p.primary_family, p.secondary_family]) {
    for (const t of norm(f ?? '').split(/[\s/]+/).filter(Boolean)) tokens.add(t);
  }
  return tokens;
}

export interface RankedPerfume { perfume: SeedPerfume; score: number; sharedNotes: number }

/** "You might love": hanya published, bukan dirinya.
 *  Skor = 40 bila primary_family persis sama + 20 bila ada token
 *  keluarga bersama (primary/secondary, mis. "Woody" di "Woody Spicy")
 *  + 10 per note bersama (maks 40) + 5 bila gender_label sama dan
 *  bukan 'unknown'. Skor 0 dibuang. Urut: skor desc, note bersama
 *  desc, nama asc (deterministik). */
export function rankYouMightLove(perfume: SeedPerfume, all: SeedPerfume[], max = 4): RankedPerfume[] {
  const notes = allNotes(perfume);
  const tokens = familyTokens(perfume);
  return all
    .filter(p => p.data_status === 'published' && p.id !== perfume.id)
    .map(p => {
      const sharedNotes = [...allNotes(p)].filter(n => notes.has(n)).length;
      let score = Math.min(sharedNotes * 10, 40);
      if (perfume.primary_family && p.primary_family
        && norm(perfume.primary_family) === norm(p.primary_family)) score += 40;
      else if ([...familyTokens(p)].some(t => tokens.has(t))) score += 20;
      if (perfume.gender_label !== 'unknown' && p.gender_label === perfume.gender_label) score += 5;
      return { perfume: p, score, sharedNotes };
    })
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score || b.sharedNotes - a.sharedNotes
      || a.perfume.name.localeCompare(b.perfume.name))
    .slice(0, max);
}

/** Kuadran roda Michael Edwards dari primary_family. Kata pertama
 *  keluarga gabungan menentukan kuadran (konvensi yang sama dengan
 *  pill kartu). Tak dikenal → null (tidak ditebak). */
export type EdwardsQuadrant = 'Floral' | 'Ambery' | 'Woody' | 'Fresh';

const QUADRANT_BY_KEY: Record<string, EdwardsQuadrant> = {
  floral: 'Floral', fruity: 'Floral',
  amber: 'Ambery', ambery: 'Ambery', oriental: 'Ambery', gourmand: 'Ambery', spicy: 'Ambery',
  woody: 'Woody', mossy: 'Woody', dry: 'Woody', leather: 'Woody',
  fresh: 'Fresh', citrus: 'Fresh', green: 'Fresh', water: 'Fresh',
  aquatic: 'Fresh', aromatic: 'Fresh', fougere: 'Fresh', 'fougère': 'Fresh',
};

export function edwardsQuadrant(primaryFamily?: string): EdwardsQuadrant | null {
  if (!primaryFamily) return null;
  const key = norm(primaryFamily).split(/[\s/]+/)[0] ?? '';
  return QUADRANT_BY_KEY[key] ?? null;
}

/** Pasangan komplementer = kuadran berseberangan di roda Edwards:
 *  Floral ↔ Woody, Ambery ↔ Fresh. */
export const COMPLEMENTARY_QUADRANT: Record<EdwardsQuadrant, EdwardsQuadrant> = {
  Floral: 'Woody', Woody: 'Floral', Ambery: 'Fresh', Fresh: 'Ambery',
};

export interface LayeringSuggestion {
  perfume: SeedPerfume;
  sharedNotes: number;
  fromQuadrant: EdwardsQuadrant;
  toQuadrant: EdwardsQuadrant;
}

/** "Best paired with" versi jujur: kandidat published dari kuadran
 *  komplementer yang berbagi ≥1 note (jembatan aroma yang nyata di
 *  data), urut note bersama desc lalu nama asc. Tanpa kandidat →
 *  [] dan seksi tidak dirender. Dilabeli saran, bukan kurasi. */
export function rankLayeringSuggestions(perfume: SeedPerfume, all: SeedPerfume[], max = 3): LayeringSuggestion[] {
  const from = edwardsQuadrant(perfume.primary_family);
  if (!from) return [];
  const to = COMPLEMENTARY_QUADRANT[from];
  const notes = allNotes(perfume);
  return all
    .filter(p => p.data_status === 'published' && p.id !== perfume.id
      && edwardsQuadrant(p.primary_family) === to)
    .map(p => ({
      perfume: p,
      sharedNotes: [...allNotes(p)].filter(n => notes.has(n)).length,
      fromQuadrant: from,
      toQuadrant: to,
    }))
    .filter(r => r.sharedNotes >= 1)
    .sort((a, b) => b.sharedNotes - a.sharedNotes
      || a.perfume.name.localeCompare(b.perfume.name))
    .slice(0, max);
}
