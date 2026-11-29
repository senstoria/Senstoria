// Brands — Firestore collection /brands (founder decision 29 Nov 2026).
// A brand is a name + origin ('ID' = Indonesian Local, 'INT' =
// International). Origin lives HERE, not on each perfume: the perfume form
// picks a brand from this list and syncs origin from the brand record.
// The collection starts EMPTY — brand origin for existing catalog brands is
// unknown, and seeding would invent data. NO delete in v1.

import {
  collection,
  doc,
  getDocs,
  setDoc,
  type Firestore,
} from 'firebase/firestore';

export interface BrandDoc {
  id: string;
  name: string;
  origin: 'ID' | 'INT';
  created_at?: string;
  updated_at?: string;
}

/** Parse one raw brand document; null (and warn) when corrupt, so one bad row never breaks the list. */
export function parseBrandDoc(id: string, data: unknown): BrandDoc | null {
  if (!data || typeof data !== 'object') {
    console.warn(`[brands] dokumen /brands/${id} kosong/rusak — dilewati.`);
    return null;
  }
  const d = data as Record<string, unknown>;
  if (typeof d.name !== 'string' || !d.name.trim()) {
    console.warn(`[brands] dokumen /brands/${id} tanpa nama — dilewati.`);
    return null;
  }
  if (d.origin !== 'ID' && d.origin !== 'INT') {
    console.warn(`[brands] dokumen /brands/${id} tanpa asal valid — dilewati.`);
    return null;
  }
  return {
    id,
    name: d.name.trim(),
    origin: d.origin,
    created_at: typeof d.created_at === 'string' ? d.created_at : undefined,
    updated_at: typeof d.updated_at === 'string' ? d.updated_at : undefined,
  };
}

/** Validate a brand for save: name required, origin must be 'ID' | 'INT'. */
export function validateBrandForSave(
  doc: Partial<BrandDoc>,
): { field: string; message: string }[] {
  const reasons: { field: string; message: string }[] = [];
  if (!doc.name || !doc.name.trim()) {
    reasons.push({ field: 'name', message: 'Nama brand wajib diisi.' });
  }
  if (doc.origin !== 'ID' && doc.origin !== 'INT') {
    reasons.push({ field: 'origin', message: 'Asal brand wajib dipilih.' });
  }
  return reasons;
}

/**
 * Load all brands, sorted by name (locale 'id'). [] when db is null (safe
 * for the probe harness with no Firebase); errors → console.warn + [].
 */
export async function loadBrands(db: Firestore | null): Promise<BrandDoc[]> {
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, 'brands'));
    return snap.docs
      .map(d => parseBrandDoc(d.id, d.data()))
      .filter((d): d is BrandDoc => d !== null)
      .sort((a, b) => a.name.localeCompare(b.name, 'id'));
  } catch (err) {
    console.warn('[brands] gagal memuat brands:', err);
    return [];
  }
}

/** Create a brand. Throws when db is null. */
export async function createBrand(
  db: Firestore | null,
  input: { name: string; origin: 'ID' | 'INT' },
): Promise<BrandDoc> {
  if (!db) throw new Error('Firebase belum dikonfigurasi.');
  const id = doc(collection(db, 'brands')).id;
  const now = new Date().toISOString();
  const brand: BrandDoc = {
    id,
    name: input.name.trim(),
    origin: input.origin,
    created_at: now,
    updated_at: now,
  };
  await setDoc(doc(db, 'brands', id), brand);
  return brand;
}

/** Update a brand (full doc, updated_at refreshed). Throws when db is null. */
export async function updateBrand(
  db: Firestore | null,
  brand: BrandDoc,
): Promise<BrandDoc> {
  if (!db) throw new Error('Firebase belum dikonfigurasi.');
  const updated: BrandDoc = {
    ...brand,
    name: brand.name.trim(),
    updated_at: new Date().toISOString(),
  };
  await setDoc(doc(db, 'brands', brand.id), updated);
  return updated;
}
