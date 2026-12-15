// Pill keluarga aroma + pill gender untuk kartu produk (15 Des 2026,
// referensi Dossier EU — lihat workspace/your_files/
// dossier-reference-2026-12-15.md). Dipakai bersama kartu Beranda,
// Katalog (termasuk mode afiliasi Fragrance Library), dan kartu terkait
// di Detail supaya hierarkinya konsisten: foto → nama → pill keluarga →
// meta; pill gender di pojok kiri bawah foto.
//
// Tint keluarga memakai pemetaan terdokumentasi 15 kunci → 5 tint di
// index.css (Mist: aquatic/fresh; Sage: green/aromatic; Sand: woody/
// amber/oriental/gourmand/leather/spicy/citrus; Blush: floral/fruity;
// Lavender: musky/powdery) — token yang sama dengan FAMILY_TILES di
// catalogShop.ts, tanpa warna baru dan tanpa brick. Nilai gabungan
// ("Floral Woody", "Aromatic Ambery") mengikuti kata pertamanya, yaitu
// keluarga utamanya. Keluarga tak dikenal → abu netral chip yang sudah
// dipakai di Detail (bg-gray-100), bukan warna karangan.
import React from 'react';
import { translations, type Locale } from '../lib/i18n.ts';
import type { SeedPerfume } from '../data/seedPerfumes.ts';

const FAMILY_TINT_BY_KEY: Record<string, string> = {
  aquatic: 'bg-family-mist',
  fresh: 'bg-family-mist',
  green: 'bg-family-sage',
  aromatic: 'bg-family-sage',
  woody: 'bg-family-sand',
  amber: 'bg-family-sand',
  ambery: 'bg-family-sand',
  oriental: 'bg-family-sand',
  gourmand: 'bg-family-sand',
  leather: 'bg-family-sand',
  spicy: 'bg-family-sand',
  citrus: 'bg-family-sand',
  floral: 'bg-family-blush',
  fruity: 'bg-family-blush',
  musky: 'bg-family-lavender',
  powdery: 'bg-family-lavender',
};

export function familyTintClass(primaryFamily: string): string {
  const key = primaryFamily.trim().toLowerCase().split(/\s+/)[0] ?? '';
  return FAMILY_TINT_BY_KEY[key] ?? 'bg-gray-100';
}

/** Pill keluarga aroma di blok teks kartu, di bawah nama. Tanpa data
 *  keluarga → tidak dirender (tidak ada placeholder, tidak ditebak). */
export const FamilyPill: React.FC<{ primaryFamily?: string }> = ({ primaryFamily }) => {
  if (!primaryFamily) return null;
  return (
    <span
      data-testid="card-family-pill"
      className={`inline-flex w-fit items-center rounded-full px-2.5 py-1 text-xs font-semibold leading-4 text-ink ${familyTintClass(primaryFamily)}`}
    >
      {primaryFamily}
    </span>
  );
};

/** Label gender kartu dari i18n katalog yang sudah ada (For Her / For
 *  Him / For All di kedua locale — konvensi filter katalog). 'unknown'
 *  → null, pill tidak dirender. */
export function genderPillLabel(
  genderLabel: SeedPerfume['gender_label'],
  locale: Locale,
): string | null {
  const t = translations[locale].catalogView;
  if (genderLabel === 'feminine') return t.genderFeminine;
  if (genderLabel === 'masculine') return t.genderMasculine;
  if (genderLabel === 'unisex') return t.genderUnisex;
  return null;
}

/** Pill gender dekoratif di pojok kiri bawah panel foto (NEW tetap kiri
 *  atas, hati tetap kanan atas). Bukan tombol terpisah — ia bagian dari
 *  satu target ketuk kartu. Latar paper 90% supaya terbaca di atas foto
 *  terang maupun gelap tanpa menutupi tengah botol. */
export const GenderPhotoPill: React.FC<{
  genderLabel: SeedPerfume['gender_label'];
  locale: Locale;
}> = ({ genderLabel, locale }) => {
  const label = genderPillLabel(genderLabel, locale);
  if (!label) return null;
  return (
    <span
      data-testid="card-gender-pill"
      className="absolute bottom-3 left-3 z-10 rounded-full bg-paper/90 px-2.5 py-1 text-xs font-semibold leading-4 text-ink"
    >
      {label}
    </span>
  );
};

/** Varian pill gender untuk kartu tanpa panel foto (kartu terkait di
 *  Detail): pill netral sejajar pill keluarga di blok teks. */
export const GenderTextPill: React.FC<{
  genderLabel: SeedPerfume['gender_label'];
  locale: Locale;
}> = ({ genderLabel, locale }) => {
  const label = genderPillLabel(genderLabel, locale);
  if (!label) return null;
  return (
    <span
      data-testid="card-gender-pill"
      className="inline-flex w-fit items-center rounded-full border border-ink/15 bg-paper px-2.5 py-1 text-xs font-semibold leading-4 text-ink"
    >
      {label}
    </span>
  );
};
