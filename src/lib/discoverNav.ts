// Discover (Des 2026) — daftar tab nav + kartu hub penemuan aroma.
//
// Keputusan founder: Katalog keluar dari tab bar karena sudah ada di Home
// ("Browse the catalog / See All"); slot ke-4 jadi Discover, rumah bagi
// Tanya Kurator, Scent Finder, Try it First, dan Wishlist (Des 2026,
// Wishlist pindah dari rak Pustaka — hanya jalan masuknya yang pindah,
// layar /wishlist tetap ada).
//
// 5 Des 2026 (perintah founder): Jurnal pindah ke dalam Pustaka — tab
// Diary dihapus, tab bar jadi 4. Rute /journal tetap hidup sebagai alias
// yang me-render layar Pustaka dengan segmen Jurnal aktif (lihat App.tsx:
// view 'diary' adalah alias rute, bukan layar terpisah lagi).
//
// Modul murni (tanpa DOM): satu sumber kebenaran untuk tab bar App.tsx
// dan halaman DiscoverView — dites di senstoriaDiscover.test.ts.

/** Empat tab nav — Katalog TIDAK ada di sini (hanya lewat Home); Jurnal TIDAK ada di sini (di dalam Pustaka). */
export type NavTabView = 'home' | 'library' | 'discover' | 'profile';

export const DISCOVER_ROUTE = '/discover';

export const NAV_TABS: ReadonlyArray<{ view: NavTabView; href: string }> = [
  { view: 'home', href: '/' },
  { view: 'library', href: '/library' },
  { view: 'discover', href: DISCOVER_ROUTE },
  { view: 'profile', href: '/profile' },
];

export type DiscoverCardId = 'curator' | 'finder' | 'fromShelf' | 'tryItFirst' | 'wishlist';

export interface DiscoverCardDef {
  id: DiscoverCardId;
  /** ScreenView tujuan (subhimpunan dari ScreenView di App.tsx). */
  view: DiscoverCardId;
  route: string;
}

/** Urutan kartu di halaman Discover — Finder dulu (Arah A, Des 2026,
    disetujui founder 5 Des 2026): Finder satu-satunya alat yang
    menghasilkan hasil dari kuis; Kurator mengantar ke Finder; Coba Dulu
    pratinjau; Wishlist daftar pribadi. 16 Des 2026 (perintah founder):
    Dari Lemari Kamu masuk sebagai kartu KEDUA (baris pertama di bawah
    "Jalan lain") — rekomendasi kemiripan dari parfum yang sudah
    dicintai, jalan penemuan kedua yang menghasilkan hasil. Jangan
    diubah diam-diam. */
export const DISCOVER_CARDS: ReadonlyArray<DiscoverCardDef> = [
  { id: 'finder', view: 'finder', route: '/finder' },
  { id: 'fromShelf', view: 'fromShelf', route: '/from-your-shelf' },
  { id: 'curator', view: 'curator', route: '/tanya-kurator' },
  { id: 'tryItFirst', view: 'tryItFirst', route: '/try-it-first' },
  { id: 'wishlist', view: 'wishlist', route: '/wishlist' },
];
