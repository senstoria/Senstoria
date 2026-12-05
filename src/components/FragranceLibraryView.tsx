// Fragrance Library (Des 2026) — halaman afiliasi mandiri di
// /fragrancelibrary. Duplikat Katalog (CatalogView mode afiliasi) dengan
// SATU perbedaan sengaja: kartu TIDAK membuka Detail. Halaman ini berdiri
// sendiri — tanpa tab bar, tanpa header aplikasi, tanpa tombol Back, tanpa
// footer, tanpa tautan ke halaman Senstoria lain (chrome itu disembunyikan
// App.tsx untuk view 'fragranceLibrary', mengikuti preseden 'sharedStory').
// Satu-satunya jalan keluar adalah tautan afiliasi eksternal (/go) — dan
// hanya untuk platform yang punya tautan asli. Tidak ada tautan masuk dari
// dalam aplikasi: halaman ini hanya bisa dibuka lewat URL langsung.
import React from 'react';
import { CatalogView } from './CatalogView.tsx';
import type { SeedPerfume } from '../data/seedPerfumes.ts';
import type { AffiliateAvailability } from '../lib/catalog.ts';
import type { Locale } from '../lib/i18n.ts';

interface FragranceLibraryViewProps {
  // Daftar yang SAMA dengan yang diterima CatalogView (publicPerfumes di
  // App.tsx) — kedua halaman sinkron otomatis: produk terbit saja, tanpa draft.
  perfumes: SeedPerfume[];
  // id → tautan afiliasi ADA/TIDAK per platform, dari dokumen katalog
  // (affiliateAvailabilityById). Tombol beli hanya tampil bila ada.
  affiliateLinks: Record<string, AffiliateAvailability>;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  locale: Locale;
}

export const FragranceLibraryView: React.FC<FragranceLibraryViewProps> = ({
  perfumes,
  affiliateLinks,
  wishlistIds,
  onToggleWishlist,
  locale,
}) => (
  <CatalogView
    perfumes={perfumes}
    // Pertahanan berlapis: CatalogView mode afiliasi sudah menonaktifkan
    // semua jalan ke Detail; no-op di sini memastikan tidak ada navigasi
    // in-app yang bisa lolos bila satu guard terlewat.
    onSelectPerfume={() => {}}
    wishlistIds={wishlistIds}
    onToggleWishlist={onToggleWishlist}
    // Compare adalah navigasi ke halaman lain — dinonaktifkan di sini
    // (toggle-nya juga disembunyikan CatalogView mode afiliasi).
    compareIds={[]}
    onToggleCompare={() => {}}
    locale={locale}
    affiliateMode
    affiliateLinks={affiliateLinks}
  />
);
