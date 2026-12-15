import React, { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { 
  Sparkles, 
  BookOpen, 
  RotateCcw, 
  ExternalLink, 
  Layers, 
  SlidersHorizontal, 
  ChevronRight, 
  Droplet, 
  Heart, 
  AlertCircle,
  Flame,
  ArrowRight,
  ShieldCheck,
  User as UserIcon,
  LogOut,
  X,
  HelpCircle,
  Sun,
  CloudRain,
  Moon,
  Award,
  Compass,
  MessageSquare,
  Home as HomeIcon,
  ShoppingBag
} from 'lucide-react';
import { useAuth } from './context/AuthContext.tsx';
import { translations, fmt, Locale, formatCurrency } from './lib/i18n.ts';
import { NAV_TABS } from './lib/discoverNav.ts';
import { proRatedPrice } from './lib/wishlistN5.ts';
import { loadVisibility, languageLabel, type ProfileVisibility } from './lib/profileN6.ts';
import { SEED_PERFUMES, PUBLISHED_PERFUMES, SeedPerfume } from './data/seedPerfumes.ts';
import {
  loadPublishedPerfumes,
  loadAllPerfumesForAdmin,
  createPerfume,
  updatePerfume,
  publishPerfume,
  unpublishPerfume,
  deletePerfume,
  restorePerfume,
  seedCatalogDocs,
  toSeedPerfume,
  mergeCatalogDocs,
  isMigrationComplete,
  affiliateAvailabilityById,
  SEED_FALLBACK_ENABLED,
  type PerfumeDoc,
  type CatalogSource,
} from './lib/catalog.ts';
import { 
  BottleState, 
  WearLogState, 
  StoryState, 
  ReviewState, 
  computeCollectionSummary, 
  calculateRemainingPercentage, 
  isLowBottle,
  hasLoggableBottles,
  computeScentDna,
  computeSharedBottleStats,
  mlForSprays
} from './lib/derivedCalculations.ts';
import { CompareView } from './components/CompareView.tsx';
import { CompareTray } from './components/CompareTray.tsx';
import { ReviewModal } from './components/ReviewModal.tsx';
import { BuyOptionsSheet } from './components/BuyOptionsSheet.tsx';
import { LogWearDetailSheet } from './components/LogWearDetailSheet.tsx';
import { BottomSheetOrModal } from './components/BottomSheetOrModal.tsx';
import { LegalModal, LegalTab } from './components/LegalModal.tsx';
import { LegalPage, LegalPageTab } from './components/LegalPage.tsx';
import { AuthPageView } from './components/AuthPageView.tsx';
import { OnboardingView } from './components/OnboardingView.tsx';
import { SignedInView } from './components/SignedInView.tsx';
import { hasSeenOnboarding, markOnboardingSeen as markOnboardingSeenLocal } from './lib/onboardingN7.ts';
import { captureInvitedBy, streakMomentAfterLog } from './lib/streakInvite.ts';
import { StreakMomentSheet, type StreakMoment } from './components/StreakMomentSheet.tsx';
import { HomeHeader, HomeShowcase } from './components/HomeShowcase.tsx';
import { LowBottleBanner } from './components/LowBottleBanner.tsx';
import { InstallPrompt } from './components/InstallPrompt.tsx';
import { Bottle } from './components/Bottle.tsx';
import {
  countProfilePerfumes,
  extractRankedTopNotes
} from './components/ScentDnaVisualisation.tsx';
import { computeDnaDimensionDominants } from './lib/senstoriaN10.ts';
import { TryItFirstView } from './components/TryItFirstView.tsx';
import { DecantCartView } from './components/DecantCartView.tsx';
import { BagView } from './components/BagView.tsx';
import { CheckoutView, type PlaceOrderInput } from './components/CheckoutView.tsx';
import {
  addToSalesBag,
  buildOrderDoc,
  buildOrderNumber,
  computeSalesTotals,
  DELIVERY_ESTIMATES,
  fetchShippingQuote,
  isMidtransConfigured,
  isShippingRatesConfigured,
  loadMidtransSnap,
  loadSalesBag,
  removeFromSalesBag,
  requestMidtransToken,
  resolveSalesBagPerfumes,
  salesBagUnitCount,
  setSalesBagQuantity,
  type SalesBag,
  type SalesCourier,
  type SalesDeliveryMethod,
  type SalesOrder,
  type PromoCode,
  type ShippingQuote,
} from './lib/salesN12.ts';
import {
  addToDecantCart,
  loadDecantCart,
  removeFromDecantCart,
  saveDecantCart,
  setDecantCartQuantity,
  type DecantCart,
  type DecantCartSizeMl,
} from './lib/decantCartN9.ts';
import {
  TOAST_DURATION_MS,
  TOAST_EXIT_MS,
  hapticTick,
  usePrefersReducedMotion,
} from './lib/motion.ts';
import { resolveInitialLocale } from './lib/detectLocale.ts';
import { useHideBarsOnScroll } from './lib/useHideBarsOnScroll.ts';
import { parseStatePreview, useDelayedFlag, useOnlineStatus, type StatePreview } from './lib/statePreview.ts';
import {
  OfflineBanner,
  PreviewBar,
  ViewEmptyHome,
  ViewEmptyResults,
  ViewError,
  ViewSkeleton,
} from './components/StateViews.tsx';
import {
  saveBottleToFirestore,
  fetchUserBottlesFromFirestore,
  fetchUserWearLogsFromFirestore,
  saveStoryToFirestore,
  fetchUserStoriesFromFirestore,
  saveReviewToFirestore,
  updateReviewStatus,
  softDeleteReviewForAdmin,
  fetchAllApprovedReviewsFromFirestore,
  createSalesOrder,
  newSalesOrderId,
  updateSalesOrderStatus,
  fetchUserSalesOrders,
  validatePromoCode,
  createSharedStory,
  fetchUserSharedStories,
  revokeSharedStory,
  db,
  auth,
} from './lib/firebase.ts';
import { logAdminAction, ADMIN_ACTIONS } from './lib/adminAudit.ts';
import {
  buildSharedStoryDoc,
  parseSharedStoryPath,
  sharedStoryUrl,
  type SharedStoryDoc,
} from './lib/storySharingN13.ts';
import {
  fetchServerExportData,
  deleteAllUserServerData,
  deleteAuthAccount,
  type DeleteOutcome,
} from './lib/dataPortability.ts';
import {
  logWearTransaction,
  retractWearLogTransaction,
  softDeleteWearLogDoc,
  restoreWearLogDoc,
  softDeleteBottleDoc,
  restoreBottleDoc,
  fetchWishlistIds,
  fetchCompareIds,
  addWishlistItem,
  removeWishlistItem,
  addCompareItem,
  removeCompareItem,
  fetchAffiliateClicksForAdmin,
  newClientOpId,
  planWear,
  type AffiliateClickRow
} from './lib/dataLayer.ts';
import { INITIAL_WEAR_LOGS, INITIAL_SCENT_STORIES, INITIAL_REVIEWS } from './data/seedDiaryData.ts';
const ScentFinderView = React.lazy(() => import('./components/ScentFinderView.tsx').then(m => ({ default: m.ScentFinderView })));
const DiscoverView = React.lazy(() => import('./components/DiscoverView.tsx').then(m => ({ default: m.DiscoverView })));
const AdminDashboardView = React.lazy(() => import('./components/AdminDashboardView.tsx').then(m => ({ default: m.AdminDashboardView })));
// Sprint 7: CatalogView lazy-loads too (the last static view import). This
// is the bundle decision for the 1,007 kB raw chunk: splitting the catalog
// out of the initial chunk instead of recording the 0.7% overage.
const CatalogView = React.lazy(() => import('./components/CatalogView.tsx').then(m => ({ default: m.CatalogView })));
// Fragrance Library (Des 2026): halaman afiliasi mandiri — lazy seperti
// Katalog, supaya tidak menambah chunk awal.
const FragranceLibraryView = React.lazy(() => import('./components/FragranceLibraryView.tsx').then(m => ({ default: m.FragranceLibraryView })));
const ProductDetailView = React.lazy(() => import('./components/ProductDetailView.tsx').then(m => ({ default: m.ProductDetailView })));
const LibraryView = React.lazy(() => import('./components/LibraryView.tsx').then(m => ({ default: m.LibraryView })));
const WishlistView = React.lazy(() => import('./components/WishlistView.tsx').then(m => ({ default: m.WishlistView })));
const CuratorView = React.lazy(() => import('./components/CuratorView.tsx').then(m => ({ default: m.CuratorView })));
const ScentDiaryView = React.lazy(() => import('./components/ScentDiaryView.tsx').then(m => ({ default: m.ScentDiaryView })));
const SharedStoryView = React.lazy(() => import('./components/SharedStoryView.tsx').then(m => ({ default: m.SharedStoryView })));
// Fase N6 (G1, G2, G7, G8, G12, G13, G15, G16 + P1, P10, P12, P13):
// Profil / Settings / Bahasa — lazy seperti layar fitur lainnya.
const ProfileView = React.lazy(() => import('./components/ProfileView.tsx').then(m => ({ default: m.ProfileView })));
const EditProfileView = React.lazy(() => import('./components/EditProfileView.tsx').then(m => ({ default: m.EditProfileView })));
const SettingsView = React.lazy(() => import('./components/SettingsView.tsx').then(m => ({ default: m.SettingsView })));
const LanguageView = React.lazy(() => import('./components/LanguageView.tsx').then(m => ({ default: m.LanguageView })));
const InboxView = React.lazy(() => import('./components/InboxView.tsx').then(m => ({ default: m.InboxView })));
const NotificationsView = React.lazy(() => import('./components/NotificationsView.tsx').then(m => ({ default: m.NotificationsView })));
const VisibilityView = React.lazy(() => import('./components/VisibilityView.tsx').then(m => ({ default: m.VisibilityView })));
const AboutView = React.lazy(() => import('./components/AboutView.tsx').then(m => ({ default: m.AboutView })));
const MembershipView = React.lazy(() => import('./components/ProfileExtrasView.tsx').then(m => ({ default: m.MembershipView })));
const OrdersView = React.lazy(() => import('./components/ProfileExtrasView.tsx').then(m => ({ default: m.OrdersView })));
const ScentDnaScreen = React.lazy(() => import('./components/ProfileExtrasView.tsx').then(m => ({ default: m.ScentDnaScreen })));


// 5 Des 2026 (perintah founder): Jurnal pindah ke dalam Pustaka —
// 'diary' bukan layar terpisah lagi, melainkan alias rute /journal yang
// me-render layar Pustaka dengan segmen Jurnal aktif (lihat render
// LibraryView di bawah: segment = view 'diary' ? 'jurnal' : 'lemari').
// Semua pemakaian setView('diary') lama (Beranda, Detail, Pustaka)
// tetap berarti "buka Jurnal" tanpa perubahan. Tab Diary dihapus dari
// NAV_TABS (discoverNav.ts); tab Pustaka aktif juga saat view 'diary'.
type ScreenView = 'home' | 'library' | 'diary' | 'catalog' | 'discover' | 'tryItFirst' | 'finder' | 'compare' | 'detail' | 'wishlist' | 'curator' | 'admin' | 'legal' | 'auth' | 'profile' | 'editProfile' | 'settings' | 'language' | 'inbox' | 'notifications' | 'visibility' | 'about' | 'membership' | 'orders' | 'scentDna' | 'cart' | 'bag' | 'checkout' | 'sharedStory' | 'fragranceLibrary';

// Product Detail share meta (26 Nov 2026): Detail overwrites the document
// title + og/twitter tags with the product; leaving Detail restores the
// defaults captured on first use. JS-updated tags do NOT change
// WhatsApp/Telegram crawler previews (they read static index.html) —
// they only make the in-app/browser share card correct. The canonical
// link is deliberately untouched here (audit item F-01, separate work).
const PRODUCT_META_ATTRS: { attr: string; kind: 'property' | 'name' }[] = [
  { attr: 'og:title', kind: 'property' },
  { attr: 'og:description', kind: 'property' },
  { attr: 'og:url', kind: 'property' },
  { attr: 'twitter:title', kind: 'name' },
  { attr: 'twitter:description', kind: 'name' },
];
const captureDefaultMeta = (): Record<string, string | null> => {
  const out: Record<string, string | null> = {};
  for (const { attr, kind } of PRODUCT_META_ATTRS) {
    const el = document.querySelector(`meta[${kind}="${attr}"]`);
    out[attr] = el ? el.getAttribute('content') : null;
  }
  return out;
};
const applyMeta = (values: Record<string, string | null>) => {
  for (const { attr, kind } of PRODUCT_META_ATTRS) {
    const value = values[attr];
    let el = document.querySelector(`meta[${kind}="${attr}"]`) as HTMLMetaElement | null;
    if (value === null || value === undefined) { el?.remove(); continue; }
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(kind, attr);
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  }
};

// English deep links for the main features (27 Nov 2026, founder order
// 26 Nov 08:56 WIB "buat deep link Inggris untuk semua fitur utama"):
// English canonical ONLY — no Indonesian aliases, nothing legacy to
// protect. UI labels stay Indonesian (Pustaka, Jurnal, Coba Dulu, ...).
// Home stays at '/' (no /home route). /catalog/<slug> + /katalog alias
// (PR #64/#65), /legal/* and /auth/* already exist and are untouched
// by this map.
const FEATURE_ROUTE_BY_VIEW: Partial<Record<ScreenView, string>> = {
  library: '/library',
  diary: '/journal',
  discover: '/discover',
  finder: '/finder',
  tryItFirst: '/try-it-first',
  compare: '/compare',
  wishlist: '/wishlist',
  // Fase N8 (G10 + P5): Tanya Kurator — pemandu percakapan untuk Finder.
  curator: '/tanya-kurator',
  // Fase N9 (B2 + E1 + P4): Keranjang decant — pernyataan niat, tanpa harga.
  cart: '/keranjang',
  // Fase N12 (gerbang S3): Bag + Checkout — belanja botol full-size.
  bag: '/bag',
  checkout: '/checkout',
  // Fase N6 (G1, G2, G7, G8, G12, G13, G15, G16 + P1, P10, P12, P13):
  // Profil / Settings / Bahasa — satu rute per layar, pola yang sama.
  profile: '/profile',
  editProfile: '/edit-profile',
  settings: '/settings',
  language: '/language',
  inbox: '/inbox',
  notifications: '/notifications',
  visibility: '/visibility',
  about: '/about',
  membership: '/membership',
  orders: '/orders',
  scentDna: '/scent-dna',
  // Track C (28 Nov 2026, keputusan founder 22:04 WIB): rute khusus
  // /admin — dibuka lewat link saja (senstoria.app/admin), tanpa tombol
  // Admin Panel di Profil atau di mana pun.
  admin: '/admin',
  // Fragrance Library (Des 2026): rute khusus /fragrancelibrary — dibuka
  // lewat URL langsung saja, tanpa tautan masuk dari dalam aplikasi.
  fragranceLibrary: '/fragrancelibrary',
};
const FEATURE_VIEW_BY_ROUTE: Record<string, ScreenView> = {
  library: 'library',
  journal: 'diary',
  discover: 'discover',
  finder: 'finder',
  'try-it-first': 'tryItFirst',
  compare: 'compare',
  wishlist: 'wishlist',
  'tanya-kurator': 'curator',
  // Fase N9 (P4): Keranjang decant.
  keranjang: 'cart',
  // Fase N12 (gerbang S3): Bag + Checkout.
  bag: 'bag',
  checkout: 'checkout',
  profile: 'profile',
  'edit-profile': 'editProfile',
  settings: 'settings',
  language: 'language',
  inbox: 'inbox',
  notifications: 'notifications',
  visibility: 'visibility',
  about: 'about',
  membership: 'membership',
  orders: 'orders',
  'scent-dna': 'scentDna',
  // Track C: /admin → view 'admin' (panel bila isAdmin, halaman
  // penolakan bila bukan — lihat render di bawah).
  admin: 'admin',
  // Fragrance Library (Des 2026): /fragrancelibrary → view
  // 'fragranceLibrary' (halaman afiliasi mandiri, tanpa tautan masuk).
  fragrancelibrary: 'fragranceLibrary',
};

const INITIAL_USER_BOTTLES: BottleState[] = [
  {
    id: 'bot_001',
    perfume_id: 'prf_013', // HMNS The Perfection (published)
    status: 'in_use',
    format: 'full',
    size_ml: 100,
    remaining_ml: 78,
    ml_per_wear: 0.5,
    price_idr: 633215,
    is_favorite: true
  },
  {
    id: 'bot_002',
    perfume_id: 'prf_014', // Carl & Claire Enchantée (published)
    status: 'in_use',
    format: 'full',
    size_ml: 30,
    remaining_ml: 4.2, // <= 20% -> Low bottle trigger
    ml_per_wear: 0.5,
    price_idr: 279000,
    is_favorite: true
  }
];

// Sprint 2 (W-1 fix): these seed ids are DEMO-ONLY. They used to be the
// hard-coded initial state for every visitor; now they load only when the
// visitor explicitly enables labelled demo mode. Real visitors start empty.
const DEMO_WISHLIST_IDS = ['prf_013', 'prf_014'];
const DEMO_COMPARE_IDS = ['prf_013', 'prf_014'];

// Discover (Des 2026) — ikon tiap tab (daftar tab + href di discoverNav.ts
// NAV_TABS; ikon tetap di sini karena komponen, bukan data murni).
// 5 Des 2026: tab Diary dihapus (Jurnal pindah ke dalam Pustaka).
const TAB_ICONS = {
  home: HomeIcon,
  library: BookOpen,
  discover: Compass,
  profile: UserIcon,
} as const;

export default function App() {
  const { user, isLoading, isDemoMode, backendConfigured, login, signup, signInWithProvider, logout, resetPassword, updateDisplayName, updateUsername, checkUsername, demoUsername, markOnboardingSeen, resendVerification, enableDemoMode, disableDemoMode } = useAuth();
  
  // Sprint 7: locale persists across reloads (was React state only, so a
  // reload always reverted EN→ID). Stored value is validated on read; a
  // corrupt or unknown value falls back to 'id'.
  // Fase N11 (W-19): locale awal dari bahasa browser ketika belum ada
  // locale tersimpan. Locale yang sudah disimpan pengguna tidak pernah
  // ditimpa oleh deteksi browser (resolveInitialLocale).
  const [locale, setLocale] = useState<Locale>(() => {
    try {
      return resolveInitialLocale(
        localStorage.getItem('senstoria_locale'),
        typeof navigator !== 'undefined' ? navigator.language : undefined,
      );
    } catch {
      return 'id';
    }
  });

  // BR-12: <html lang> + judul dokumen mengikuti locale aktif.
  React.useEffect(() => {
    document.documentElement.lang = locale;
    document.title = translations[locale].app.documentTitle;
    try {
      localStorage.setItem('senstoria_locale', locale);
    } catch {
      // Private mode / blocked storage: locale still works for the session.
    }
  }, [locale]);
  const [view, setViewRaw] = useState<ScreenView>(() => {
    try {
      const pathname = window.location.pathname;
      if (parseSharedStoryPath(pathname)) return 'sharedStory';
      if (/^\/legal\/(privacy|terms|affiliate|faq)$/.test(pathname)) return 'legal';
      if (/^\/auth\/(signin|signup)$/.test(pathname)) return 'auth';

      const catalog = pathname.match(/^\/(catalog|katalog)(?:\/([^/]+))?\/?$/);
      if (catalog) return catalog[2] ? 'detail' : 'catalog';

      const feature = pathname.match(/^\/(library|journal|finder|try-it-first|compare|wishlist|tanya-kurator|keranjang|bag|checkout|profile|edit-profile|settings|language|inbox|notifications|visibility|about|membership|orders|scent-dna|admin|discover|fragrancelibrary)(?:\/.*)?$/);
      return feature ? FEATURE_VIEW_BY_ROUTE[feature[1]] : 'home';
    } catch {
      return 'home';
    }
  });
  const [navDirection, setNavDirection] = useState<'forward' | 'back' | 'tab'>('tab');

  // Fase N11: kedalaman layar untuk arah transisi (1 = layar tab/fitur,
  // 2 = detail/layar dalam). Naik = maju, turun = mundur, sama = tab
  // (crossfade). Satu wrapper — semua 90+ situs setView ikut.
  const VIEW_DEPTH: Record<ScreenView, number> = {
    home: 1, library: 1, diary: 1, catalog: 1, discover: 1, tryItFirst: 1, finder: 1,
    compare: 1, wishlist: 1, curator: 1, cart: 1, profile: 1, fragranceLibrary: 1,
    detail: 2, editProfile: 2, settings: 2, language: 2, inbox: 2,
    notifications: 2, visibility: 2, about: 2, membership: 2, orders: 2,
    scentDna: 2, admin: 2, legal: 2, auth: 2, bag: 2, checkout: 2, sharedStory: 2,
  };
  const setView = useCallback((next: ScreenView) => {
    const current = viewRef.current;
    if (next === current) {
      setViewRaw(next);
      return;
    }
    const dir =
      VIEW_DEPTH[next] > VIEW_DEPTH[current]
        ? 'forward'
        : VIEW_DEPTH[next] < VIEW_DEPTH[current]
          ? 'back'
          : 'tab';
    setNavDirection(dir);
    try {
      document.documentElement.dataset.navDirection = dir;
    } catch {
      /* non-DOM (tes): abaikan */
    }
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (typeof doc.startViewTransition === 'function') {
      try {
        doc.startViewTransition(() => {
          flushSync(() => setViewRaw(next));
        });
        return;
      } catch {
        /* Fallback ke set biasa di bawah. */
      }
    }
    setViewRaw(next);
  }, []);

  // Fase N6 (G15/P13): visibilitas profil tersimpan (localStorage) —
  // dibaca sekali saat mount; VisibilityView menyimpan + memberi tahu
  // App lewat onVisibilityChange supaya sub-teks di Profil/Settings
  // langsung ikut berubah.
  const [profileVisibility, setProfileVisibility] = useState<ProfileVisibility>(() => loadVisibility());

  // Tahap 2 (§4): keadaan layar lewat URL `?state=…` — dibaca sekali saat
  // mount; navigasi antar-tab tidak menghapusnya (state React), dan
  // keluar dari pratinjau juga menghapus `?state=` dari URL.
  const [statePreview, setStatePreview] = useState<StatePreview | null>(() =>
    parseStatePreview(window.location.search),
  );
  const online = useOnlineStatus();
  // Tahap 2 (§4): skeleton Beranda baru muncul bila loading melebihi
  // ~300ms — selama 300ms pertama konten asli tetap tampil.
  const showHomeLoadingSkeleton = useDelayedFlag(statePreview === 'loading');
  const clearStatePreview = () => {
    applyStatePreview(null);
  };
  // Tahap 2 (§4): berpindah keadaan dari pemilih di bar pratinjau — URL
  // `?state=` tetap sumber kebenaran, jadi pemilih menulisnya kembali
  // lewat replaceState (tanpa memuat ulang). Tanpa ini, keadaan Finder
  // tidak bisa dicapai: Finder bukan tab dan tidak punya deep link
  // sendiri, jadi pemilih inilah satu-satunya jalan masuknya.
  const applyStatePreview = (next: StatePreview | null) => {
    setStatePreview(next);
    try {
      const url = new URL(window.location.href);
      if (next) url.searchParams.set('state', next);
      else url.searchParams.delete('state');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch {
      // Abaikan: pratinjau sudah berubah lewat state.
    }
  };

  // Sprint 4: legal pages are real routes (/legal/<tab>), deep-linkable
  // without login. The mount effect also migrates legacy #terms/#privacy
  // hashes (which previously only changed the URL hash and left the modal
  // X close broken) to the route.
  const [legalTab, setLegalTab] = useState<LegalPageTab>('privacy');
  // Auth split page (founder 31 Okt 2026): auth is a dedicated view, not
  // a modal. The view the user came from is remembered so Back returns
  // there instead of dead-ending or always dropping to Home. The same
  // return-view pattern is applied to legal pages, so opening
  // terms/privacy from the auth consent checkbox returns to auth.
  const [authReturnView, setAuthReturnView] = useState<ScreenView>('home');
  const [legalReturnView, setLegalReturnView] = useState<ScreenView>('home');
  // Back-button fix (founder report 31 Oct 2026: Back on the auth page
  // did nothing after switching tabs): goAuth/goLegal are also the
  // tab-switch handlers, so they must NOT overwrite the remembered
  // return view with the page itself. When already on auth/legal,
  // keep the previously remembered return view. The close handlers
  // defensively fall back to 'home' if the remembered target is the
  // page itself (e.g. a deep link, or a return view recorded before
  // this fix), so Back can never no-op while also pushing '/' —
  // previously setView('auth') changed nothing while pushState('/')
  // still ran, leaving URL and content inconsistent.
  const goLegal = (tab: LegalPageTab) => {
    if (view !== 'legal') setLegalReturnView(view);
    setLegalTab(tab);
    setView('legal');
    window.history.pushState(null, '', `/legal/${tab}`);
  };
  const goAuth = (tab: 'signin' | 'signup') => {
    if (view !== 'auth') setAuthReturnView(view);
    setAuthTab(tab);
    setView('auth');
    window.history.pushState(null, '', `/auth/${tab}`);
  };
  const closeAuthToReturnView = () => {
    const target = authReturnView === 'auth' ? 'home' : authReturnView;
    setView(target);
    window.history.pushState(null, '', target === 'legal' ? `/legal/${legalTab}` : '/');
  };
  const closeLegalToReturnView = () => {
    // After the fallback above, target can never be 'legal' itself, so
    // the URL mapping only needs the auth case; anything else is '/'.
    const target = legalReturnView === 'legal' ? 'home' : legalReturnView;
    setView(target);
    window.history.pushState(null, '', target === 'auth' ? `/auth/${authTab}` : '/');
  };

  // Fase N7 (P2) — gerbang onboarding first-run. Tampil HANYA saat
  // masuk dari '/' dan flag belum ada (localStorage; flag Firestore
  // menyusul lewat effect di bawah untuk lintas perangkat). Deep link
  // fitur (/catalog, /library, ...) melewati gerbang — pengguna yang
  // datang lewat tautan dibagikan tidak dicegat. Bukan rute URL: tidak
  // ada entri di FEATURE_ROUTE_BY_VIEW / parseFeaturePath (keputusan
  // eksplisit; tes onboardingN7 menegaskan tidak ada rute).
  // Pengguna lama tidak pernah diblokir: setiap langkah punya Lewati.
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    try {
      return !hasSeenOnboarding(localStorage) && window.location.pathname === '/';
    } catch {
      return false;
    }
  });
  // Invite friends (Stage 1): capture `?invited_by=@handle` on load and
  // persist it through onboarding; signup records it on the new user's
  // own document (AuthContext). Invalid values are ignored.
  const [invitedBy] = useState<string | null>(() => {
    try {
      return captureInvitedBy(window.location.search, localStorage);
    } catch {
      return null;
    }
  });
  // A12 — layar konfirmasi masuk (null = tidak tampil).
  const [signedInOverlay, setSignedInOverlay] = useState<{ name: string } | null>(null);
  const finishOnboarding = React.useCallback(() => {
    markOnboardingSeenLocal(localStorage);
    setShowOnboarding(false);
    if (user) void markOnboardingSeen();
  }, [user, markOnboardingSeen]);
  // "Masuk" dari welcome onboarding: keluar dari gerbang (dianggap
  // selesai — kuesioner bersifat opsional dan Finder menanyakan hal
  // yang sama) lalu ke Auth.
  const handleOnboardingGoAuth = React.useCallback(() => {
    finishOnboarding();
    goAuth('signin');
  }, [finishOnboarding, goAuth]);
  // Flag Firestore lintas perangkat: bila akun ini sudah menyelesaikan
  // onboarding di perangkat lain, gerbang tidak muncul di sini.
  React.useEffect(() => {
    if (user?.onboardingSeen) {
      markOnboardingSeenLocal(localStorage);
      setShowOnboarding(false);
    }
  }, [user?.onboardingSeen]);
  React.useEffect(() => {
    const parseLegalPath = (): LegalPageTab | null => {
      const m = window.location.pathname.match(/^\/legal\/(privacy|terms|affiliate|faq)$/);
      return m ? (m[1] as LegalPageTab) : null;
    };
    const parseAuthPath = (): 'signin' | 'signup' | null => {
      const m = window.location.pathname.match(/^\/auth\/(signin|signup)$/);
      return m ? (m[1] as 'signin' | 'signup') : null;
    };
    // Product deep link (26 Nov 2026): the canonical path is English
    // /catalog/<slug> (founder order "untuk link gunakan bahasa inggris");
    // the Indonesian /katalog/<slug> stays as an alias. `slug: null`
    // means a bare /catalog or /katalog (Catalog view); `alias` is true
    // when the URL used the Indonesian spelling.
    const parseCatalogPath = (): { slug: string | null; alias: boolean } | null => {
      const m = window.location.pathname.match(/^\/(catalog|katalog)(?:\/([^/]+))?\/?$/);
      if (!m) return null;
      const alias = m[1] === 'katalog';
      if (!m[2]) return { slug: null, alias };
      try { return { slug: decodeURIComponent(m[2]), alias }; }
      catch { return { slug: m[2], alias }; }
    };
    // Deep link into a product (26 Nov 2026): /catalog/<slug> opens its
    // Detail view, bare /catalog opens the Catalog. An unknown slug opens
    // the Catalog too — never a fake product, never a crash. The lookup
    // matches slug first, then id, so a record without a slug (a
    // user-added custom perfume) is still reachable by its id. An alias
    // /katalog/* URL opens the same view, then canonicalizes the address
    // bar to the /catalog equivalent with replaceState — no extra history
    // entry, so Back from there never returns to the /katalog URL.
    // Returns true when the pathname was a catalog route at all.
    const openCatalogPath = (): boolean => {
      const k = parseCatalogPath();
      if (!k) return false;
      if (k.slug === null) {
        setView('catalog');
        if (k.alias) window.history.replaceState(null, '', '/catalog');
        return true;
      }
      const found = allActivePerfumes.find(p => p.slug === k.slug || p.id === k.slug);
      if (found) {
        setSelectedPerfumeId(found.id);
        setView('detail');
        if (k.alias) window.history.replaceState(null, '', `/catalog/${found.slug || found.id}`);
      } else {
        setView('catalog');
        if (k.alias) window.history.replaceState(null, '', '/catalog');
      }
      return true;
    };
    // Feature deep links (27 Nov 2026): /library, /journal, /finder,
    // /try-it-first, /compare open their view. A sub-path (e.g.
    // /library/anything) opens the feature's view too — never a crash —
    // and canonicalizes the address bar to the bare route with
    // replaceState, so no extra history entry is created.
    // Fase N13 (P11): tautan berbagi publik /s/<token> — halaman tanpa
    // akun. Bukan entri FEATURE_ROUTE_BY_VIEW (bukan layar fitur):
    // parse terpisah, token disimpan di state, URL dibiarkan apa adanya
    // (efek URL Sprint 7 tidak mengenal /s/, jadi tidak menimpanya).
    const parseSharedPath = (): string | null => parseSharedStoryPath(window.location.pathname);
    const openSharedPath = (): boolean => {
      const token = parseSharedPath();
      if (!token) return false;
      setSharedStoryToken(token);
      setView('sharedStory');
      return true;
    };
    const parseFeaturePath = (): ScreenView | null => {
      const m = window.location.pathname.match(/^\/(library|journal|finder|try-it-first|compare|wishlist|tanya-kurator|keranjang|bag|checkout|profile|edit-profile|settings|language|inbox|notifications|visibility|about|membership|orders|scent-dna|admin|discover|fragrancelibrary)(?:\/.*)?$/);
      return m ? FEATURE_VIEW_BY_ROUTE[m[1]] : null;
    };
    const openFeaturePath = (): boolean => {
      const v = parseFeaturePath();
      if (!v) return false;
      setView(v);
      const route = FEATURE_ROUTE_BY_VIEW[v]!;
      if (window.location.pathname !== route) window.history.replaceState(null, '', route);
      return true;
    };
    const onPopState = () => {
      const a = parseAuthPath();
      if (a) { setAuthTab(a); setView('auth'); return; }
      const p = parseLegalPath();
      if (p) { setLegalTab(p); setView('legal'); return; }
      if (openSharedPath()) return;
      if (openCatalogPath()) return;
      if (openFeaturePath()) return;
      // Bare '/' (or an unknown path): Back from a Detail view returns to
      // the view Detail was opened from; anywhere else goes Home.
      if (viewRef.current === 'detail') setView(detailReturnViewRef.current);
      else setView('home');
    };
    // Browser Back/Forward fix (founder report 31 Oct 2026): the popstate
    // listener must be registered ALWAYS, before any initial-path branch
    // below returns. Previously the deep-link branches returned early,
    // before addEventListener ran, so on a direct open of /auth/* or
    // /legal/* the browser Back/Forward buttons changed the URL but
    // never updated the view/tab until a reload. The initial-path
    // handling below only sets the starting view/tab; it no longer
    // gates listener registration. This covers auth and legal equally,
    // since both deep-link branches had the same early return.
    window.addEventListener('popstate', onPopState);
    const fromAuthPath = parseAuthPath();
    if (fromAuthPath) { setAuthTab(fromAuthPath); setView('auth'); }
    else {
      const fromPath = parseLegalPath();
      if (fromPath) { setLegalTab(fromPath); setView('legal'); }
      else if (!openSharedPath() && !openCatalogPath() && !openFeaturePath()) {
        const hashTab = window.location.hash.replace('#', '');
        if (hashTab === 'terms' || hashTab === 'privacy' || hashTab === 'affiliate' || hashTab === 'faq') {
          setLegalTab(hashTab); setView('legal');
          window.history.replaceState(null, '', `/legal/${hashTab}`);
        }
      }
    }
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sprint 7: SPA URL/title lag — setView does not touch the URL, so after
  // leaving a legal page the address bar kept showing /legal/* and the
  // document title stayed on the legal page. When the view moves AWAY from
  // legal, reset the URL to / and restore the locale document title.
  // The first render is skipped (prevView undefined) so a deep link into
  // /legal/* on mount is not clobbered. Extended for the auth split page:
  // leaving /auth/* the same way resets the URL (goAuth/closeAuth push
  // the correct URL themselves; this is only a backstop).
  // (Moved above the Sprint 7 URL effect: the effect's dependency array
  // reads it, and a deps array executes during render — unlike the
  // effect body, it cannot reference a variable declared later.)
  const [selectedPerfumeId, setSelectedPerfumeId] = useState<string>('prf_013');
  const prevViewRef = React.useRef<ScreenView | undefined>(undefined);
  // Product Detail deep link (26 Nov 2026): the popstate handler is
  // registered once on mount, so it cannot read fresh state — these refs
  // are the bridge. viewRef mirrors the current view;
  // detailReturnViewRef remembers which view Detail was opened from, so
  // Back returns there instead of always dropping to Home.
  const viewRef = React.useRef<ScreenView>(view);
  const detailReturnViewRef = React.useRef<ScreenView>('home');
  // Tahap 1 (26 Nov 2026): apakah entri Detail di history dibuat oleh
  // aplikasi sendiri (push dari dalam app) atau oleh deep link langsung.
  // Hanya dalam kasus pertama tombol "Kembali ke Katalog" boleh memakai
  // history.back() — entri di bawahnya sudah URL layar sebelumnya.
  const detailPushedRef = React.useRef<boolean>(false);
  // Tahap 1 (D-4): Finder sedang menampilkan hasil (bukan kuis) — tab bar
  // bersembunyi di hasil Finder. Diisi lewat onResultsChange di bawah.
  const [finderShowingResults, setFinderShowingResults] = useState<boolean>(false);
  // Original <head> meta values, captured the first time a Detail view
  // overwrites them, so leaving Detail restores exactly what was there.
  const defaultMetaRef = React.useRef<Record<string, string | null> | null>(null);
  const setProductMeta = (perfume: SeedPerfume, loc: Locale) => {
    if (!defaultMetaRef.current) defaultMetaRef.current = captureDefaultMeta();
    const title = `${perfume.name} - ${perfume.brand} | Senstoria`;
    const description = loc === 'id'
      ? `${perfume.name} oleh ${perfume.brand} (${perfume.concentration}) — Temukan aroma ini di Senstoria.`
      : `${perfume.name} by ${perfume.brand} (${perfume.concentration}) — Find this scent on Senstoria.`;
    document.title = title;
    applyMeta({
      'og:title': title,
      'og:description': description,
      'og:url': `${window.location.origin}/catalog/${perfume.slug || perfume.id}`,
      'twitter:title': title,
      'twitter:description': description,
    });
  };
  const restoreProductMeta = () => {
    if (defaultMetaRef.current) applyMeta(defaultMetaRef.current);
  };
  // Fase N3 (Audit Step 3): navigasi utama sebagai <a href> — tautan
  // asli (bisa dibuka di tab baru, dikenali screen reader sebagai
  // navigasi), dengan onClick yang preventDefault lalu menjalankan
  // transisi SPA yang sama seperti sebelumnya. Rute mengikuti
  // FEATURE_ROUTE_BY_VIEW; home '/' tidak ada di map itu. Masuk
  // Katalog dari nav selalu membersihkan filter silang Detail
  // (catalogFilter*), sama seperti perilaku tombol sebelumnya.
  const routeForView = (v: ScreenView): string =>
    v === 'home' ? '/' : (FEATURE_ROUTE_BY_VIEW[v] ?? '/');
  const goViewLink = (v: ScreenView, e: React.MouseEvent) => {
    e.preventDefault();
    if (v === 'catalog') {
      setCatalogFilterNote(null);
      setCatalogFilterBrand(null);
      setCatalogFilterFamily(null);
    }
    setView(v);
  };
  React.useEffect(() => {
    const prev = prevViewRef.current;
    prevViewRef.current = view;
    viewRef.current = view;
    // Fase N3 (Audit Step 3): ganti tab/layar mereset scroll ke atas —
    // pengguna tidak boleh mendarat di tengah halaman layar baru.
    // Render pertama dilewati (prev undefined): deep link dan
    // pemulihan scroll browser tidak diganggu. Perubahan locale atau
    // parfum terpilih (view sama) juga tidak mereset.
    if (prev !== undefined && prev !== view) {
      window.scrollTo(0, 0);
    }
    // Sprint 7 backstop: leaving legal/auth resets the URL — KECUALI bila
    // layar tujuan adalah Katalog (Tahap 1): cabang Katalog di bawah
    // mendorong /catalog langsung, supaya Back kembali ke halaman
    // legal/auth tadi, bukan ke '/'.
    if (prev === 'legal' && view !== 'legal' && view !== 'catalog' && window.location.pathname.startsWith('/legal/')) {
      window.history.replaceState(null, '', '/');
      document.title = translations[locale].app.documentTitle;
    }
    if (prev === 'auth' && view !== 'auth' && view !== 'catalog' && window.location.pathname.startsWith('/auth/')) {
      window.history.replaceState(null, '', '/');
      document.title = translations[locale].app.documentTitle;
    }
    // Tahap 1 (26 Nov 2026): URL sebagai state — HANYA untuk rute yang
    // sudah ada (/catalog/<slug>, /catalog, alias /katalog/, /legal/*,
    // /auth/*). Aturan: masuk Detail mendorong /catalog/<slug> (guard
    // pathname mencegah entri duplikat saat deep link); keluar Detail
    // menyamakan URL dengan layar tujuan (/catalog, /bag, atau '/'
    // untuk layar lain) lewat replaceState — Back tidak kembali ke Detail
    // yang baru ditinggalkan; masuk Katalog dari URL tanpa rute mendorong
    // /catalog (tapi diam saat Back browser, yang sudah menaruh pathname
    // dengan benar); pindah dari rute katalog ke layar tanpa rute
    // mendorong '/'. Judul + meta dipulihkan saat keluar Detail —
    // kecuali judul halaman legal (LegalPage mengatur judulnya sendiri);
    // URL tujuan yang sudah punya rute sendiri (legal/auth) jangan
    // disentuh.
    if (view === 'detail') {
      const slug = selectedPerfume.slug || selectedPerfume.id;
      const target = `/catalog/${slug}`;
      if (prev !== 'detail' && prev !== undefined) detailReturnViewRef.current = prev;
      if (window.location.pathname !== target) {
        window.history.pushState(null, '', target);
        detailPushedRef.current = true;
      }
      setProductMeta(selectedPerfume, locale);
      return;
    }
    if (prev === 'detail') {
      // Meta tags selalu dipulihkan (LegalPage hanya mengatur
      // document.title, bukan meta — jadi ini tidak menabrak judul
      // halaman legal/auth).
      restoreProductMeta();
      detailPushedRef.current = false;
      const p = window.location.pathname;
      if (p === '/catalog' || p === '/katalog' || p.startsWith('/catalog/') || p.startsWith('/katalog/')) {
        document.title = translations[locale].app.documentTitle;
        const target = view === 'bag' ? '/bag' : view === 'catalog' ? '/catalog' : '/';
        if (p !== target) window.history.replaceState(null, '', target);
      } else if (!p.startsWith('/legal/')) {
        // Keluar Detail ke layar tanpa rute (mis. Back browser dari
        // Detail yang dibuka dari Finder — entri di bawahnya '/'):
        // judul produk tidak boleh tertinggal. Mencakup /auth/* juga
        // (auth tidak mengatur judul sendiri). /legal/* dikecualikan:
        // LegalPage mengatur judulnya sendiri.
        document.title = translations[locale].app.documentTitle;
      }
      // /legal/*: judul milik LegalPage — jangan sentuh.
      return;
    }
    if (view === 'catalog') {
      if (window.location.pathname.startsWith('/catalog')) return;
      if (window.location.pathname.startsWith('/katalog')) {
        window.history.replaceState(null, '', '/catalog');
        return;
      }
      window.history.pushState(null, '', '/catalog');
      return;
    }
    // English deep links for the main features (27 Nov 2026): entering
    // a feature view pushes its English route (guarded against a
    // duplicate push on deep-link load, same as /catalog); leaving a
    // feature view replaces the URL back to '/' when the address bar
    // still shows a feature route — matching BOTH the bare route
    // (/library) and the trailing-slash form (/library/), plus any
    // sub-path — the PR #65 trap (the leave-Detail branch originally
    // matched only /catalog/ and missed bare /catalog, leaving a stale
    // URL after Back). Title is restored to the default on the way out.
    const featureRoute = FEATURE_ROUTE_BY_VIEW[view];
    if (featureRoute) {
      if (window.location.pathname !== featureRoute && window.location.pathname !== `${featureRoute}/`) {
        window.history.pushState(null, '', featureRoute);
      }
      return;
    }
    // Fase N3 (Audit Step 3): kedua cabang "keluar dari rute" di bawah
    // ini dilewati pada render pertama (prev undefined). Saat boot dari
    // deep link (mis. /catalog?family=Floral), view awal masih 'home'
    // sementara efek initial-path belum sempat setView('catalog') —
    // tanpa guard ini, cabang-cabang ini menimpa URL (dan membuang
    // query Katalog) sebelum CatalogView sempat membacanya. Efek
    // initial-path yang memiliki URL pada render pertama; efek ini
    // baru menyentuh URL setelah ada perpindahan layar yang nyata.
    const featurePaths = Object.keys(FEATURE_VIEW_BY_ROUTE).map(r => `/${r}`);
    if (prev !== undefined && featurePaths.some(p => window.location.pathname === p || window.location.pathname.startsWith(`${p}/`))) {
      document.title = translations[locale].app.documentTitle;
      window.history.replaceState(null, '', '/');
      return;
    }
    if (prev !== undefined && (window.location.pathname.startsWith('/catalog') || window.location.pathname.startsWith('/katalog'))) {
      window.history.pushState(null, '', '/');
    }
  }, [view, locale, selectedPerfumeId]);
  // Tahap 1 (26 Nov 2026): tombol kembali dari Detail. Bila Detail dibuka
  // dari dalam aplikasi (entri /catalog/<slug> di-push oleh efek URL di
  // atas) dan layar sebelumnya adalah Katalog, history.back() membawa
  // pengguna ke entri /catalog yang sudah ada — tanpa entri duplikat dan
  // tanpa URL diam-diam berubah. Dalam kasus lain (deep link langsung,
  // atau Detail dibuka dari Beranda/Pustaka/Jurnal/Finder/Bandingkan)
  // fallback-nya setView('catalog'): tombol ini selalu mendarat di
  // Katalog, sesuai label "Kembali ke Katalog".
  const handleBackFromDetail = () => {
    if (detailPushedRef.current && detailReturnViewRef.current === 'catalog') {
      window.history.back();
      return;
    }
    setView('catalog');
  };

  // ── FASE N6 (G1, G2, G7, G8, G12, G13, G15, G16 + P1, P10, P12, P13) ──
  // Label visibilitas aktif untuk sub-teks di Profil + Settings.
  const visibilityLabel =
    profileVisibility === 'everyone' ? translations[locale].visibilityView.optionEveryone
    : profileVisibility === 'members' ? translations[locale].visibilityView.optionMembers
    : translations[locale].visibilityView.optionPrivate;
  // G2: simpan nama — mengembalikan pesan error atau null (sukses).
  const handleSaveProfileName = async (name: string): Promise<string | null> => {
    const res = await updateDisplayName(name, locale);
    return res.success ? null : (res.error ?? translations[locale].authErrors.generic);
  };
  // G12: Ganti Kata Sandi — API Firebase yang sudah ada. Tamu diarahkan
  // masuk dulu (tidak ada email yang bisa dikirimi tautan).
  const handleChangePassword = async () => {
    if (!user) {
      goAuth('signin');
      return;
    }
    const res = await resetPassword(user.email, locale);
    showToast(res.success ? translations[locale].settingsView.passwordSent : translations[locale].settingsView.passwordFailed);
  };
  // G12: Keluar dari Settings — keluar + kembali ke Beranda.
  const handleSignOutFromSettings = async () => {
    await logout();
    setView('home');
  };
  const prefersReducedMotion = usePrefersReducedMotion();
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  // Filter cross-navigation parameters (CAT-06)
  const [catalogFilterNote, setCatalogFilterNote] = useState<string | null>(null);
  const [catalogFilterBrand, setCatalogFilterBrand] = useState<string | null>(null);
  const [catalogFilterFamily, setCatalogFilterFamily] = useState<string | null>(null);

  // Custom Perfumes added privately by user (CAB-04)
  const [customPerfumes, setCustomPerfumes] = useState<SeedPerfume[]>(() => {
    try {
      const stored = localStorage.getItem('senstoria_custom_perfumes');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // ── P1 Admin v1 — katalog Firestore /perfumes ──────────────────────
  // Sumber kebenaran katalog adalah /perfumes (Q1 diputuskan founder
  // 28 Nov 2026 21:54 WIB). localStorage 'senstoria_admin_catalog' SUDAH
  // TIDAK DIPAKAI — tulis admin lama yang hanya lokal itu adalah bug
  // kejujuran A1 (toast "berhasil" tanpa penyimpanan server).
  //
  // Rancangan transisi pra-migrasi (lihat src/lib/catalog.ts header):
  // keadaan awal = seed (label 'loading' → 'seed-pre-migration' bila
  // /perfumes kosong/belum lengkap, 'firestore' bila migrasi lengkap).
  // Setelah migrasi terverifikasi, matikan jalur seed lewat
  // SEED_FALLBACK_ENABLED=false di catalog.ts.
  const [catalogDocs, setCatalogDocs] = useState<PerfumeDoc[]>(() => seedCatalogDocs());
  const [catalogSource, setCatalogSource] = useState<CatalogSource>('loading');
  const [catalogMigration, setCatalogMigration] = useState<{ migrated: number; total: number }>({ migrated: 0, total: SEED_PERFUMES.length });

  React.useEffect(() => {
    if (!db) {
      // Backend belum terkonfigurasi: katalog tetap tampil dari seed,
      // dilabeli seed-pre-migration (bukan Firestore).
      setCatalogSource('seed-pre-migration');
      return;
    }
    let cancelled = false;
    setCatalogSource('loading');
    const seedDocs = seedCatalogDocs();
    // Non-admin hanya boleh melihat published (rules); admin memuat semua.
    const baseSeed = user?.isAdmin ? seedDocs : seedDocs.filter(d => d.data_status === 'published');
    const load = user?.isAdmin ? loadAllPerfumesForAdmin(db) : loadPublishedPerfumes(db);
    load.then(firestoreDocs => {
      if (cancelled) return;
      const migrated = baseSeed.filter(s => firestoreDocs.some(f => f.id === s.id)).length;
      setCatalogMigration({ migrated, total: baseSeed.length });
      if (!SEED_FALLBACK_ENABLED) {
        setCatalogDocs(firestoreDocs);
        setCatalogSource('firestore');
        return;
      }
      if (firestoreDocs.length === 0) {
        setCatalogDocs(baseSeed);
        setCatalogSource('seed-pre-migration');
        return;
      }
      if (isMigrationComplete(baseSeed, firestoreDocs)) {
        setCatalogDocs(firestoreDocs);
        setCatalogSource('firestore');
        return;
      }
      // Migrasi belum lengkap: gabung (Firestore menang per id), label jujur.
      setCatalogDocs(mergeCatalogDocs(baseSeed, firestoreDocs));
      setCatalogSource('seed-pre-migration');
    }).catch(err => {
      if (cancelled) return;
      console.warn('Katalog Firestore gagal dimuat, memakai seed sebagai cadangan:', err);
      setCatalogSource('error');
    });
    return () => { cancelled = true; };
  }, [user?.isAdmin]);

  // Baris non-deleted untuk admin; soft-delete disembunyikan dari tabel
  // (pulihkan lewat Firestore Console) tapi dihitung.
  const adminCatalogDocs = React.useMemo(
    () => catalogDocs.filter(d => d.data_status !== 'deleted'),
    [catalogDocs],
  );
  const catalogDeletedCount = catalogDocs.length - adminCatalogDocs.length;

  // Katalog publik: HANYA published — dipakai CatalogView, Detail (terkait),
  // Finder, Compare, HomeShowcase, dan hitungan published.
  const publicPerfumes = React.useMemo(
    () => catalogDocs.filter(d => d.data_status === 'published').map(toSeedPerfume),
    [catalogDocs],
  );

  // Fragrance Library (Des 2026): ketersediaan tautan afiliasi per produk
  // terbit, dari dokumen katalog (satu-satunya tempat URL afiliasi hidup
  // di klien — toSeedPerfume membuangnya, jadi publicPerfumes tidak
  // membawanya). Dipakai HANYA halaman afiliasi untuk menggerbang tombol
  // beli: tanpa tautan asli = tanpa tombol.
  const affiliateLinks = React.useMemo(
    () => affiliateAvailabilityById(catalogDocs),
    [catalogDocs],
  );

  const allActivePerfumes = React.useMemo(() => {
    return [...adminCatalogDocs.map(toSeedPerfume), ...customPerfumes];
  }, [adminCatalogDocs, customPerfumes]);

  // Sprint 1: fresh visitors start EMPTY. Stored data identical to the old
  // built-in seed is legacy demo data, not the visitor's collection — unless
  // explicit demo mode is on, in which case the seed is shown labelled.
  const parseStoredCollection = <T,>(key: string, legacySeed: T[]): T[] => {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) return isDemoMode ? [...legacySeed] : [];
      const parsed = JSON.parse(saved) as T[];
      if (!isDemoMode && JSON.stringify(parsed) === JSON.stringify(legacySeed)) return [];
      return parsed;
    } catch {
      return isDemoMode ? [...legacySeed] : [];
    }
  };

  // Bottles collection state backed by single source of truth (XC-01)
  const [bottles, setBottles] = useState<BottleState[]>(() => {
    try {
      return parseStoredCollection('senstoria_user_bottles', INITIAL_USER_BOTTLES);
    } catch {
      return [];
    }
  });
  // Owned perfumes (work 1): a perfume counts as owned when the user has a
  // non-deleted bottle record for it, any status (sealed, in_use, finished).
  // The per-perfume Try it First buttons that were hidden for owned
  // perfumes were removed 5 Dec 2026 with the waitlist feature; the
  // Discover hub card is not per-perfume and stays. ownedPerfumeIds
  // is still used by Finder to exclude owned perfumes.
  const ownedPerfumeIds = bottles.filter(b => !b.deleted_at).map(b => b.perfume_id);
  // Sprint 2 (W-1 fix): wishlist/compare start EMPTY for every visitor.
  // Seed ids load only in explicit demo mode; signed-in users load their
  // per-account lists from Firestore in the sync effect below.
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    if (isDemoMode) return [...DEMO_WISHLIST_IDS];
    try {
      const saved = localStorage.getItem('senstoria_wishlist_ids');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  // Founder decision 2 Nov 2026: the comparison tray is empty and hidden
  // by default and only appears when the visitor presses to add a perfume
  // (compare-mode card tap, Detail/Finder compare button, max 3, CMP-01).
  // Investigation behind this change: no code path auto-adds a perfume —
  // every addition goes through handleToggleCompare from a user press, and
  // CompareTray already returns null at 0 items, so a fresh guest already
  // started empty. The filled tray in the founder's screenshot (1/3, The
  // Perfection) could only come from a selection saved earlier in that
  // browser and reloaded here on every visit. To make "empty by default"
  // true on every fresh visit, guest compare is now session-scoped: it is
  // NOT restored from localStorage and NOT written back there, so a reload
  // starts empty again and the tray only reappears after a new press.
  // Deliberate exceptions, unchanged: demo mode still seeds
  // DEMO_COMPARE_IDS (demo content is explicitly sample data), and a
  // signed-in user's own Firestore compare list still loads via the sync
  // effect below (that is the user's own saved data, not a default). The
  // wishlist mirror is untouched. Clearing via the tray's Clear button
  // sets [] and CompareTray returns null, so the tray hides again.
  const [compareIds, setCompareIds] = useState<string[]>(() => {
    if (isDemoMode) return [...DEMO_COMPARE_IDS];
    return [];
  });

  // Local cache mirror for wishlist (logged-out users). The Firestore
  // lists are authoritative for signed-in users. Compare has no mirror:
  // guest compare is session-scoped by the founder decision above, so a
  // stale localStorage value can never refill the tray on a fresh visit.
  // (A stale 'senstoria_compare_ids' value left by an older build is now
  // simply never read; it is not deleted, so no stored data is destroyed
  // by this change.)
  React.useEffect(() => {
    localStorage.setItem('senstoria_wishlist_ids', JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  // Fase N9 (P4): Keranjang decant — pernyataan niat, tanpa harga.
  // State dimiliki App (localStorage tamu, kunci senstoria_decant_cart_v1)
  // supaya Try It First (tombol + badge) dan layar Keranjang membaca
  // sumber yang sama. Tidak disinkronkan ke Firestore (bukan data akun).
  const [decantCart, setDecantCart] = useState<DecantCart>(() =>
    loadDecantCart(undefined, PUBLISHED_PERFUMES.map(p => p.id)),
  );
  React.useEffect(() => {
    saveDecantCart(decantCart);
  }, [decantCart]);

  const handleAddToDecantCart = (perfumeId: string, sizeMl: DecantCartSizeMl, quantity: number) => {
    setDecantCart(prev => addToDecantCart(prev, perfumeId, sizeMl, quantity));
  };
  const handleSetDecantCartQuantity = (perfumeId: string, sizeMl: DecantCartSizeMl, quantity: number) => {
    setDecantCart(prev => setDecantCartQuantity(prev, perfumeId, sizeMl, quantity));
  };
  const handleRemoveFromDecantCart = (perfumeId: string, sizeMl: DecantCartSizeMl) => {
    setDecantCart(prev => removeFromDecantCart(prev, perfumeId, sizeMl));
  };

  // ══════════ FASE N12 (gerbang S3): BAG + CHECKOUT + PESANAN ══════════
  // Konfigurasi gerbang dibaca dari env (bukan hardcode, bukan chat):
  // - Midtrans: VITE_MIDTRANS_CLIENT_KEY + VITE_MIDTRANS_TOKEN_ENDPOINT
  //   (endpoint server pembuat token Snap; server key tidak pernah masuk
  //   ke client). Tanpa keduanya, pembayaran NONAKTIF.
  // - Ongkir live: VITE_SHIPPING_RATES_ENDPOINT (server memanggil
  //   RajaOngkir; API key tidak pernah masuk ke client). Tanpa endpoint,
  //   ongkir tidak diketahui dan tidak ditebak.
  const salesEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const midtransClientKey = salesEnv.VITE_MIDTRANS_CLIENT_KEY;
  const midtransTokenEndpoint = salesEnv.VITE_MIDTRANS_TOKEN_ENDPOINT;
  const midtransIsProduction = salesEnv.VITE_MIDTRANS_ENV === 'production';
  const shippingRatesEndpoint = salesEnv.VITE_SHIPPING_RATES_ENDPOINT;
  const midtransConfigured = isMidtransConfigured(midtransClientKey, midtransTokenEndpoint);
  const shippingConfigured = isShippingRatesConfigured(shippingRatesEndpoint);

  // Bag: localStorage tamu (kunci senstoria_bag_v1), terpisah dari
  // keranjang decant /keranjang. Checkout butuh akun; Bag tetap hidup
  // untuk tamu.
  const [salesBag, setSalesBag] = useState<SalesBag>(() =>
    loadSalesBag(undefined, PUBLISHED_PERFUMES.map(p => p.id)),
  );
  const [salesPromo, setSalesPromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState(false);
  const [deliveryCourier, setDeliveryCourier] = useState<SalesCourier>('jne');
  const [deliveryMethod, setDeliveryMethod] = useState<SalesDeliveryMethod>('standard');
  const [postalCode, setPostalCode] = useState('');
  const [shippingQuote, setShippingQuote] = useState<ShippingQuote | null>(null);
  const [userOrders, setUserOrders] = useState<SalesOrder[]>([]);
  const [userOrdersLoaded, setUserOrdersLoaded] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<SalesOrder | null>(null);

  // ══════════ FASE N13 (P11): BERBAGI CERITA OPT-IN ══════════
  // Token dari deep link /s/<token> (halaman publik, tanpa akun).
  // sharedByStoryId memetakan id cerita → dokumen shared_stories
  // AKTIF milik pengguna (revoked disaring saat dimuat) — dipakai
  // Jurnal untuk badge "Dibagikan" + salin tautan + berhenti bagikan.
  const [sharedStoryToken, setSharedStoryToken] = useState<string | null>(null);
  const [sharedByStoryId, setSharedByStoryId] = useState<Record<string, SharedStoryDoc>>({});

  React.useEffect(() => {
    try {
      localStorage.setItem('senstoria_bag_v1', JSON.stringify(salesBag));
    } catch {
      // Storage penuh/diblokir — Bag tetap hidup di memori sesi.
    }
  }, [salesBag]);

  // Tarif ongkir live: di-fetch ulang saat alamat/kurir/layanan berubah.
  // Tanpa endpoint, quote tetap null (ongkir tidak ditebak).
  React.useEffect(() => {
    if (!shippingConfigured || !shippingRatesEndpoint || postalCode.trim().length !== 5) {
      setShippingQuote(null);
      return;
    }
    let cancelled = false;
    const units = salesBagUnitCount(salesBag);
    // Berat paket: perkiraan 500 g per botol (botol + kemasan); endpoint
    // server boleh menimpa dengan berat sebenarnya.
    fetchShippingQuote(shippingRatesEndpoint, {
      postalCode: postalCode.trim(),
      courier: deliveryCourier,
      method: deliveryMethod,
      weightGrams: Math.max(500, units * 500),
    }).then(q => {
      if (!cancelled) setShippingQuote(q);
    });
    return () => {
      cancelled = true;
    };
  }, [postalCode, deliveryCourier, deliveryMethod, shippingConfigured, shippingRatesEndpoint, salesBag]);

  const refreshUserOrders = useCallback(async () => {
    if (!user || !backendConfigured) {
      setUserOrders([]);
      setUserOrdersLoaded(true);
      return;
    }
    try {
      const orders = await fetchUserSalesOrders(user.uid);
      setUserOrders(orders);
    } catch {
      // Gagal fetch tidak pernah menyamar sebagai "tidak ada pesanan":
      // daftar lama dipertahankan, loaded tetap ditandai agar layar
      // tidak macet di spinner.
    } finally {
      setUserOrdersLoaded(true);
    }
  }, [user, backendConfigured]);

  React.useEffect(() => {
    refreshUserOrders();
  }, [refreshUserOrders]);

  const handleAddToBag = (perfumeId: string) => {
    setSalesBag(prev => addToSalesBag(prev, perfumeId, 1));
    showToast(translations[locale].productDetail.addedToBag);
    hapticTick();
  };
  const handleSetBagQuantity = (perfumeId: string, quantity: number) => {
    setSalesBag(prev => setSalesBagQuantity(prev, perfumeId, quantity));
  };
  const handleRemoveFromBag = (perfumeId: string) => {
    setSalesBag(prev => removeFromSalesBag(prev, perfumeId));
  };

  const handleApplyPromo = async (code: string) => {
    const found = await validatePromoCode(code);
    if (found && found.active) {
      setSalesPromo(found);
      setPromoError(false);
    } else {
      setSalesPromo(null);
      setPromoError(true);
    }
  };
  const handleRemovePromo = () => {
    setSalesPromo(null);
    setPromoError(false);
  };

  const handleSaveDelivery = (pc: string, courier: SalesCourier, method: SalesDeliveryMethod) => {
    setPostalCode(pc);
    setDeliveryCourier(courier);
    setDeliveryMethod(method);
  };

  /** Jalankan pembayaran Midtrans Snap untuk satu pesanan. */
  const runMidtransPayment = async (
    orderId: string,
    grossAmountIdr: number,
    buyerEmail: string,
  ): Promise<{ outcome: 'success' | 'pending' | 'error' | 'closed'; transactionId: string | null }> => {
    if (!midtransConfigured || !midtransTokenEndpoint || !midtransClientKey) {
      return { outcome: 'error', transactionId: null };
    }
    const token = await requestMidtransToken(midtransTokenEndpoint, { orderId, grossAmountIdr, buyerEmail });
    if (!token) return { outcome: 'error', transactionId: null };
    const snapOk = await loadMidtransSnap(midtransClientKey, midtransIsProduction);
    if (!snapOk || typeof window === 'undefined' || !window.snap) {
      return { outcome: 'error', transactionId: null };
    }
    return new Promise(resolve => {
      window.snap!.pay(token, {
        onSuccess: (result: unknown) => {
          const tx = result && typeof result === 'object' ? (result as Record<string, unknown>).transaction_id : null;
          resolve({ outcome: 'success', transactionId: typeof tx === 'string' ? tx : null });
        },
        onPending: () => resolve({ outcome: 'pending', transactionId: null }),
        onError: () => resolve({ outcome: 'error', transactionId: null }),
        onClose: () => resolve({ outcome: 'closed', transactionId: null }),
      });
    });
  };

  /** Checkout: buat pesanan 'baru', lalu bayar via Midtrans Snap. */
  const handlePlaceOrder = async (input: PlaceOrderInput): Promise<{ ok: boolean; error?: string }> => {
    const t = translations[locale].checkoutView;
    if (!user || !backendConfigured) return { ok: false, error: t.orderFailed };
    const resolved = resolveSalesBagPerfumes(salesBag, PUBLISHED_PERFUMES);
    if (resolved.length === 0) return { ok: false, error: t.orderFailed };
    const totals = computeSalesTotals(
      resolved.map(({ item, perfume }) => ({ unitPriceIdr: perfume.reference_price_idr ?? 0, quantity: item.quantity })),
      shippingQuote?.costIdr ?? null,
      salesPromo,
    );
    if (totals.totalIdr === null) return { ok: false, error: t.orderFailed };
    const nowIso = new Date().toISOString();
    const orderId = newSalesOrderId();
    const estimate = DELIVERY_ESTIMATES[deliveryMethod];
    const doc = buildOrderDoc({
      orderNumber: buildOrderNumber(new Date(nowIso), orderId),
      userId: user.uid,
      buyerEmail: user.email,
      items: resolved.map(({ item, perfume }) => ({
        perfume_id: perfume.id,
        brand: perfume.brand,
        name: perfume.name,
        size_ml: perfume.reference_price_size_ml ?? 0,
        unit_price_idr: perfume.reference_price_idr ?? 0,
        quantity: item.quantity,
        line_total_idr: (perfume.reference_price_idr ?? 0) * item.quantity,
      })),
      totals,
      promoCode: salesPromo?.code ?? null,
      shipping: {
        recipient_name: input.shipping.recipientName,
        phone: input.shipping.phone,
        address: input.shipping.address,
        city: input.shipping.city,
        postal_code: input.shipping.postalCode,
        courier: deliveryCourier,
        method: deliveryMethod,
        estimated_days_min: estimate.minDays,
        estimated_days_max: estimate.maxDays,
      },
      billingSameAsShipping: input.billingSameAsShipping,
      billingAddress: input.billingAddress,
      nowIso,
    });
    if (!doc) return { ok: false, error: t.orderFailed };
    try {
      await createSalesOrder(orderId, doc);
    } catch {
      return { ok: false, error: t.orderFailed };
    }
    const payment = await runMidtransPayment(orderId, totals.totalIdr, user.email);
    if (payment.outcome === 'success') {
      const paidAt = new Date().toISOString();
      try {
        await updateSalesOrderStatus(orderId, 'baru', 'dibayar', {
          paid_at: paidAt,
          ...(payment.transactionId ? { midtrans_transaction_id: payment.transactionId } : {}),
        });
      } catch {
        // Status tetap 'baru' di server; admin memverifikasi via dashboard
        // Midtrans. Pesanan TIDAK ditampilkan sebagai sukses palsu.
        refreshUserOrders();
        return { ok: false, error: t.orderFailed };
      }
      const placed: SalesOrder = {
        ...doc,
        id: orderId,
        status: 'dibayar',
        paid_at: paidAt,
        midtrans_transaction_id: payment.transactionId,
      };
      setPlacedOrder(placed);
      setSalesBag([]);
      setSalesPromo(null);
      refreshUserOrders();
      return { ok: true };
    }
    // Pesanan 'baru' tetap tersimpan — pembeli bisa melanjutkan pembayaran
    // dari layar Pesanan. Tidak ada sukses palsu.
    refreshUserOrders();
    if (payment.outcome === 'pending') return { ok: false, error: t.paymentPending };
    if (payment.outcome === 'closed') return { ok: false, error: t.paymentClosed };
    return { ok: false, error: t.paymentFailed };
  };

  /** Lanjutkan pembayaran pesanan 'baru' dari layar Pesanan. */
  const handlePayOrder = async (order: SalesOrder) => {
    if (!user) return;
    const t = translations[locale].checkoutView;
    const payment = await runMidtransPayment(order.id, order.total_idr, order.buyer_email);
    if (payment.outcome === 'success') {
      const paidAt = new Date().toISOString();
      try {
        await updateSalesOrderStatus(order.id, 'baru', 'dibayar', {
          paid_at: paidAt,
          ...(payment.transactionId ? { midtrans_transaction_id: payment.transactionId } : {}),
        });
        const placed: SalesOrder = { ...order, status: 'dibayar', paid_at: paidAt, midtrans_transaction_id: payment.transactionId };
        setPlacedOrder(placed);
        setView('checkout');
        refreshUserOrders();
      } catch {
        showToast(t.orderFailed);
        refreshUserOrders();
      }
    } else if (payment.outcome === 'pending') {
      showToast(t.paymentPending);
    } else if (payment.outcome === 'closed') {
      showToast(t.paymentClosed);
    } else {
      showToast(t.paymentFailed);
    }
  };

  /** Pembeli membatalkan pesanannya sendiri (hanya Baru/Dibayar). */
  const handleCancelOrder = async (order: SalesOrder): Promise<boolean> => {
    try {
      await updateSalesOrderStatus(order.id, order.status, 'batal', { cancelled_at: new Date().toISOString() });
      setUserOrders(prev => prev.map(o => (o.id === order.id ? { ...o, status: 'batal', cancelled_at: new Date().toISOString() } : o)));
      return true;
    } catch {
      return false;
    }
  };

  // Phase 4: Scent Diary, Wear Logs, Scent Stories, and Community Reviews
  const [wearLogs, setWearLogs] = useState<WearLogState[]>(() => {
    try {
      return parseStoredCollection('senstoria_wear_logs', INITIAL_WEAR_LOGS);
    } catch {
      return [];
    }
  });

  const [scentStories, setScentStories] = useState<StoryState[]>(() => {
    try {
      return parseStoredCollection('senstoria_scent_stories', INITIAL_SCENT_STORIES);
    } catch {
      return [];
    }
  });

  const [reviews, setReviews] = useState<ReviewState[]>(() => {
    try {
      return parseStoredCollection('senstoria_reviews', INITIAL_REVIEWS);
    } catch {
      return [];
    }
  });

  const [isReviewModalOpen, setIsReviewModalOpen] = useState<boolean>(false);
  const [reviewPerfumeIdTarget, setReviewPerfumeIdTarget] = useState<string | undefined>(undefined);

  // Sync the signed-in user's Firestore data on authentication (Sprint 1).
  // Failures are surfaced, never silently swallowed. An empty remote
  // collection keeps local state empty (honest empty state) — seed data is
  // never injected here.
  const [syncError, setSyncError] = useState<string | null>(null);
  React.useEffect(() => {
    if (!user || !backendConfigured) return;
    setSyncError(null);
    const syncFailed = (err: unknown) => {
      setSyncError(translations[locale].app.gagalMemuatDatamuDariServerPeriksaKo);
      console.warn('Could not sync from Firestore:', err);
    };

    // Sprint 2: for signed-in users Firestore is authoritative. Remote
    // state replaces local state even when empty — an empty server
    // collection is an honest empty library, never a reason to keep stale
    // local data or to inject seed data.
    fetchUserBottlesFromFirestore(user.uid).then(remoteBottles => {
      setBottles(remoteBottles ?? []);
      localStorage.setItem('senstoria_user_bottles', JSON.stringify(remoteBottles ?? []));
    }).catch(syncFailed);

    fetchUserWearLogsFromFirestore(user.uid).then(remoteWears => {
      setWearLogs(remoteWears ?? []);
      localStorage.setItem('senstoria_wear_logs', JSON.stringify(remoteWears ?? []));
    }).catch(syncFailed);

    // Sprint 2 (W-1): per-account wishlist/compare from Firestore.
    fetchWishlistIds(user.uid).then(remoteWishlist => {
      setWishlistIds(remoteWishlist ?? []);
    }).catch(syncFailed);

    fetchCompareIds(user.uid).then(remoteCompare => {
      setCompareIds(remoteCompare ?? []);
    }).catch(syncFailed);

    fetchUserStoriesFromFirestore(user.uid).then(remoteStories => {
      if (remoteStories && remoteStories.length > 0) {
        setScentStories(prev => {
          const combined = [...remoteStories, ...prev.filter(s => !remoteStories.some(r => r.id === s.id))];
          localStorage.setItem('senstoria_scent_stories', JSON.stringify(combined));
          return combined;
        });
      }
    }).catch(syncFailed);

    // Fase N13 (P11): tautan berbagi AKTIF milik pengguna — dipakai
    // Jurnal untuk badge "Dibagikan". Yang dicabut disaring di sini
    // (tautan mati tidak pernah tampil sebagai dibagikan).
    fetchUserSharedStories(user.uid).then(remoteShared => {
      const active: Record<string, SharedStoryDoc> = {};
      for (const s of remoteShared ?? []) {
        if (!s.revoked) active[s.story_id] = s;
      }
      setSharedByStoryId(active);
    }).catch(syncFailed);

    fetchAllApprovedReviewsFromFirestore().then(remoteReviews => {
      if (remoteReviews && remoteReviews.length > 0) {
        setReviews(prev => {
          const combined = [...remoteReviews, ...prev.filter(r => !remoteReviews.some(rem => rem.id === r.id))];
          localStorage.setItem('senstoria_reviews', JSON.stringify(combined));
          return combined;
        });
      }
    }).catch(syncFailed);
  }, [user, backendConfigured, locale]);

  // Explicit demo mode (Sprint 1): labelled sample data, only on request,
  // only while logged out and the local collections are empty.
  const handleEnableDemoMode = () => {
    if (user) return;
    setBottles(INITIAL_USER_BOTTLES);
    setWearLogs(INITIAL_WEAR_LOGS);
    setScentStories(INITIAL_SCENT_STORIES);
    setReviews(INITIAL_REVIEWS);
    localStorage.setItem('senstoria_user_bottles', JSON.stringify(INITIAL_USER_BOTTLES));
    localStorage.setItem('senstoria_wear_logs', JSON.stringify(INITIAL_WEAR_LOGS));
    localStorage.setItem('senstoria_scent_stories', JSON.stringify(INITIAL_SCENT_STORIES));
    localStorage.setItem('senstoria_reviews', JSON.stringify(INITIAL_REVIEWS));
    enableDemoMode();
  };
  const handleDisableDemoMode = () => {
    disableDemoMode();
    setBottles([]);
    setWearLogs([]);
    setScentStories([]);
    setReviews([]);
    localStorage.removeItem('senstoria_user_bottles');
    localStorage.removeItem('senstoria_wear_logs');
    localStorage.removeItem('senstoria_scent_stories');
    localStorage.removeItem('senstoria_reviews');
  };
  React.useEffect(() => {
    if (user && isDemoMode) handleDisableDemoMode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Modals & UI states
  // Sprint 2: bottle pending deletion confirmation (null = dialog closed).
  const [pendingDeleteBottleId, setPendingDeleteBottleId] = useState<string | null>(null);
  // Tahap 2 (§4): `?state=destructive` di Beranda/Pustaka — buka
  // konfirmasi hapus botol pertama. Botol punya undo 8 detik lewat
  // toast, jadi konfirmasi ini lapisan kedua, bukan satu-satunya
  // pengaman. Efek ini juga berjalan saat data botol datang belakangan
  // (mis. pengguna mengaktifkan mode demo setelah halaman dimuat):
  // `bottles` ada di deps, dan ref menjaga dialog hanya dibuka sekali
  // per layar — tidak terbuka lagi setelah Batal/Hapus di layar yang sama.
  const destructiveOpenedRef = React.useRef(false);
  const destructiveViewRef = React.useRef<ScreenView | null>(null);
  React.useEffect(() => {
    if (statePreview !== 'destructive') {
      destructiveOpenedRef.current = false;
      destructiveViewRef.current = null;
      return;
    }
    if (view !== 'home' && view !== 'library') return;
    if (destructiveViewRef.current !== view) {
      destructiveOpenedRef.current = false;
      destructiveViewRef.current = view;
    }
    if (destructiveOpenedRef.current) return;
    const first = bottles.find(b => !b.deleted_at);
    if (!first) return;
    destructiveOpenedRef.current = true;
    setPendingDeleteBottleId(first.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statePreview, view, bottles]);
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authTermsAccepted, setAuthTermsAccepted] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  // Checklist item 2: true hanya bila login terakhir gagal karena akun
  // belum terverifikasi — saat itulah tombol kirim-ulang tampil.
  const [authNeedsVerification, setAuthNeedsVerification] = useState(false);
  

  // Buy / Repurchase sheet state
  const [buyPerfume, setBuyPerfume] = useState<SeedPerfume | null>(null);

  // Detailed Log Wear Sheet state
  const [isLogWearDetailOpen, setIsLogWearDetailOpen] = useState<boolean>(false);
  // Beranda card-first (26 Nov 2026): tile "Tambah Botol" meminta
  // Pustaka membuka modal tambah botol langsung. Counter naik tiap
  // tile ditekan; LibraryView membuka modal saat nilainya berubah
  // (navigasi biasa tidak memicu ulang).
  const [libraryAddRequest, setLibraryAddRequest] = useState<number>(0);
  const [wearDetailInitialBottleId, setWearDetailInitialBottleId] = useState<string | undefined>(undefined);
  // Momen streak setelah Catat Semprot (Opsi C, Tahap 3): hanya saat log
  // yang berhasil adalah log terhitung pertama hari ini (keputusan
  // pemicu murni di streakInvite.ts). Momen menggantikan toast
  // konfirmasi untuk log itu — Urungkan/Tambah rincian ikut di dalamnya
  // supaya kesempatan undo tidak hilang. Bila sheet rincian masih
  // terbuka (keadaan sukses internalnya), momen diantrekan dan tampil
  // begitu sheet tertutup; log sudah berhasil sebelum momen tampil.
  const [streakMoment, setStreakMoment] = useState<{
    moment: StreakMoment;
    onUndo?: () => void;
    onAddDetail?: () => void;
  } | null>(null);
  const pendingStreakMomentRef = useRef<typeof streakMoment>(null);
  const isLogWearDetailOpenRef = useRef(false);
  useEffect(() => {
    isLogWearDetailOpenRef.current = isLogWearDetailOpen;
    if (!isLogWearDetailOpen && pendingStreakMomentRef.current) {
      setStreakMoment(pendingStreakMomentRef.current);
      pendingStreakMomentRef.current = null;
    }
  }, [isLogWearDetailOpen]);

  // Try It First (Phase 6) State & Feature Flag

  // Feature Flags (ADM-10)
  // Sprint 4: feature flags are frozen code configuration (no editor).
  // try_it_first_ordering is deleted with the checkout simulator;
  // ai_gemini_rephrase is disabled in Stage 1 (deterministic templates).
  // Fase N8: wiring rephrase LLM hidup di src/lib/curatorN8.ts
  // (AI_GEMINI_REPHRASE_ENABLED = false, kunci VITE_GEMINI_API_KEY
  // belum ada) — BUKAN di allFeatureFlags: tes admin menegaskan flag
  // ini tidak ada di sini, dan flag itu tetap mati sampai kunci tiba.
  const allFeatureFlags: Record<string, boolean> = {
    affiliate_buttons: true,
    community_reviews: true
  };

  // Global Toast notification state — Fase N11 (C3 dirombak): durasi
  // 2.200 ms (keputusan founder 28 Nov 2026), exit fade 170 ms,
  // role="status", tombol tutup, hover-pause, swipe-to-dismiss, dan
  // posisi naik di atas CompareTray saat tray terbuka (I-05). Timer
  // di ref (bukan state) supaya pause/resume tidak me-render ulang App.
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [undoAction, setUndoAction] = useState<(() => void) | null>(null);
  const [toastExtraAction, setToastExtraAction] = useState<(() => void) | null>(null);
  const [toastExtraLabel, setToastExtraLabel] = useState<string | null>(null);
  const [toastExiting, setToastExiting] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastExitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastRemainingRef = useRef(TOAST_DURATION_MS);
  const toastStartedAtRef = useRef(0);
  const toastCardRef = useRef<HTMLDivElement | null>(null);
  const toastDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    moved: boolean;
  } | null>(null);
  const toastDragMovedRef = useRef(false);
  // Fase N11: hapus review server yang tertunda (batal jika Urungkan).
  const pendingReviewDeleteRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  // Scent Finder State
  const [finderClimate, setFinderClimate] = useState<string>('tropical');

  // Legal Modal & UU PDP Center State (Phase 8 Hardening)
  const [isLegalModalOpen, setIsLegalModalOpen] = useState<boolean>(false);
  const [legalModalTab, setLegalModalTab] = useState<LegalTab>('data_rights');
  const handleOpenLegalModal = (tab: LegalTab = 'data_rights') => {
    setLegalModalTab(tab);
    setIsLegalModalOpen(true);
  };

  // Sprint 2: Admin affiliate clicks come ONLY from real
  // `affiliate_clicks` rows written by the /go Function. No baseline, no
  // /api fallback (the Express endpoint never ran on static hosting).
  // `clicksLoaded` distinguishes "no data yet" from "not fetched yet".
  const [adminClicks, setAdminClicks] = useState<{ totalCounted: number; clicks: AffiliateClickRow[] }>({
    totalCounted: 0,
    clicks: []
  });
  const [adminClicksLoaded, setAdminClicksLoaded] = useState(false);
  const [adminClicksError, setAdminClicksError] = useState(false);

  const fetchAdminClicks = async () => {
    if (!backendConfigured) {
      setAdminClicksLoaded(true);
      return;
    }
    try {
      const rows = await fetchAffiliateClicksForAdmin();
      setAdminClicks({
        totalCounted: rows.length,
        clicks: rows.map(r => ({
          click_id: r.click_id,
          perfume_id: r.perfume_id,
          platform: r.platform,
          src: r.src,
          timestamp: r.timestamp,
        })),
      });
      setAdminClicksError(false);
    } catch (err) {
      console.warn('Admin clicks load failed:', err);
      setAdminClicksError(true);
    } finally {
      setAdminClicksLoaded(true);
    }
  };

  React.useEffect(() => {
    if (view === 'admin' && user?.isAdmin) {
      void fetchAdminClicks();
    }
  }, [view, user]);

  const t = translations[locale];

  // Derived Values calculation via Shared Derived Values Module (XC-01)
  // Sprint 2: counts come from wear_logs (logs win) — pass them in.
  const sharedBottleStats = React.useMemo(() => computeSharedBottleStats(bottles, allActivePerfumes, wearLogs), [bottles, allActivePerfumes, wearLogs]);
  const summary = computeCollectionSummary(bottles, wearLogs, scentStories);
  const currentlyWearingBottles = bottles.filter(b => b.status === 'in_use' || b.status === 'sealed');

  const todayKey = React.useMemo(() => {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }, []);
  const activeWearLogs = React.useMemo(
    () => wearLogs.filter(w => !w.deleted_at),
    [wearLogs]
  );
  // Status biner yang jujur: ada wear log bertanggal hari ini atau tidak.
  // worn_at bisa 'YYYY-MM-DD' atau timestamp ISO — samakan hari lokal.
  const loggedToday = React.useMemo(() => {
    return activeWearLogs.some(w => {
      const raw = w.worn_at || '';
      if (raw.length === 10) return raw === todayKey;
      const parsed = new Date(raw);
      if (Number.isNaN(parsed.getTime())) return false;
      const mm = String(parsed.getMonth() + 1).padStart(2, '0');
      const dd = String(parsed.getDate()).padStart(2, '0');
      return `${parsed.getFullYear()}-${mm}-${dd}` === todayKey;
    });
  }, [activeWearLogs, todayKey]);

  const selectedPerfume = allActivePerfumes.find(p => p.id === selectedPerfumeId) || allActivePerfumes[0];
  const comparePerfumes = compareIds
    .map(id => allActivePerfumes.find(p => p.id === id))
    .filter((p): p is SeedPerfume => Boolean(p));

  const homeScentDna = sharedBottleStats.scentDna;
  const profilePerfumesCount = React.useMemo(() => countProfilePerfumes(bottles), [bottles]);
  const rankedTopNotes = React.useMemo(() => extractRankedTopNotes(bottles, allActivePerfumes, 8), [bottles, allActivePerfumes]);
  // Fase N10: dimensi DNA dari botol milik pengguna (hanya yang ada datanya).
  const dnaDominants = React.useMemo(() => computeDnaDimensionDominants(bottles, allActivePerfumes), [bottles, allActivePerfumes]);

  // Helper to show 8s toast with optional undo and extra action
  const clearToastTimers = () => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    if (toastExitTimerRef.current) {
      clearTimeout(toastExitTimerRef.current);
      toastExitTimerRef.current = null;
    }
  };
  const hideToastNow = () => {
    clearToastTimers();
    setToastMessage(null);
    setUndoAction(null);
    setToastExtraAction(null);
    setToastExtraLabel(null);
    setToastExiting(false);
    toastDragRef.current = null;
  };
  const dismissToast = () => {
    if (toastExitTimerRef.current) return; // sudah dalam proses keluar
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToastExiting(true);
    toastExitTimerRef.current = setTimeout(hideToastNow, TOAST_EXIT_MS);
  };
  const startToastTimer = (ms: number) => {
    toastRemainingRef.current = ms;
    toastStartedAtRef.current = Date.now();
    toastTimerRef.current = setTimeout(dismissToast, ms);
  };
  const pauseToast = () => {
    if (!toastTimerRef.current) return;
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = null;
    toastRemainingRef.current = Math.max(
      0,
      toastRemainingRef.current - (Date.now() - toastStartedAtRef.current),
    );
  };
  const resumeToast = () => {
    if (!toastMessage || toastExiting || toastTimerRef.current) return;
    if (toastRemainingRef.current <= 0) {
      dismissToast();
      return;
    }
    startToastTimer(toastRemainingRef.current);
  };
  const showToast = (message: string, onUndo?: () => void, onExtra?: () => void, extraLabel?: string) => {
    clearToastTimers();
    setToastExiting(false);
    setToastMessage(message);
    setUndoAction(onUndo ? () => onUndo : null);
    setToastExtraAction(onExtra ? () => onExtra : null);
    setToastExtraLabel(extraLabel || null);
    startToastTimer(TOAST_DURATION_MS);
  };
  // Tahap 3: putuskan momen streak untuk log yang BARU berhasil.
  // Mengembalikan true bila momen tampil (atau diantrekan) — pemanggil
  // lalu melewatkan toast konfirmasi biasa untuk log itu. Tamu/demo,
  // log backdated, log kedua hari yang sama, dan tulis deduped tidak
  // pernah memicu momen (streakMomentAfterLog, teruji unit).
  const queueStreakMoment = (
    previousLogs: WearLogState[],
    newLog: WearLogState,
    deduped: boolean,
    actions: { onUndo?: () => void; onAddDetail?: () => void },
  ): boolean => {
    const decision = streakMomentAfterLog({
      hasUser: Boolean(user),
      previousLogs,
      newLog,
      deduped,
    });
    if (!decision.show || !decision.kind) return false;
    const payload = {
      moment: { days: decision.days, kind: decision.kind, last7Days: decision.last7Days },
      ...actions,
    };
    if (isLogWearDetailOpenRef.current) {
      pendingStreakMomentRef.current = payload;
    } else {
      setStreakMoment(payload);
    }
    return true;
  };
  // Swipe-to-dismiss toast (pointer events, mutasi style langsung —
  // App terlalu besar untuk me-render ulang tiap pointermove).
  const handleToastPointerDown = (e: React.PointerEvent) => {
    if (!e.isPrimary) return;
    // Fase N11 (koreksi probe): jangan mulai drag dari tombol toast
    // (Urungkan/Rincian/Tutup). setPointerCapture di bawah akan
    // mengalihkan klik ke kartu, sehingga onClick tombol tidak pernah
    // jalan — tombol tutup toast jadi mati.
    const target = e.target as HTMLElement | null;
    if (target?.closest?.('button, a, input, select, textarea, [role="button"]')) return;
    toastDragMovedRef.current = false;
    toastDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      /* abaikan */
    }
  };
  const handleToastPointerMove = (e: React.PointerEvent) => {
    const d = toastDragRef.current;
    const card = toastCardRef.current;
    if (!d || !card || !e.isPrimary || e.pointerId !== d.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      d.moved = true;
      toastDragMovedRef.current = true;
    }
    if (!d.moved) return;
    const now = performance.now();
    if (now > d.lastTime) d.velocity = (e.clientX - d.lastX) / (now - d.lastTime);
    d.lastX = e.clientX;
    d.lastTime = now;
    card.style.transition = 'none';
    card.style.transform = `translate(${dx}px, ${dy > 0 ? dy : dy * 0.3}px)`;
    card.style.opacity = String(Math.max(0.35, 1 - Math.abs(dx) / 220 - Math.max(0, dy) / 220));
  };
  const handleToastPointerUp = (e: React.PointerEvent) => {
    const d = toastDragRef.current;
    const card = toastCardRef.current;
    toastDragRef.current = null;
    if (!d || !card || !e.isPrimary) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    const now = performance.now();
    const velocity = d.velocity || (now > d.startTime ? dx / (now - d.startTime) : 0);
    card.style.transition = '';
    card.style.transform = '';
    card.style.opacity = '';
    if (Math.abs(dx) > 60 || dy > 60 || Math.abs(velocity) > 0.45) {
      dismissToast();
    }
  };
  const handleToastClickCapture = (e: React.MouseEvent) => {
    // Makan klik yang mengakhiri drag — drag bukan tap pada tombol toast.
    if (toastDragMovedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      toastDragMovedRef.current = false;
    }
  };
  // Timer toast tidak boleh bocor saat App unmount.
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (toastExitTimerRef.current) clearTimeout(toastExitTimerRef.current);
      pendingReviewDeleteRef.current.forEach((t) => clearTimeout(t));
      pendingReviewDeleteRef.current.clear();
    };
  }, []);

  // 1-Tap wear logger with auto-decrement & wear log history (CAB-06, BR-02, Phase 4)
  // 1-Tap wear logger (Sprint 2, BR-01/BR-02): for signed-in users the
  // wear log AND the bottle volume update land in ONE Firestore
  // transaction (client_op_id makes retries/double-submits a no-op).
  // Displayed numbers change ONLY after the transaction confirms — an
  // offline or failed write shows an honest error + retry and never fakes
  // success. Logged-out users get the same computation locally.
  const pendingWearRef = React.useRef<Set<string>>(new Set());
  const handleLogWear = async (bottleId: string) => {
    const target = bottles.find(b => b.id === bottleId);
    if (!target || target.remaining_ml <= 0) return;
    if (pendingWearRef.current.has(bottleId)) return;
    pendingWearRef.current.add(bottleId);
    const prevMl = target.remaining_ml;
    const prevStatus = target.status;
    const decrement = target.ml_per_wear || 0.5;
    const clientOpId = newClientOpId();
    const previousLogs = wearLogs;
    try {
      let newWearLog: WearLogState;
      let newRemaining: number;
      let deduped = false;
      if (user) {
        const result = await logWearTransaction(user.uid, target, {
          bottleId,
          perfumeId: target.perfume_id,
          sprays: 3,
          mlUsed: decrement,
          compliments: 0,
          mood: 'Percaya Diri',
          occasion: 'Harian',
          weather: 'Tropis',
          clientOpId,
        });
        newWearLog = result.wearLog;
        deduped = result.deduped;
        newRemaining = result.updatedBottle.remaining_ml;
        const updatedBottle = result.updatedBottle;
        setBottles(prev => {
          const next = prev.map(b => (b.id === bottleId ? updatedBottle : b));
          localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
          return next;
        });
        setWearLogs(prev => {
          const next = prev.some(w => w.id === newWearLog.id) ? prev : [newWearLog, ...prev];
          localStorage.setItem('senstoria_wear_logs', JSON.stringify(next));
          return next;
        });
      } else {
        const { newRemainingMl, newStatus } = planWear(target, decrement);
        newRemaining = newRemainingMl;
        const nowIso = new Date().toISOString();
        newWearLog = {
          id: 'wear_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
          user_id: 'usr_senstoria',
          bottle_id: bottleId,
          perfume_id: target.perfume_id,
          worn_at: nowIso,
          created_at: nowIso,
          sprays: 3,
          ml_used: decrement,
          compliments: 0,
          mood: 'Percaya Diri',
          occasion: 'Harian',
          weather: 'Tropis',
          client_op_id: clientOpId,
          deleted_at: null,
        };
        const updatedBottle: BottleState = { ...target, remaining_ml: newRemainingMl, status: newStatus };
        setBottles(prev => {
          const next = prev.map(b => (b.id === bottleId ? updatedBottle : b));
          localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
          return next;
        });
        setWearLogs(prev => {
          const next = [newWearLog, ...prev];
          localStorage.setItem('senstoria_wear_logs', JSON.stringify(next));
          return next;
        });
      }

      const newPct = target.size_ml > 0 ? Math.round((newRemaining / target.size_ml) * 100) : 0;
      setLiveAnnouncement(fmt(translations[locale].app.n0Tersisa, newPct));
      hapticTick();
      const msg = t.toast.loggedWear;

      // Undo retracts the write: server transaction for signed-in users
      // (delete log + restore volume atomically), local revert otherwise.
      // The bottle fill and % bar animate down over 200ms before the
      // confirmation (toast, or the Stage 3 streak moment when this log
      // is the first counted log of today — the moment carries the same
      // Undo + Tambah rincian actions so nothing is lost).
      const undoWear = async () => {
        const prevPct = target.size_ml > 0 ? Math.round((prevMl / target.size_ml) * 100) : 0;
        setLiveAnnouncement(fmt(translations[locale].app.dibatalkan0Tersisa, prevPct));
        if (user) {
          try {
            const restored = await retractWearLogTransaction(user.uid, newWearLog.id, target, prevMl, prevStatus);
            setBottles(prev => {
              const reverted = prev.map(b => (b.id === bottleId ? restored : b));
              localStorage.setItem('senstoria_user_bottles', JSON.stringify(reverted));
              return reverted;
            });
            setWearLogs(prev => {
              const reverted = prev.filter(w => w.id !== newWearLog.id);
              localStorage.setItem('senstoria_wear_logs', JSON.stringify(reverted));
              return reverted;
            });
          } catch (err) {
            console.warn('Undo wear log failed:', err);
            showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
          }
          return;
        }
        setBottles(prev => {
          const reverted = prev.map(b => (b.id === bottleId ? { ...b, remaining_ml: prevMl, status: prevStatus } : b));
          localStorage.setItem('senstoria_user_bottles', JSON.stringify(reverted));
          return reverted;
        });
        setWearLogs(prev => {
          const reverted = prev.filter(w => w.id !== newWearLog.id);
          localStorage.setItem('senstoria_wear_logs', JSON.stringify(reverted));
          return reverted;
        });
      };
      const addDetail = () => {
        setWearDetailInitialBottleId(bottleId);
        setIsLogWearDetailOpen(true);
      };
      const triggerConfirmation = () => {
        if (queueStreakMoment(previousLogs, newWearLog, deduped, { onUndo: undoWear, onAddDetail: addDetail })) {
          return;
        }
        showToast(msg, undoWear, addDetail, translations[locale].app.tambahRincian);
      };

      if (prefersReducedMotion) {
        triggerConfirmation();
      } else {
        setTimeout(triggerConfirmation, 200);
      }
    } catch (err) {
      // Honest failure: nothing was applied above, so displayed numbers
      // are untouched. Offer a retry (the failed transaction never landed,
      // so a fresh attempt with a new op id is safe).
      console.warn('Log Wear failed:', err);
      showToast(
        translations[locale].app.gagalMenyimpanPerubahanCobaLagi,
        undefined,
        () => { void handleLogWear(bottleId); },
        translations[locale].app.cobaLagi);
    } finally {
      pendingWearRef.current.delete(bottleId);
    }
  };

  const handleMarkFinished = (bottleId: string) => {
    const prev = bottles.find(b => b.id === bottleId);
    if (!prev) return;
    const updated: BottleState = { ...prev, remaining_ml: 0, status: 'finished' as const };
    setBottles(prevBottles => {
      const next = prevBottles.map(b => (b.id === bottleId ? updated : b));
      localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
      return next;
    });
    if (user) {
      // Sprint 2: a failed server write reverts the local change — the
      // screen must never show a finished bottle the server rejected.
      saveBottleToFirestore(user.uid, updated).catch(err => {
        console.warn('Firestore mark-finished error:', err);
        setBottles(prevBottles => {
          const next = prevBottles.map(b => (b.id === bottleId ? prev : b));
          localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
          return next;
        });
        showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
      });
    }
    setToastMessage(translations[locale].app.botolDitandaiSelesaiDanDipindahkanKe);
  };

  const handleLogWearDetail = async (data: {
    bottleId: string;
    spraysCount: number;
    mood: string;
    occasion: string;
    weather: string;
    compliments: number;
    note: string;
  }) => {
    const target = bottles.find(b => b.id === data.bottleId);
    if (!target || target.remaining_ml <= 0) return;
    if (pendingWearRef.current.has(data.bottleId)) return;
    pendingWearRef.current.add(data.bottleId);
    const prevMl = target.remaining_ml;
    const prevStatus = target.status;
    const decrement = mlForSprays(data.spraysCount);
    const clientOpId = newClientOpId();
    const previousLogs = wearLogs;
    try {
      let newWearLog: WearLogState;
      let newRemaining: number;
      let deduped = false;
      if (user) {
        const result = await logWearTransaction(user.uid, target, {
          bottleId: data.bottleId,
          perfumeId: target.perfume_id,
          sprays: data.spraysCount,
          mlUsed: decrement,
          compliments: data.compliments,
          mood: data.mood,
          occasion: data.occasion,
          weather: data.weather,
          note: data.note,
          clientOpId,
        });
        newWearLog = result.wearLog;
        deduped = result.deduped;
        newRemaining = result.updatedBottle.remaining_ml;
        const updatedBottle = result.updatedBottle;
        setBottles(prev => {
          const next = prev.map(b => (b.id === data.bottleId ? updatedBottle : b));
          localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
          return next;
        });
        setWearLogs(prev => {
          const next = prev.some(w => w.id === newWearLog.id) ? prev : [newWearLog, ...prev];
          localStorage.setItem('senstoria_wear_logs', JSON.stringify(next));
          return next;
        });
      } else {
        const { newRemainingMl, newStatus } = planWear(target, decrement);
        newRemaining = newRemainingMl;
        const nowIso = new Date().toISOString();
        newWearLog = {
          id: 'wear_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
          user_id: 'usr_senstoria',
          bottle_id: data.bottleId,
          perfume_id: target.perfume_id,
          worn_at: nowIso,
          created_at: nowIso,
          sprays: data.spraysCount,
          ml_used: decrement,
          compliments: data.compliments,
          mood: data.mood,
          occasion: data.occasion,
          weather: data.weather,
          note: data.note,
          client_op_id: clientOpId,
          deleted_at: null,
        };
        const updatedBottle: BottleState = { ...target, remaining_ml: newRemainingMl, status: newStatus };
        setBottles(prev => {
          const next = prev.map(b => (b.id === data.bottleId ? updatedBottle : b));
          localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
          return next;
        });
        setWearLogs(prev => {
          const next = [newWearLog, ...prev];
          localStorage.setItem('senstoria_wear_logs', JSON.stringify(next));
          return next;
        });
      }
      const msg = t.toast.loggedWear;
      const undoWear = async () => {
        if (user) {
          try {
            const restored = await retractWearLogTransaction(user.uid, newWearLog.id, target, prevMl, prevStatus);
            setBottles(prev => {
              const reverted = prev.map(b => (b.id === data.bottleId ? restored : b));
              localStorage.setItem('senstoria_user_bottles', JSON.stringify(reverted));
              return reverted;
            });
            setWearLogs(prev => {
              const reverted = prev.filter(w => w.id !== newWearLog.id);
              localStorage.setItem('senstoria_wear_logs', JSON.stringify(reverted));
              return reverted;
            });
          } catch (err) {
            console.warn('Undo wear log failed:', err);
            showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
          }
          return;
        }
        setBottles(prev => {
          const reverted = prev.map(b => (b.id === data.bottleId ? { ...b, remaining_ml: prevMl, status: prevStatus } : b));
          localStorage.setItem('senstoria_user_bottles', JSON.stringify(reverted));
          return reverted;
        });
        setWearLogs(prev => {
          const reverted = prev.filter(w => w.id !== newWearLog.id);
          localStorage.setItem('senstoria_wear_logs', JSON.stringify(reverted));
          return reverted;
        });
      };
      // Tahap 3: momen streak menggantikan toast bila log ini log
      // terhitung pertama hari ini; diantrekan sampai sheet rincian
      // (keadaan sukses internalnya) tertutup. Selain itu toast biasa.
      if (!queueStreakMoment(previousLogs, newWearLog, deduped, { onUndo: undoWear })) {
        showToast(msg, undoWear);
      }
    } catch (err) {
      console.warn('Log Wear detail failed:', err);
      showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
    } finally {
      pendingWearRef.current.delete(data.bottleId);
    }
  };

  // Delete wear log with undo
  // Delete wear log with undo (Sprint 2): soft-delete — the log is
  // excluded from every count via deleted_at, and undo clears the flag.
  // Signed-in users persist the flag; a failed delete leaves counts
  // untouched and shows an honest error instead of faking the deletion.
  const handleDeleteWearLog = async (logId: string) => {
    const target = wearLogs.find(w => w.id === logId);
    if (!target) return;
    if (user) {
      try {
        await softDeleteWearLogDoc(user.uid, logId);
      } catch (err) {
        console.warn('Delete wear log failed:', err);
        showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
        return;
      }
    }
    setWearLogs(prev => {
      const updated = prev.filter(w => w.id !== logId);
      localStorage.setItem('senstoria_wear_logs', JSON.stringify(updated));
      return updated;
    });
    showToast(translations[locale].app.catatanSemprotDihapus, async () => {
      if (user) {
        try {
          await restoreWearLogDoc(user.uid, logId);
        } catch (err) {
          console.warn('Restore wear log failed:', err);
          showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
          return;
        }
      }
      setWearLogs(prev => {
        const reverted = [target, ...prev];
        localStorage.setItem('senstoria_wear_logs', JSON.stringify(reverted));
        return reverted;
      });
    });
  };

  // Scent Story Publisher Handler (Phase 4)
  const handleSaveStory = (story: StoryState) => {
    setScentStories(prev => {
      const updated = [story, ...prev.filter(s => s.id !== story.id)];
      localStorage.setItem('senstoria_scent_stories', JSON.stringify(updated));
      return updated;
    });

    if (user) {
      saveStoryToFirestore(user.uid, story).catch(err => {
        console.warn('Firestore save story error:', err);
      });
    }

    showToast(
      story.status === 'published'
        ? (translations[locale].app.ceritaAromaBerhasilDipublikasikanKeLi)
        : (translations[locale].app.draftCeritaTersimpan)
    );
  };

  const handleDeleteStory = (storyId: string) => {
    setScentStories(prev => {
      const updated = prev.filter(s => s.id !== storyId);
      localStorage.setItem('senstoria_scent_stories', JSON.stringify(updated));
      return updated;
    });
    showToast(translations[locale].app.ceritaBerhasilDihapus);
  };

  // ══════════ FASE N13 (P11): BERBAGI CERITA OPT-IN ══════════
  // Kembali dari halaman publik: URL dibersihkan ke '/' secara
  // eksplisit (efek URL Sprint 7 tidak mengenal /s/ — tanpa ini,
  // address bar tetap /s/<token> setelah pindah ke Beranda).
  const handleSharedStoryBackHome = React.useCallback(() => {
    try { window.history.pushState(null, '', '/'); } catch { /* non-DOM: abaikan */ }
    setView('home');
  }, [setView]);

  /**
   * Bagikan satu Scent Story milik sendiri: tulis dokumen
   * shared_stories (display_name diputuskan SEKALI dari G15 di sini),
   * lalu buka share sheet HP (Web Share API). Bila share sheet tidak
   * tersedia/dibatalkan/kehilangan gestur, fallback-nya salin tautan +
   * toast — JANGAN PERNAH laporkan sukses bila tautan tidak terkirim.
   * Mengembalikan false bila dokumen gagal dibuat (sheet tetap terbuka).
   */
  const handleShareStory = async (story: StoryState): Promise<boolean> => {
    if (!user || !backendConfigured) {
      showToast(translations[locale].shareStory.shareFailed);
      return false;
    }
    const perfume = allActivePerfumes.find(p => p.id === story.perfume_id);
    const docData = buildSharedStoryDoc({
      story,
      userId: user.uid,
      visibility: profileVisibility,
      nickname: user.nickname,
      username: user.username,
      perfumeBrand: perfume?.brand ?? '',
      perfumeName: perfume?.name ?? '',
    });
    try {
      await createSharedStory(docData);
    } catch {
      showToast(translations[locale].shareStory.shareFailed);
      return false;
    }
    setSharedByStoryId(prev => ({ ...prev, [story.id]: docData }));
    const url = sharedStoryUrl(window.location.origin, docData.token);
    const shareText = story.title
      ? `${story.title} — ${docData.perfume_brand} ${docData.perfume_name} | Senstoria`
      : `${docData.perfume_brand} ${docData.perfume_name} | Senstoria`;
    let shared = false;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareText, text: story.body, url });
        shared = true;
      } catch {
        shared = false; // Dibatalkan / gestur hilang → fallback salin.
      }
    }
    if (!shared) {
      try {
        await navigator.clipboard.writeText(url);
        showToast(translations[locale].shareStory.linkCopied);
      } catch {
        showToast(translations[locale].shareStory.linkCopyFailed);
      }
    } else {
      showToast(translations[locale].shareStory.shared);
    }
    return true;
  };

  /** Berhenti bagikan: tautan langsung mati (revoked satu arah). */
  const handleRevokeShare = (token: string) => {
    const target = Object.values(sharedByStoryId).find(s => s.token === token);
    revokeSharedStory(token).then(() => {
      setSharedByStoryId(prev => {
        const next = { ...prev };
        if (target) delete next[target.story_id];
        return next;
      });
      showToast(translations[locale].shareStory.stopShared);
    }).catch(() => {
      showToast(translations[locale].shareStory.stopFailed);
    });
  };

  /** Salin tautan berbagi yang masih aktif (B-07: gagal salin = toast gagal). */
  const handleCopyShareLink = (token: string) => {
    const url = sharedStoryUrl(window.location.origin, token);
    navigator.clipboard.writeText(url).then(() => {
      showToast(translations[locale].shareStory.linkCopied);
    }).catch(() => {
      showToast(translations[locale].shareStory.linkCopyFailed);
    });
  };

  // Multi-criteria Review Submit Handler (Phase 4)
  const handleSubmitReview = (reviewData: ReviewState | Omit<ReviewState, 'id' | 'created_at' | 'helpful_count'>) => {
    const review: ReviewState = {
      ...reviewData,
      id: 'id' in reviewData ? reviewData.id : `rev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      created_at: 'created_at' in reviewData ? reviewData.created_at : new Date().toISOString(),
      helpful_count: 'helpful_count' in reviewData ? reviewData.helpful_count : 0
    };

    setReviews(prev => {
      const updated = [review, ...prev.filter(r => r.id !== review.id)];
      localStorage.setItem('senstoria_reviews', JSON.stringify(updated));
      return updated;
    });

    if (user) {
      saveReviewToFirestore(user.uid, review).catch(err => {
        console.warn('Firestore save review error:', err);
      });
    }

    hapticTick();
    showToast(translations[locale].app.ulasanDiterimaMenungguModerasi);
  };

  const handleOpenReviewModal = (perfumeId?: string) => {
    setReviewPerfumeIdTarget(perfumeId || selectedPerfumeId);
    setIsReviewModalOpen(true);
  };

  // Compare Toggle with Max 3 Rule (CMP-01) — Sprint 2: persisted per
  // account in Firestore; a failed persist reverts the local toggle so
  // the screen never claims a save the server rejected.
  const handleToggleCompare = (id: string) => {
    if (compareIds.includes(id)) {
      setCompareIds(prev => prev.filter(item => item !== id));
      showToast(translations[locale].app.parfumDihapusDariKomparasi);
      if (user) {
        removeCompareItem(user.uid, id).catch(err => {
          console.warn('Compare sync failed:', err);
          setCompareIds(compareIds);
          showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
        });
      }
    } else {
      if (compareIds.length >= 3) {
        showToast(
          translations[locale].app.maksimal3ParfumDapatDibandingkanSecar);
        return;
      }
      setCompareIds(prev => [...prev, id]);
      const target = SEED_PERFUMES.find(p => p.id === id);
      showToast(
        fmt(translations[locale].app.addedToCompare, target?.name || translations[locale].app.unnamedPerfume, compareIds.length + 1)
      );
      if (user) {
        addCompareItem(user.uid, id).catch(err => {
          console.warn('Compare sync failed:', err);
          setCompareIds(compareIds);
          showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
        });
      }
    }
  };

  const handleToggleWishlist = (id: string) => {
    const exists = wishlistIds.includes(id);
    const next = exists ? wishlistIds.filter(x => x !== id) : [...wishlistIds, id];
    setWishlistIds(next);
    showToast(
      exists
        ? (translations[locale].app.dihapusDariWishlist)
        : (translations[locale].app.ditambahkanKeWishlist)
    );
    if (user) {
      (exists ? removeWishlistItem : addWishlistItem)(user.uid, id).catch(err => {
        console.warn('Wishlist sync failed:', err);
        setWishlistIds(wishlistIds);
        showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
      });
    }
  };



  // ── P1 Admin v1 — audit katalog (track A: src/lib/adminAudit.ts) ──
  // logAdminAction TIDAK PERNAH throw dan mengembalikan boolean: false
  // bila tulis audit gagal (db belum terkonfigurasi, actorUid kosong,
  // atau tulis Firestore gagal). Mengikuti keputusan Track A
  // (adminAudit.ts header): audit gagal ≠ aksi dibatalkan — aksi katalog
  // yang SUDAH dikonfirmasi server tetap berlaku, tapi pemanggil
  // menampilkan toast PERINGATAN (bukan sukses). Ringkasan hanya status
  // pendek, tanpa PII.
  // Nama aksi 'catalog.*' masih string lepas: ADMIN_ACTIONS di
  // adminAudit.ts belum punya entri katalog (file itu milik Track A) —
  // pindahkan ke sana saat Track A menambahkannya.
  const logCatalogAudit = async (
    firestore: NonNullable<typeof db>,
    action: string,
    targetId: string,
    beforeSummary: string,
    afterSummary: string,
  ): Promise<boolean> => {
    return logAdminAction(firestore, user?.uid ?? '', action, 'perfume', targetId, beforeSummary, afterSummary, 'success');
  };

  /** Toast sukses, atau peringatan bila catatan audit gagal disimpan. */
  const showCatalogResultToast = (auditOk: boolean, successMessage: string) => {
    showToast(auditOk
      ? successMessage
      : 'Tersimpan di server, tapi catatan audit gagal disimpan — laporkan ke founder.');
  };

  const requireCatalogDb = (): NonNullable<typeof db> => {
    if (!db) throw new Error('Firebase belum terkonfigurasi — parfum tidak disimpan ke server. Periksa koneksi lalu coba lagi.');
    return db;
  };

  // Admin Catalog CRUD Handlers (ADM-04, P1) — Firestore /perfumes.
  // Semua handler async dan HANYA menampilkan toast sukses SETELAH server
  // mengonfirmasi; bila gagal, state TIDAK berubah dan error dilempar ke
  // AdminDashboardView (pesan + bisa coba lagi).
  const handleAddCatalogPerfume = async (perfume: PerfumeDoc): Promise<void> => {
    const firestore = requireCatalogDb();
    const created = await createPerfume(firestore, perfume);
    setCatalogDocs(prev => [created, ...prev.filter(p => p.id !== created.id)]);
    const auditOk = await logCatalogAudit(firestore, 'catalog.create', created.id, 'status:—', 'status:draft');
    showCatalogResultToast(auditOk, fmt(translations[locale].app.parfum0BerhasilDitambahkanKeKatalog, perfume.name));
  };

  const handleUpdateCatalogPerfume = async (perfume: PerfumeDoc): Promise<void> => {
    const firestore = requireCatalogDb();
    const prevStatus = catalogDocs.find(p => p.id === perfume.id)?.data_status ?? 'unknown';
    const updated = await updatePerfume(firestore, perfume);
    setCatalogDocs(prev => prev.map(p => p.id === updated.id ? updated : p));
    const auditOk = await logCatalogAudit(firestore, 'catalog.update', updated.id, `status:${prevStatus}`, `status:${updated.data_status}`);
    showCatalogResultToast(auditOk, fmt(translations[locale].app.parfum0BerhasilDiperbarui, perfume.name));
  };

  const handlePublishCatalogPerfume = async (perfumeId: string): Promise<void> => {
    const firestore = requireCatalogDb();
    const target = catalogDocs.find(p => p.id === perfumeId);
    if (!target) throw new Error('Parfum tidak ditemukan di katalog.');
    // publishPerfume memvalidasi dulu (melempar PublishValidationError
    // berisi alasan PER FIELD bila belum lengkap) — tidak ada tulis terjadi.
    const published = await publishPerfume(firestore, target, user?.email ?? user?.uid ?? 'admin');
    setCatalogDocs(prev => prev.map(p => p.id === published.id ? published : p));
    const auditOk = await logCatalogAudit(firestore, 'catalog.publish', published.id, `status:${target.data_status}`, 'status:published');
    showCatalogResultToast(auditOk, `Parfum "${published.name}" terbit dan kini tampil di katalog publik.`);
  };

  const handleUnpublishCatalogPerfume = async (perfumeId: string): Promise<void> => {
    const firestore = requireCatalogDb();
    const target = catalogDocs.find(p => p.id === perfumeId);
    if (!target) throw new Error('Parfum tidak ditemukan di katalog.');
    const unpublished = await unpublishPerfume(firestore, target);
    setCatalogDocs(prev => prev.map(p => p.id === unpublished.id ? unpublished : p));
    const auditOk = await logCatalogAudit(firestore, 'catalog.unpublish', unpublished.id, 'status:published', 'status:draft');
    showCatalogResultToast(auditOk, `Parfum "${unpublished.name}" ditarik dari publik dan kembali ke draft.`);
  };

  const handleDeleteCatalogPerfume = async (perfumeId: string): Promise<void> => {
    const firestore = requireCatalogDb();
    const target = catalogDocs.find(p => p.id === perfumeId);
    if (!target) throw new Error('Parfum tidak ditemukan di katalog.');
    // Soft-delete (arsip): baris disembunyikan dari katalog/admin, tapi
    // dokumen tetap ada di Firestore dan bisa dipulihkan (Urungkan).
    const previousStatus = target.data_status;
    const deleted = await deletePerfume(firestore, target);
    setCatalogDocs(prev => prev.map(p => p.id === perfumeId ? deleted : p));
    const auditOk = await logCatalogAudit(firestore, 'catalog.delete', perfumeId, `status:${previousStatus}`, 'status:deleted');
    showToast(
      auditOk
        ? 'Parfum diarsipkan (soft-delete) — tidak lagi tampil di katalog.'
        : 'Parfum diarsipkan, tapi catatan audit gagal disimpan — laporkan ke founder.',
      () => {
        restorePerfume(firestore, deleted, previousStatus).then(async restored => {
          setCatalogDocs(prev => prev.map(p => p.id === perfumeId ? restored : p));
          const restoreAuditOk = await logCatalogAudit(firestore, 'catalog.restore', restored.id, 'status:deleted', `status:${previousStatus}`);
          showToast(restoreAuditOk
            ? `Parfum "${restored.name}" dipulihkan ke status ${previousStatus}.`
            : 'Parfum dipulihkan, tapi catatan audit gagal disimpan — laporkan ke founder.');
        }).catch(err => {
          console.warn('Gagal memulihkan parfum yang diarsipkan:', err);
          showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
        });
      },
    );
  };

  // Admin Review Moderation Handlers (ADM-02)
  // P0 Admin v1: setiap moderasi dicatat ke admin_actions (spek §4).
  // Toast sukses HANYA setelah server mengonfirmasi (spek §3.1); bila
  // tulis audit gagal, moderasi tetap berlaku tapi tampil toast
  // PERINGATAN, bukan sukses — keputusan di src/lib/adminAudit.ts.
  const handleApproveReview = (reviewId: string) => {
    const prev = reviews;
    const target = prev.find(r => r.id === reviewId);
    const next = prev.map(r => r.id === reviewId ? { ...r, status: 'approved' as const } : r);
    setReviews(next);
    localStorage.setItem('senstoria_reviews', JSON.stringify(next));
    // Sprint 4: moderation persists to Firestore so the public display flips
    // on the next sync; on failure the local change is reverted honestly.
    updateReviewStatus(reviewId, 'approved').then(async () => {
      const auditOk = user && db
        ? await logAdminAction(db, user.uid, ADMIN_ACTIONS.reviewApprove, 'review', reviewId, `status:${target?.status ?? 'unknown'}`, 'status:approved', 'success')
        : false;
      showToast(auditOk
        ? translations[locale].app.ulasanDisetujuiDanKiniTampilPublik
        : (locale === 'id'
          ? 'Ulasan disetujui, tapi catatan audit gagal disimpan — laporkan ke founder.'
          : 'Review approved, but the audit record failed to save — please report this.'));
    }).catch(err => {
      console.warn('Firestore review approve failed:', err);
      setReviews(prev);
      localStorage.setItem('senstoria_reviews', JSON.stringify(prev));
      showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
    });
  };

  const handleRejectReview = (reviewId: string) => {
    const prev = reviews;
    const target = prev.find(r => r.id === reviewId);
    const next = prev.map(r => r.id === reviewId ? { ...r, status: 'rejected' as const } : r);
    setReviews(next);
    localStorage.setItem('senstoria_reviews', JSON.stringify(next));
    updateReviewStatus(reviewId, 'rejected').then(async () => {
      const auditOk = user && db
        ? await logAdminAction(db, user.uid, ADMIN_ACTIONS.reviewReject, 'review', reviewId, `status:${target?.status ?? 'unknown'}`, 'status:rejected', 'success')
        : false;
      showToast(auditOk
        ? translations[locale].app.ulasanDitangguhkan
        : (locale === 'id'
          ? 'Ulasan ditolak, tapi catatan audit gagal disimpan — laporkan ke founder.'
          : 'Review rejected, but the audit record failed to save — please report this.'));
    }).catch(err => {
      console.warn('Firestore review reject failed:', err);
      setReviews(prev);
      localStorage.setItem('senstoria_reviews', JSON.stringify(prev));
      showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
    });
  };

  const handleDeleteReview = (reviewId: string) => {
    const prev = reviews;
    const target = prev.find(r => r.id === reviewId);
    const next = prev.filter(r => r.id !== reviewId);
    setReviews(next);
    localStorage.setItem('senstoria_reviews', JSON.stringify(next));
    // Fase N11: hapus Firestore DITUNDA sampai toast habis (2.200 ms)
    // supaya Urungkan benar-benar membatalkan — bukan janji palsu.
    // P0 Admin v1: hapus adalah SOFT-delete (status 'rejected' +
    // deleted_at/deleted_by, lihat softDeleteReviewForAdmin) + audit
    // 'review.soft_delete'. Dokumen tetap ada dan bisa dipulihkan.
    const timer = setTimeout(() => {
      pendingReviewDeleteRef.current.delete(reviewId);
      if (!user) {
        setReviews(prev);
        localStorage.setItem('senstoria_reviews', JSON.stringify(prev));
        showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
        return;
      }
      const actorUid = user.uid;
      softDeleteReviewForAdmin(reviewId, actorUid).then(async () => {
        const auditOk = db
          ? await logAdminAction(db, actorUid, ADMIN_ACTIONS.reviewSoftDelete, 'review', reviewId, `status:${target?.status ?? 'unknown'}`, 'status:rejected+deleted_at', 'success')
          : false;
        if (!auditOk) {
          showToast(locale === 'id'
            ? 'Ulasan dihapus (soft-delete), tapi catatan audit gagal disimpan — laporkan ke founder.'
            : 'Review deleted (soft-delete), but the audit record failed to save — please report this.');
        }
      }).catch(err => {
        console.warn('Firestore review delete failed:', err);
        setReviews(prev);
        localStorage.setItem('senstoria_reviews', JSON.stringify(prev));
        showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
      });
    }, TOAST_DURATION_MS);
    pendingReviewDeleteRef.current.set(reviewId, timer);
    showToast(translations[locale].app.ulasanDihapus, () => {
      const pending = pendingReviewDeleteRef.current.get(reviewId);
      if (pending) {
        clearTimeout(pending);
        pendingReviewDeleteRef.current.delete(reviewId);
      }
      setReviews(prev);
      localStorage.setItem('senstoria_reviews', JSON.stringify(prev));
    });
  };


  // Navigate to catalog with preset filter (CAT-06)
  const handleFilterByNote = (note: string) => {
    setCatalogFilterNote(note);
    setCatalogFilterBrand(null);
    setCatalogFilterFamily(null);
    setView('catalog');
  };

  const handleFilterByBrand = (brand: string) => {
    setCatalogFilterBrand(brand);
    setCatalogFilterNote(null);
    setCatalogFilterFamily(null);
    setView('catalog');
  };

  const handleFilterByFamily = (family: string) => {
    setCatalogFilterFamily(family);
    setCatalogFilterNote(null);
    setCatalogFilterBrand(null);
    setView('catalog');
  };

  // Add custom bottle to library from ProductDetailView (CAB-04)
  const handleAddBottleToLibrary = (data: { size_ml: number; remaining_ml: number; status: 'sealed' | 'in_use'; price_idr: number }) => {
    const newId = 'bot_' + Math.random().toString(36).substring(2, 9);
    // Sprint 2: no stored wear counter (logs win, BR-01).
    const newBottle: BottleState = {
      id: newId,
      perfume_id: selectedPerfumeId,
      status: data.status,
      format: data.size_ml <= 10 ? 'decant' : 'full',
      size_ml: data.size_ml,
      remaining_ml: data.remaining_ml,
      ml_per_wear: 0.5,
      price_idr: data.price_idr,
      is_favorite: false
    };

    setBottles(prev => {
      const next = [newBottle, ...prev];
      localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
      return next;
    });
    hapticTick();

    if (user) {
      // Sprint 2: a failed server write removes the phantom bottle again.
      // The wishlist clear (CAB-02) only runs once the bottle is really
      // owned on the server.
      saveBottleToFirestore(user.uid, newBottle).then(() => {
        setWishlistIds(prev => prev.filter(id => id !== selectedPerfumeId));
        removeWishlistItem(user.uid, selectedPerfumeId).catch(err => {
          console.warn('Wishlist sync failed:', err);
          showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
        });
      }).catch(err => {
        console.warn('Firestore save bottle error:', err);
        setBottles(prev => {
          const next = prev.filter(b => b.id !== newId);
          localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
          return next;
        });
        showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
      });
    } else {
      // Clear wishlist if the user now owns it (CAB-02)
      setWishlistIds(prev => prev.filter(id => id !== selectedPerfumeId));
    }

    showToast(translations[locale].app.botolBaruBerhasilDisimpanKeLemarimu);
  };

  // Fase N5 (E2): tambah botol ke Lemari langsung dari layar Wishlist —
  // cerminan handleAddBottleToLibrary dengan perfumeId eksplisit (bukan
  // selectedPerfumeId), supaya sheet Wishlist tidak bergantung pada parfum
  // terpilih Detail. Harga pro-rata dari harga referensi (lib wishlistN5),
  // status 'sealed' (botol baru penuh), lalu wishlist dibersihkan (CAB-02).
  const handleAddWishlistBottleToLibrary = (perfumeId: string, sizeMl: number) => {
    const perfume = allActivePerfumes.find(p => p.id === perfumeId);
    if (!perfume) return;
    const newId = 'bot_' + Math.random().toString(36).substring(2, 9);
    const newBottle: BottleState = {
      id: newId,
      perfume_id: perfumeId,
      status: 'sealed',
      format: sizeMl <= 10 ? 'decant' : 'full',
      size_ml: sizeMl,
      remaining_ml: sizeMl,
      ml_per_wear: 0.5,
      price_idr: proRatedPrice(perfume.reference_price_idr ?? 0, perfume.reference_price_size_ml ?? 0, sizeMl),
      is_favorite: false
    };

    setBottles(prev => {
      const next = [newBottle, ...prev];
      localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
      return next;
    });
    hapticTick();

    if (user) {
      // Sprint 2: a failed server write removes the phantom bottle again.
      // The wishlist clear (CAB-02) only runs once the bottle is really
      // owned on the server.
      saveBottleToFirestore(user.uid, newBottle).then(() => {
        setWishlistIds(prev => prev.filter(id => id !== perfumeId));
        removeWishlistItem(user.uid, perfumeId).catch(err => {
          console.warn('Wishlist sync failed:', err);
          showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
        });
      }).catch(err => {
        console.warn('Firestore save bottle error:', err);
        setBottles(prev => {
          const next = prev.filter(b => b.id !== newId);
          localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
          return next;
        });
        showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
      });
    } else {
      // Clear wishlist if the user now owns it (CAB-02)
      setWishlistIds(prev => prev.filter(id => id !== perfumeId));
    }

    showToast(translations[locale].app.botolBaruBerhasilDisimpanKeLemarimu);
  };

  // Phase 3 Library Bottle Handlers
  // Phase 3 Library Bottle Handlers
  const handleAddBottle = (
    bottleData: Omit<BottleState, 'id'>,
    customPerfume?: Partial<SeedPerfume>
  ) => {
    const newId = 'bot_' + Math.random().toString(36).substring(2, 9);
    const newBottle: BottleState = {
      ...bottleData,
      id: newId
    };

    if (customPerfume && customPerfume.id) {
      setCustomPerfumes(prev => {
        const next = [customPerfume as SeedPerfume, ...prev];
        localStorage.setItem('senstoria_custom_perfumes', JSON.stringify(next));
        return next;
      });
    }

    setBottles(prev => {
      const next = [newBottle, ...prev];
      localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
      return next;
    });

    if (user) {
      // Sprint 2: revert + honest error on a failed server write; the
      // wishlist clear only runs once the bottle is really owned.
      saveBottleToFirestore(user.uid, newBottle).then(() => {
        setWishlistIds(prev => prev.filter(id => id !== bottleData.perfume_id));
        removeWishlistItem(user.uid, bottleData.perfume_id).catch(err => {
          console.warn('Wishlist sync failed:', err);
          showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
        });
      }).catch(err => {
        console.warn('Firestore save error:', err);
        setBottles(prev => {
          const next = prev.filter(b => b.id !== newId);
          localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
          return next;
        });
        showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
      });
    } else {
      // Clear wishlist if user now owns it
      setWishlistIds(prev => prev.filter(id => id !== bottleData.perfume_id));
    }

    const p = allActivePerfumes.find(item => item.id === bottleData.perfume_id) || customPerfume;
    showToast(
        fmt(translations[locale].app.addedToLibrary, p ? p.name : translations[locale].app.unnamedPerfume)
      );
  };

  const handleUpdateBottle = (bottleId: string, updates: Partial<BottleState>) => {
    const prev = bottles.find(b => b.id === bottleId);
    setBottles(prevBottles => {
      const next = prevBottles.map(b => b.id === bottleId ? { ...b, ...updates } : b);
      localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
      return next;
    });

    if (user && prev) {
      // Sprint 2: revert + honest error on a failed server write.
      saveBottleToFirestore(user.uid, { ...prev, ...updates }).catch(err => {
        console.warn('Firestore update error:', err);
        setBottles(prevBottles => {
          const next = prevBottles.map(b => (b.id === bottleId ? prev : b));
          localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
          return next;
        });
        showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
      });
    }

    showToast(translations[locale].app.botolBerhasilDiperbarui);
  };

  // Sprint 2: no one-click delete. This only opens the confirmation
  // dialog; the actual soft-delete runs in confirmDeleteBottle below.
  const handleDeleteBottle = (bottleId: string) => {
    setPendingDeleteBottleId(bottleId);
  };

  const confirmDeleteBottle = async () => {
    const bottleId = pendingDeleteBottleId;
    if (!bottleId) return;
    const targetBottle = bottles.find(b => b.id === bottleId);
    if (!targetBottle) {
      setPendingDeleteBottleId(null);
      return;
    }
    setPendingDeleteBottleId(null);
    if (user) {
      try {
        await softDeleteBottleDoc(user.uid, bottleId);
      } catch (err) {
        console.warn('Delete bottle failed:', err);
        showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
        return;
      }
    }
    setBottles(prev => {
      const next = prev.filter(b => b.id !== bottleId);
      localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
      return next;
    });

    showToast(
      translations[locale].app.botolDihapusDariLemari,
      async () => {
        // Undo within 8 seconds: clear the soft-delete flag.
        if (user) {
          try {
            await restoreBottleDoc(user.uid, bottleId);
          } catch (err) {
            console.warn('Restore bottle failed:', err);
            showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
            return;
          }
        }
        setBottles(prev => {
          const next = [targetBottle, ...prev];
          localStorage.setItem('senstoria_user_bottles', JSON.stringify(next));
          return next;
        });
      }
    );
  };

  const handleRemoveWishlist = (perfumeId: string) => {
    const prev = wishlistIds;
    setWishlistIds(prev.filter(id => id !== perfumeId));
    showToast(translations[locale].app.dihapusDariWishlist);
    if (user) {
      removeWishlistItem(user.uid, perfumeId).catch(err => {
        console.warn('Wishlist sync failed:', err);
        setWishlistIds(prev);
        showToast(translations[locale].app.gagalMenyimpanPerubahanCobaLagi);
      });
    }
  };

  // Fase N7 (A12): lanjut dari layar konfirmasi masuk — tutup overlay,
  // kembali ke view asal, lalu toast masuk (toast tetap dipertahankan
  // supaya alur lama yang mengandalkannya tidak berubah).
  const handleSignedInContinue = React.useCallback(() => {
    setSignedInOverlay(null);
    closeAuthToReturnView();
    showToast(translations[locale].app.berhasilMasukAkun);
  }, [locale]);

  // Auth Submit Handlers (Sprint 1: real Firebase Auth results)
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    setAuthNeedsVerification(false);

    if (authTab === 'signin') {
      if (!authEmail) {
        setAuthError(translations[locale].app.masukkanEmailKamu);
        return;
      }
      const res = await login(authEmail, authPassword, locale);
      if (!res.success) {
        setAuthError(res.error || 'Gagal masuk');
        // Checklist item 2: hanya error unverified yang menampilkan
        // tombol kirim-ulang; error lain (termasuk invalid-credential
        // generik) tidak memunculkannya.
        setAuthNeedsVerification(res.needsVerification === true);
        return;
      }
      // Fase N7 (A12): layar konfirmasi masuk — centang hijau, lanjut
      // otomatis ~1,2 detik. closeAuth + toast terjadi di onContinue
      // SignedInView supaya return view tidak hilang sebelum waktunya.
      setSignedInOverlay({ name: res.displayName ?? authEmail.split('@')[0] ?? '' });
    } else {
      const res = await signup(authEmail, authPassword, authTermsAccepted, locale);
      if (!res.success) {
        setAuthError(res.error || 'Pendaftaran gagal');
        return;
      }
      closeAuthToReturnView();
      showToast(translations[locale].app.akunDibuatPeriksaEmailUntukLinkVerif);
    }
  };

  // Federated sign-in (Google / Apple) from the auth split page, both
  // tabs — the template puts the provider buttons on both pages, and
  // the same buttons serve returning users (sign-in) and new users
  // (sign-up). Consent is enforced on the sign-up tab exactly like
  // email signup; on the sign-in tab no consent checkbox exists, so
  // none is recorded there (see AuthContext.signInWithProvider).
  const handleProviderSignIn = async (provider: 'google' | 'apple') => {
    setAuthError(null);
    setAuthNotice(null);
    setAuthNeedsVerification(false);
    if (authTab === 'signup' && !authTermsAccepted) {
      setAuthError(translations[locale].authErrors.terms_required);
      return;
    }
    const res = await signInWithProvider(provider, authTab === 'signup' && authTermsAccepted, locale);
    if (!res.success) {
      setAuthError(res.error || 'Gagal masuk');
      return;
    }
    if (res.isNewUser) {
      // Fase N7 (A12): akun baru provider langsung pulang seperti
      // sign-up — tanpa layar "Selamat datang kembali" yang salah alamat.
      closeAuthToReturnView();
      showToast(translations[locale].app.berhasilMasukAkun);
      return;
    }
    setSignedInOverlay({ name: res.displayName ?? authEmail.split('@')[0] ?? '' });
  };

  const handleForgotPassword = async () => {
    setAuthError(null);
    setAuthNotice(null);
    setAuthNeedsVerification(false);
    if (!authEmail) {
      setAuthError(translations[locale].app.masukkanEmailKamuDuluLaluTekanLupaK);
      return;
    }
    const res = await resetPassword(authEmail, locale);
    if (res.success) {
      setAuthNotice(translations[locale].app.linkAturUlangKataSandiTelahDikirimK);
    } else {
      setAuthError(res.error || 'Gagal mengirim link atur ulang.');
    }
  };

  // Checklist item 2: tombol kirim-ulang verifikasi yang dijanjikan
  // pesan unverified. Memakai kredensial yang baru dipakai masuk
  // (masih di state form); sukses → notice + tombol hilang, gagal →
  // error generik yang sama dan tombol tetap tampil untuk coba lagi.
  const handleResendVerification = async () => {
    if (!authEmail || !authPassword) return;
    const res = await resendVerification(authEmail, authPassword, locale);
    if (res.success) {
      setAuthError(null);
      setAuthNeedsVerification(false);
      setAuthNotice(translations[locale].authModal.verificationResent);
    } else {
      setAuthError(res.error || 'Gagal mengirim ulang.');
    }
  };

  // Tahap 1 (26 Nov 2026, D-4): tab bar hanya tampil di 5 layar utama.
  // Bersembunyi di layar dalam (Detail produk, hasil Finder) dan saat
  // sheet/modal penuh terbuka (ulasan, opsi beli, log wear, legal).
  // Render kondisional — bukan CSS hide — supaya
  // ketidakhadirannya di DOM bisa diverifikasi probe. Compare, legal,
  // dan auth bukan layar dalam: tab bar tetap tampil seperti sebelumnya.
  // Fase N6 (D-4): Profil adalah layar utama (tab tampil); Edit Profil
  // dan sub-layar Settings adalah layar dalam (tab sembunyi).
  // Fase N7: tab bar juga sembunyi selama gerbang onboarding dan layar
  // konfirmasi masuk (A12) tampil — keduanya overlay layar penuh.
  const showTabBar =
    !showOnboarding &&
    !signedInOverlay &&
    view !== 'detail' &&
    view !== 'editProfile' &&
    view !== 'settings' &&
    view !== 'language' &&
    view !== 'inbox' &&
    view !== 'notifications' &&
    view !== 'visibility' &&
    view !== 'about' &&
    view !== 'membership' &&
    view !== 'orders' &&
    view !== 'scentDna' &&
    // Fase N9 (P4): Keranjang adalah layar dalam (seperti Detail) — tab
    // bar sembunyi; TIDAK ada tab baru (slot tab tidak berubah).
    view !== 'cart' &&
    // Fase N12 (F1): Bag + Checkout juga layar dalam — tab bar sembunyi.
    // Slot tab jadi 4 (5 Des 2026, perintah founder: Jurnal pindah ke
    // dalam Pustaka, tab Diary dihapus); Bag dibuka dari tombol Bag di
    // header (dengan badge jumlah) dan dari Detail.
    view !== 'bag' &&
    view !== 'checkout' &&
    // Fase N13 (P11): halaman publik /s/<token> tanpa chrome aplikasi
    // sama sekali — tanpa header akun, tanpa tab bar, tanpa footer.
    view !== 'sharedStory' &&
    // Fragrance Library (Des 2026): halaman afiliasi mandiri — tanpa
    // chrome aplikasi sama sekali, seperti /s/<token> di atas.
    view !== 'fragranceLibrary' &&
    // 29 Nov 2026 (Surge full): /admin adalah backoffice terpisah —
    // tab bar publik tidak tampil di sana (render kondisional, bukan
    // CSS hide, supaya ketidakhadirannya di DOM bisa diverifikasi).
    view !== 'admin' &&
    !(view === 'finder' && finderShowingResults) &&
    !isReviewModalOpen &&
    buyPerfume === null &&
    !isLogWearDetailOpen &&
    !isLegalModalOpen;

  // Auto-hide mobile chrome on scroll down (YouTube-style), mobile only.
  // Frozen while any sheet/modal/full-screen overlay is open — the bars
  // keep whatever state they had. Admin / shared-story / inner views are
  // unaffected: the header is not rendered there and showTabBar is false.
  const barsFrozen =
    showOnboarding ||
    signedInOverlay !== null ||
    isReviewModalOpen ||
    buyPerfume !== null ||
    isLogWearDetailOpen ||
    isLegalModalOpen;
  const barsHidden = useHideBarsOnScroll(barsFrozen, view);

  const renderHomeHeader = (desktop = false) => (
    <HomeHeader
      locale={locale}
      name={user?.nickname}
      desktop={desktop}
      bagCount={salesBagUnitCount(salesBag)}
      isGuest={!user}
      onSignIn={() => goAuth('signin')}
      onOpenNotifications={() => setView('inbox')}
      onOpenBag={() => setView('bag')}
    />
  );

  return (
    <div className={`min-h-screen bg-paper text-bar flex flex-col antialiased selection:bg-bar selection:text-paper ${view === 'admin' ? '' : comparePerfumes.length > 0 ? 'pb-[calc(6rem+env(safe-area-inset-bottom,0px))]' : 'pb-[calc(6rem+env(safe-area-inset-bottom,0px))] lg:pb-0'}`}>
      {/* 2 Nov 2026 (founder 15:29 WIB, corrected 15:33 WIB, illustration
          image-113.png): the target is the EMPTY area below the last
          in-flow content — the page must end at that content, not at an
          empty area below it. That empty area was the unconditional
          pb-24 on this wrapper — 96px of bg-paper after the last child
          (CompareTray, the mobile bottom nav and the toast are all
          fixed, so they take no flow space). pb-24 is NOT deleted
          outright: it is the spacer that lets the last content scroll
          clear of the fixed overlays. The narrowest fix is to keep it
          only where an overlay needs it: mobile always (the 64px
          floating bottom nav + 12px gap, lg:hidden), and on desktop
          only while the fixed CompareTray is actually open (bottom-0 on
          lg). When the tray is closed on desktop the page now ends at
          the last content, with no blank strip below it. (Dulu kalimat
          ini menyebut "footer panel" — footer aplikasi dihapus Des
          2026, isinya pindah ke Profil.)
          Tahap 0 (26 Nov 2026): pb-24 menjadi
          calc(6rem + safe-area-inset-bottom) — di HP ber-notch, nav
          bawah mengambang menempati 76px + inset (12px celah + 64px
          tinggi), jadi konten terakhir butuh 96px + inset
          agar tidak tersembunyi di balik nav; di perangkat tanpa notch
          inset = 0 dan nilainya tetap 96px. */}
      
      {/* 2 Nov 2026 (founder 15:10 WIB): the top utility bar is REMOVED
          (black bar with SENSTORIA / language / Data Rights). The main
          headers below (mobile + desktop) are kept and stay sticky.
          Consequences, stated for review — NOT silently papered over:
          (1) the language toggle MOVED to Settings in Fase N6 (G13):
          bahasa diganti di layar Bahasa (/language) lewat Profil →
          Pengaturan → Bahasa; tombol bahasa di kedua header dihapus.
          (2) the Data Rights modal entry IS lost as a visible entry point: this bar held the
          only button opening the LegalModal 'data_rights' tab. TERJAWAB
          bertahap: footer sempat diberi tautan Data Rights, lalu footer
          dihapus Des 2026 dan tautan itu pindah ke Profil (seksi
          "Informasi & Legal") — Pengaturan juga sudah punya entri Data
          Rights sendiri — jadi referensi "in-app Data Rights menu" di
          halaman privasi tetap menunjuk ke tempat yang terlihat.
          (3) the admin-only "Admin Panel" button in this bar was also
          the only visible entry to the admin view — OPEN REVIEW
          QUESTION: add another admin entry point, or accept that
          admins reach it no other way from the UI? The LegalModal
          component, handleOpenLegalModal, and the i18n keys
          (dataRightsTitle / dataRightsButton / adminPanel) are left
          in place deliberately, so nothing breaks if an entry point
          is restored. */}
      {/* Skip to Main Content Link (WCAG 2.1 AA) */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:flex focus:min-h-11 focus:items-center focus:px-4 focus:py-2 focus:bg-bar focus:text-paper focus:ring-2 focus:ring-focus focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus font-semibold text-xs shadow-sheet border border-bar"
      >
        {translations[locale].app.skipToContent}
      </a>

      {/* Screen Reader Live Region for Volume and State Announcements (Rule 8) */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* ── RESPONSIVE CONTAINER ── */}
      {/* 2 Nov 2026 (founder 15:10 WIB): full-web layout — the outer
          container no longer caps at 1200px and no longer draws
          side borders, so the empty left/right gutters are gone. */}
      <div className="w-full flex-1 flex flex-col">
        
        {/* ── MOBILE HEADER (< 1024px / < lg) ── */}
        {/* Shrunk to strictly: Logo, Account Icon.
            Try It First moved to the bottom nav (item 5, replacing Finder)
            per founder decision 2 Nov 2026 — it is no longer a standalone
            button in this header, to avoid duplication.
            Fase N6 (G13): tombol bahasa di header DIPINDAH ke Settings —
            bahasa diganti di layar Bahasa (/language), bukan lagi dari
            header. */}
        {/* Fase N13 (P11): halaman publik /s/<token> tanpa chrome aplikasi. */}
        {view !== 'sharedStory' && view !== 'admin' && view !== 'fragranceLibrary' && (<header className={`vt-header-m flex lg:hidden items-center justify-between bg-paper pt-[calc(12px+env(safe-area-inset-top,0px))] ${view === 'home' ? 'px-5 pb-1 sticky top-0 z-30' : 'px-4 pb-3 border-b border-hairline sticky top-0 z-30'} ${barsHidden ? 'chrome-hidden-header' : 'chrome-anim'}`}>
          {view === 'home' ? renderHomeHeader() : (<>
          <a
            href="/"
            onClick={e => goViewLink('home', e)}
            className="flex items-center min-h-[44px] -ml-1 px-1 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus"
            aria-label={translations[locale].app.homeAria}
          >
            <img 
              src="/assets/senstoria-logo.png" 
              alt="Senstoria" 
              className="h-7 w-auto object-contain"
            />
          </a>

          <div className="flex items-center gap-2">
            {/* Fase N12 (F1): tombol Bag + badge jumlah. */}
            <button
              type="button"
              onClick={e => goViewLink('bag', e)}
              data-testid="header-bag-button"
              aria-label={`${t.nav.bag} (${salesBagUnitCount(salesBag)})`}
              className="relative min-h-[44px] min-w-[44px] p-2 border border-bar hover:bg-surface text-bar transition flex items-center justify-center"
            >
              <ShoppingBag className="w-4 h-4 text-bar" />
              {salesBagUnitCount(salesBag) > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-bar text-paper text-[11px] font-bold flex items-center justify-center" aria-hidden="true">
                  {salesBagUnitCount(salesBag)}
                </span>
              )}
            </button>
            {/* Account Icon */}
            {user ? (
              <button 
                onClick={logout}
                className="min-h-[44px] min-w-[44px] p-2 border border-bar hover:bg-surface text-xs text-bar transition flex items-center justify-center"
                title={fmt(translations[locale].app.signOutTitle, user.nickname)}
                aria-label={fmt(translations[locale].app.signOutAria, user.nickname)}
              >
                <LogOut className="w-4 h-4 text-bar" />
              </button>
            ) : (
              <button 
                onClick={() => {
                  goAuth('signin');
                }} 
                className="min-h-[44px] min-w-[44px] p-2 border border-bar bg-bar hover:bg-ink text-paper transition flex items-center justify-center"
                title={t.nav.signIn}
                aria-label={t.nav.signIn}
              >
                <UserIcon className="w-4 h-4" />
              </button>
            )}
          </div>
          </>)}
        </header>)}

        {/* ── DESKTOP HEADER (>= 1024px / lg) ── */}
        {/* Full header: Logo, 5 nav items (Home, Library, Journal, Discover,
            Profile), Account Menu.
            Per founder decision 2 Nov 2026, Try It First takes Finder's
            slot in the nav list and Finder is removed from navigation
            (Finder stays reachable via the Catalog/Detail quiz banner
            and the Home CTAs). This is an explicit founder-ordered
            exception to the earlier "top navigation unchanged" note
            from PR #40 — a navigation change, not a visual-only one.
            Fase N6 (keputusan slot tab N0, 27 Nov 2026): slot ke-5 nav
            desktop mengikuti tab bar — Coba Dulu diganti Profil; Coba
            Dulu tetap terjangkau lewat banner Beranda/Katalog/Detail.
            Des 2026 (Discover): slot ke-4 nav desktop mengikuti tab bar —
            Katalog diganti Discover; Katalog tetap terjangkau lewat Home
            ("Browse the catalog / See All"). Detail tidak lagi menebalkan
            item nav mana pun (sebelumnya Katalog).
            Fase N6 (G13): tombol bahasa di header dipindah ke Settings. */}
        {view !== 'sharedStory' && view !== 'admin' && view !== 'fragranceLibrary' && (<header className="vt-header-d hidden lg:flex items-center justify-between gap-6 px-8 py-5 border-b border-hairline bg-paper sticky top-0 z-30">
          <div className="flex items-center gap-8">
            <a
              href="/"
              onClick={e => goViewLink('home', e)}
              className="flex items-center gap-2 group focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus "
              aria-label={translations[locale].app.homeAria}
            >
              <img 
                src="/assets/senstoria-logo.png" 
                alt="Senstoria" 
                className="h-8.5 w-auto object-contain transition-opacity duration-200 group-hover:opacity-85"
              />
            </a>
            
            <nav className="flex items-center gap-6 text-sm text-secondary">
              <a
                href="/"
                onClick={e => goViewLink('home', e)}
                className={`hover:text-ink transition whitespace-nowrap min-h-[44px] flex items-center ${view === 'home' ? 'text-ink font-bold' : 'font-medium'}`}
              >
                {t.nav.home}
              </a>
              <a
                href="/library"
                onClick={e => goViewLink('library', e)}
                className={`hover:text-ink transition whitespace-nowrap min-h-[44px] flex items-center ${view === 'library' || view === 'diary' ? 'text-ink font-bold' : 'font-medium'}`}
              >
                {t.nav.library}
              </a>
              <a
                href="/discover"
                onClick={e => goViewLink('discover', e)}
                className={`hover:text-ink transition whitespace-nowrap min-h-[44px] flex items-center ${view === 'discover' ? 'text-ink font-bold' : 'font-medium'}`}
              >
                {t.nav.discover}
              </a>
              <a
                href="/profile"
                onClick={e => goViewLink('profile', e)}
                className={`hover:text-ink transition whitespace-nowrap min-h-[44px] flex items-center ${view === 'profile' ? 'text-ink font-bold' : 'font-medium'}`}
              >
                {t.nav.profile}
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-3 text-xs shrink-0">
            {/* Compare Shortcut */}
            {compareIds.length > 0 && (
              <button 
                onClick={() => setView('compare')} 
                className={`px-3 py-1.5 border border-bar text-xs font-medium transition flex items-center gap-1  ${view === 'compare' ? 'bg-bar text-paper' : 'hover:bg-surface'}`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{t.nav.compare} ({compareIds.length})</span>
              </button>
            )}

            {/* Fase N12 (F1): tombol Bag + badge jumlah. */}
            {view !== 'home' && <button
              type="button"
              onClick={e => goViewLink('bag', e)}
              data-testid="header-bag-button-desktop"
              aria-label={`${t.nav.bag} (${salesBagUnitCount(salesBag)})`}
              className="relative px-3 py-1.5 border border-bar text-xs font-medium transition flex items-center gap-1.5 hover:bg-surface"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{t.nav.bag}</span>
              {salesBagUnitCount(salesBag) > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-full bg-bar text-paper text-[11px] font-bold flex items-center justify-center" aria-hidden="true">
                  {salesBagUnitCount(salesBag)}
                </span>
              )}
            </button>}

            {/* Account Menu — Tahap 3 (12): both account buttons are
                icon-only. Signed-out: visible "Sign In"/"Masuk" text
                removed, accessible label keeps the same wording
                (hidden label is not visible text); flow unchanged,
                still opens the sign-in page. */}
            {user ? (
              <div className="flex items-center gap-2">
                <span className="font-mono text-[12px] text-secondary">
                  {user.nickname} ({user.role})
                </span>
                {/* Tahap 3 (12): signed-in account control is icon-only
                    too (the nickname label above is informational text,
                    not button text, and is kept so the signed-in user
                    stays identifiable). */}
                <button
                  onClick={logout}
                  className="px-3 py-1.5 border border-border hover:bg-surface text-[12px] transition flex items-center text-ink"
                  title={translations[locale].nav.signOut}
                  aria-label={translations[locale].nav.signOut}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  goAuth('signin');
                }}
                className="bg-bar hover:bg-ink text-paper px-4 py-2 text-xs font-medium transition whitespace-nowrap flex items-center "
                title={t.nav.signIn}
                aria-label={t.nav.signIn}
              >
                <UserIcon className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </header>)}

        {/* Status banners: sync failure is shown, never hidden (Sprint 1) —
            kecuali di /admin: panel admin adalah shell backoffice terpisah
            (Surge full, 29 Nov 2026) dan spanduk sync global tidak dirender
            di sana. Ini HANYA menyembunyikan spanduk dari admin; sync data
            pribadi tetap gagal sampai firestore.rules baru dipublish
            (langkah founder-only yang masih tertunda) dan spanduk tetap
            tampil di semua view lain. */}
        {syncError && view !== 'admin' && (
          <div className="bg-white border-b border-error px-6 py-2.5 text-xs text-error" role="alert">
            {syncError}
          </div>
        )}

        {/* Explicit demo mode: labelled sample data, entered only on request */}
        {isDemoMode && !user && (
          <div className="bg-surface border-b border-hairline px-6 py-2.5 text-xs text-secondary flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-warning"></span>
              <span>{translations[locale].app.modeDemoKamuSedangMelihatDataContoh}</span>
            </div>
            <button
              onClick={handleDisableDemoMode}
              className="text-bar font-bold underline ml-2 whitespace-nowrap min-h-[24px] inline-flex items-center"
            >
              {translations[locale].app.keluarDariDemo}
            </button>
          </div>
        )}

        {/* Backend not configured: no account actions are offered as if they worked */}
        {!isDemoMode && !user && !backendConfigured && (
          <div className="bg-surface border-b border-hairline px-6 py-2.5 text-xs text-secondary flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-warning"></span>
              <span>{translations[locale].app.backendBelumTerhubungMasukDanDaftarA}</span>
            </div>
            <button
              onClick={handleEnableDemoMode}
              className="text-bar font-bold underline ml-2 whitespace-nowrap min-h-[24px] inline-flex items-center"
            >
              {translations[locale].app.lihatContohDenganDataDemo}
            </button>
          </div>
        )}

        {/* ── MAIN VIEWPORT CONTENT (WCAG 2.1 AA Landmark) ── */}
        {/* pb bawah main: footer aplikasi dihapus Des 2026 (isi pindah ke
            Profil), jadi pb-36 (144px, dulu "ruang alir di bawah footer")
            menjadi pita mati di semua layar — sekarang semua layar memakai
            pb-20 (80px), sama seperti pengecualian Discover dulu (audit
            P1-6). Clearance tab bar tetap hidup di wrapper luar
            (pb-[calc(6rem+safe-area)], 96px + inset) dan tidak disentuh. */}
        <main id="main-content" tabIndex={-1} className={`flex-1 mx-auto w-full ${view === 'admin' ? 'p-0' : `px-4 md:px-6 lg:px-8 ${view === 'home' ? 'pt-3' : 'pt-8'} space-y-8 pb-20 lg:pb-12`} focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus`}>
          {/* Tahap 2 (§4): bar pratinjau `?state=…` + banner offline.
              Di luar container animasi layar supaya tidak ikut beranimasi
              ulang saat pindah tab. Banner tampil saat offline nyata
              (navigator.onLine) maupun pratinjau `?state=offline`. */}
          {statePreview !== null && (
            <PreviewBar locale={locale} state={statePreview} onExit={clearStatePreview} onStateChange={applyStatePreview} />
          )}
          {(statePreview === 'offline' || !online) && <OfflineBanner locale={locale} />}
          {/* Fase N11: transisi arah — View Transitions API saat tersedia
              (lihat setView); fallback kelas enter arah di sini. Header/tab
              bar/toast/tray dikecualikan dari snapshot via
              view-transition-name (index.css). */}
          <div
            key={view}
            className={`space-y-8 ${typeof document !== 'undefined' && typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function' ? '' : `animate-screen-enter-${navDirection}`}`}
          >

          {/* ══════════════ 0a. AUTH SPLIT PAGE (founder 31 Okt 2026) ══════════════ */}
          {view === 'auth' && (
            <AuthPageView
              tab={authTab}
              locale={locale}
              email={authEmail}
              password={authPassword}
              termsAccepted={authTermsAccepted}
              error={authError}
              notice={authNotice}
              showResend={authNeedsVerification && authTab === 'signin'}
              onResendVerification={handleResendVerification}
              onEmailChange={setAuthEmail}
              onPasswordChange={setAuthPassword}
              onTermsChange={setAuthTermsAccepted}
              onSubmit={handleAuthSubmit}
              onProviderSignIn={handleProviderSignIn}
              onForgotPassword={handleForgotPassword}
              onTabChange={goAuth}
              onBack={closeAuthToReturnView}
              onGoLegal={goLegal}
            />
          )}

          {/* ══════════════ 0. LEGAL ROUTE VIEW (Sprint 4) ══════════════ */}
          {view === 'legal' && (
            <LegalPage
              tab={legalTab}
              locale={locale}
              onTabChange={goLegal}
              onBack={closeLegalToReturnView}
            />
          )}

          {/* ══════════════ 1. HOME VIEW ══════════════ */}
          {/* Tahap 2 (§4): keadaan Beranda lewat `?state=…`. `offline` dan
              `destructive` tidak mengganti konten: offline hanya menambah
              banner di atas, destructive membuka konfirmasi hapus botol. */}
          {view === 'home' && statePreview === 'loading' && showHomeLoadingSkeleton && (
            <ViewSkeleton locale={locale} layout="home" />
          )}
          {view === 'home' && statePreview === 'error' && (
            <ViewError locale={locale} onRetry={clearStatePreview} />
          )}
          {view === 'home' && statePreview === 'empty' && (
            <ViewEmptyHome
              locale={locale}
              onBrowseCatalog={() => {
                clearStatePreview();
                setView('catalog');
              }}
            />
          )}
          {view === 'home' && statePreview === 'empty-filter' && (
            <ViewEmptyResults locale={locale} onClear={clearStatePreview} />
          )}
          {view === 'home' && (statePreview === null || statePreview === 'offline' || statePreview === 'destructive' || (statePreview === 'loading' && !showHomeLoadingSkeleton)) && (
            <div className="px-1 space-y-8">
              <div className="hidden lg:block">
                {renderHomeHeader(true)}
              </div>
              <HomeShowcase
                locale={locale}
                perfumes={publicPerfumes}
                activeWearLogs={activeWearLogs}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onSelectPerfume={id => {
                  setSelectedPerfumeId(id);
                  setView('detail');
                }}
                onBrowseCatalog={query => {
                  setCatalogFilterNote(null);
                  setCatalogFilterBrand(null);
                  setCatalogFilterFamily(null);
                  if (query && statePreview === null) {
                    const params = new URLSearchParams({ filters: 'open' });
                    if (query.search.trim()) params.set('q', query.search.trim());
                    if (query.family) params.set('family', query.family);
                    window.history.pushState(null, '', `/catalog?${params}`);
                  }
                  setView('catalog');
                }}
              />

              {/* Low Bottle Alert Banner if any bottle <= 20% remaining (BR-02) */}
              <LowBottleBanner
                bottles={bottles}
                perfumes={allActivePerfumes}
                locale={locale}
                onBuyAgain={(perfumeId) => {
                  const p = allActivePerfumes.find(x => x.id === perfumeId) || null;
                  setBuyPerfume(p);
                }}
                onMarkFinished={handleMarkFinished}
              />

              {/* Tahap 3 PWA (26 Nov 2026): ajakan instal yang tenang, inline
                  di atas Beranda — bukan banner yang menutupi konten.
                  Hanya tampil bila aplikasi memang bisa dipasang (Android:
                  beforeinstallprompt; iOS: panduan Add to Home Screen),
                  sekali saja sampai ditutup/dipasang. */}
              <InstallPrompt locale={locale} />

              <div className="space-y-4">
                {/* Fase N2: status biner yang jujur + tombol utama. Baris
                    4 tile cepat (Fase 2) DIGANTI satu pill CTA — tile
                    "Catat Semprot" yang sama menduplikasi aksi ini;
                    Tambah Botol tetap lewat tab Pustaka, Finder lewat
                    banner Katalog/Detail, Katalog lewat tab bar. */}
                {/* OpenBot critique #1 (15 Des 2026): tanpa botol yang
                    bisa dicatat, status "Belum dicatat hari ini" +
                    Catat Semprot adalah jalan buntu (sheet kosong
                    hanya menawarkan Tutup). 0 botol loggable → status
                    disembunyikan dan CTA utama menjadi tambah botol
                    pertama ke Lemari. Aturan sama untuk tamu/demo:
                    mengikuti data botol, bukan status akun. */}
                {hasLoggableBottles(bottles) ? (
                  <>
                    <p className="flex items-center gap-2 text-[14px] leading-[20px] font-bold text-ink">
                      <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full shrink-0 ${loggedToday ? 'bg-success-text' : 'bg-error-text'}`} />
                      {loggedToday ? t.home.todayStatusLogged : t.home.todayStatusNotLogged}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setWearDetailInitialBottleId(undefined);
                        setIsLogWearDetailOpen(true);
                      }}
                      className="w-full min-h-[48px] rounded-full bg-bar hover:bg-ink text-paper text-[14px] font-bold transition active:scale-[0.97] cursor-pointer flex items-center justify-center"
                    >
                      {t.home.quickLog}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setView('library')}
                    className="w-full min-h-12 rounded-full bg-bar hover:bg-ink text-paper text-sm font-bold transition active:scale-[0.97] cursor-pointer flex items-center justify-center"
                  >
                    {t.home.addFirstBottle}
                  </button>
                )}

                {/* Pilihan Kurator — Fase N2 (P6): satu pilihan editorial
                    manusia. Kurator/penulisnya BELUM diputuskan founder,
                    jadi seksi ini hanya menampilkan empty state yang
                    jujur. Jangan isi dengan pilihan/nama/alasan karangan
                    — kosong lebih baik daripada peringkat palsu. */}
                <section aria-label={t.home.curatorTitle} className="space-y-4">
                  <h2 className="display-sm text-ink">
                    {t.home.curatorTitle}
                  </h2>
                  <div className="bg-gray-100 p-4">
                    <p className="text-[14px] leading-[20px] text-secondary">
                      {t.home.curatorEmpty}
                    </p>
                  </div>
                  {/* Fase N8 (G10 + P5): entry point Tanya Kurator dari
                      Home — di seksi Kurator, di bawah empty state P6. */}
                  <button
                    onClick={() => setView('curator')}
                    className="min-h-[44px] px-5 bg-bar hover:bg-ink text-paper text-[14px] font-semibold cursor-pointer rounded-full transition active:scale-[0.97]"
                  >
                    {t.curatorView.title}
                  </button>
                </section>
              </div>
              {/* Quiet Editorial Quote Card — "On this day" & Scent Story Memories */}
              {scentStories.length > 0 && (() => {
                const story = scentStories[0];
                const storyPerfume = SEED_PERFUMES.find(p => p.id === story.perfume_id);
                const storyDateFormatted = new Date(story.story_date || story.created_at || '2026-10-18').toLocaleDateString(
                  translations[locale].app.idId,
                  { day: 'numeric', month: 'long', year: 'numeric' }
                );
                return (
                  <div className="bg-surface border border-hairline p-6 md:p-10 space-y-5">
                    <span className="label-caption block">
                      {translations[locale].app.memoriAromaPadaHariIni}
                    </span>
                    <blockquote className="font-display italic text-[18px] md:text-[22px] leading-[28px] md:leading-[34px] text-ink">
                      “{story.body.length > 180 ? `${story.body.slice(0, 180)}…` : story.body}”
                    </blockquote>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-hairline text-[12px] text-secondary">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-ink">
                          {storyPerfume ? `${storyPerfume.brand} — ${storyPerfume.name}` : story.title || translations[locale].app.storyFallbackTitle}
                        </span>
                        <span>·</span>
                        <span className="font-mono">{storyDateFormatted}</span>
                      </div>
                      <button
                        onClick={() => setView('diary')}
                        className="text-[12px] font-semibold text-ink hover:underline cursor-pointer"
                      >
                        {translations[locale].app.bacaDiBukuHarian}
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* 1-Tap Wear Rotation (BR-02: Remaining % allowed here ONLY) */}
              <div className="space-y-6">
                {/* Standardized Section Header */}
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-3">
                  <div className="space-y-1">
                    <h2 className="font-display text-ink">
                      {translations[locale].app.rotasiHarian}
                    </h2>
                    <p className="text-[14px] leading-[20px] text-secondary">
                      {t.home.logTodayTitle}
                    </p>
                    <p className="text-[14px] leading-[20px] text-secondary">
                      {t.home.logTodaySubtitle}
                    </p>
                  </div>
                  <span className="text-[12px] font-mono text-secondary">
                    {currentlyWearingBottles.length} {t.home.bottlesInRotation}
                  </span>
                </div>

                {currentlyWearingBottles.length === 0 ? (
                  /* Empty / First-Run Home: 3-step checklist with one CTA per step */
                  <div className="bg-surface border border-hairline p-6 md:p-8 space-y-6">
                    <div className="space-y-1">
                      <h3 className="font-display text-[24px] leading-[32px] text-ink font-normal">
                        {translations[locale].app.mulaiPerjalananOlfaktif}
                      </h3>
                      <p className="text-[14px] leading-[20px] text-secondary">
                        {translations[locale].app.n3LangkahMemulaiSenstoria}
                      </p>
                      <p className="text-[14px] leading-[20px] text-secondary">
                        {translations[locale].app.bangunLemariAromaPersonalDanTemukanW}
                      </p>
                    </div>

                    <div className="space-y-3">
                      {/* Step 1 */}
                      <div className="bg-card border border-hairline p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        {/* Fase N2 (J-11/U-12): kotak centang DIHAPUS — langkah 1
                            sempat tercentang permanen untuk tamu baru. */}
                        <div className="flex items-start gap-3">
                          <div className="space-y-0.5">
                            <p className="font-medium text-[14px] text-ink">
                              {translations[locale].app.n1TemukanSignatureScentLewatScentFind}
                            </p>
                            <p className="text-[12px] text-secondary">
                              {translations[locale].app.ketahuiProfilPiramidaAromaDanPreferen}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => setView('finder')}
                          className="min-h-[44px] px-4 py-2 bg-bar hover:bg-ink text-paper text-xs font-semibold whitespace-nowrap transition active:scale-[0.97] cursor-pointer rounded-full"
                        >
                          {translations[locale].app.mulaiScentFinder2}
                        </button>
                      </div>

                      {/* Step 2 */}
                      <div className="bg-card border border-hairline p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="space-y-0.5">
                            <p className="font-medium text-[14px] text-ink">
                              {translations[locale].app.n2TambahkanBotolPertamaKeLemari}
                            </p>
                            <p className="text-[12px] text-secondary">
                              {translations[locale].app.koleksiDariKatalogKurasiAtauBotolCus}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => setView('library')}
                          className="min-h-[44px] px-4 py-2 bg-bar hover:bg-ink text-paper text-xs font-semibold whitespace-nowrap transition active:scale-[0.97] cursor-pointer rounded-full"
                        >
                          {translations[locale].app.bukaPustaka}
                        </button>
                      </div>

                      {/* Step 3 */}
                      <div className="bg-card border border-hairline p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="space-y-0.5">
                            <p className="font-medium text-[14px] text-ink">
                              {translations[locale].app.n3CatatSemprotanPertamamuDiBukuHarian}
                            </p>
                            <p className="text-[12px] text-secondary">
                              {translations[locale].app.simpanSuasanaHatiCuacaDanKenanganAro}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => setView('diary')}
                          className="min-h-[44px] px-4 py-2 bg-bar hover:bg-ink text-paper text-xs font-semibold whitespace-nowrap transition active:scale-[0.97] cursor-pointer rounded-full"
                        >
                          {translations[locale].app.bukaBukuHarian}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Horizontal snap-scroll rotation of bottle cards with visible peek on mobile, responsive grid on desktop */
                  <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 -mx-4 px-4 scrollbar-none sm:mx-0 sm:px-0 md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-6 md:overflow-visible">
                    {currentlyWearingBottles.map((bottle, idx) => {
                      const perfume = SEED_PERFUMES.find(p => p.id === bottle.perfume_id);
                      if (!perfume) return null;

                      const rawPercentage = calculateRemainingPercentage(bottle);
                      const percentage = rawPercentage ?? 0;

                      return (
                        <div 
                          key={bottle.id} 
                          className="w-[82vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none md:shrink bg-card p-5 border border-hairline flex flex-col justify-between space-y-4 transition-colors animate-card-enter"
                          style={{ animationDelay: `${Math.min(idx, 7) * 30}ms` }}
                        >
                          <div className="space-y-2">
                            <div className="flex justify-between items-start">
                              <span className="label-caption">
                                {perfume.brand}
                              </span>
                              <span className="text-[12px] font-mono text-secondary">
                                {perfume.concentration}
                              </span>
                            </div>

                            {/* Hero Bottle Silhouette with liquid level drawn */}
                            <div className="py-2 flex justify-center">
                              <Bottle
                                fragranceId={perfume.id}
                                name={perfume.name}
                                brand={perfume.brand}
                                size="sm"
                                showFill={true}
                                fillPercentage={rawPercentage ?? undefined}
                                lowFillLabel={translations[locale].product.hampirHabis}
                              />
                            </div>

                            <div>
                              <h3 className="text-[18px] leading-[24px] font-medium text-ink line-clamp-2 h-[48px]">
                                {perfume.name}
                              </h3>
                              <p className="text-[14px] leading-[20px] text-secondary truncate mt-1">
                                {perfume.top_notes}
                              </p>
                            </div>
                          </div>

                          {/* Fill level progress bar (BR-02): strictly 200ms scaleX transform */}
                          <div className="space-y-3 pt-2 border-t border-hairline">
                            <div className="space-y-1">
                              <div className="w-full bg-surface border border-hairline h-2 overflow-hidden">
                                <div 
                                  className="h-full w-full origin-left transition-transform duration-200 ease-out bg-bar" 
                                  style={{ transform: `scaleX(${Math.max(0, Math.min(1, percentage / 100))})` }}
                                ></div>
                              </div>
                              <div className="flex justify-between text-[12px] font-mono text-secondary tabular-nums">
                                <span>{percentage}% {t.home.remainingText}</span>
                                <span>{bottle.remaining_ml} / {bottle.size_ml} ml</span>
                              </div>
                            </div>

                            {/* Action Buttons: EXACTLY ONE primary (filled) button per card */}
                            <div className="space-y-2">
                              <button 
                                onClick={() => handleLogWear(bottle.id)}
                                className="w-full min-h-[48px] py-3 bg-bar hover:bg-ink text-paper text-xs font-semibold transition active:scale-[0.97] flex items-center justify-center gap-2 cursor-pointer rounded-full"
                              >
                                <Droplet className="w-4 h-4" />
                                <span>{t.home.logWearAction}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setWearDetailInitialBottleId(bottle.id);
                                  setIsLogWearDetailOpen(true);
                                }}
                                className="w-full text-center text-[12px] text-secondary hover:text-ink py-1 block underline cursor-pointer"
                              >
                                {translations[locale].app.rincianSemprotSuasanaCuaca}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══════════════ 2. CATALOG VIEW (PHASE 2 CORE) ══════════════ */}
          {view === 'catalog' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <CatalogView
              perfumes={publicPerfumes}
              onSelectPerfume={id => {
                setSelectedPerfumeId(id);
                setView('detail');
              }}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              compareIds={compareIds}
              onToggleCompare={handleToggleCompare}
              initialFilterNote={catalogFilterNote}
              initialFilterBrand={catalogFilterBrand}
              initialFilterFamily={catalogFilterFamily}
              locale={locale}
              previewState={statePreview}
              onClearPreview={clearStatePreview}
            />
            </React.Suspense>
          )}

          {/* ══════════════ 2A. FRAGRANCE LIBRARY (DES 2026 — HALAMAN AFILIASI MANDIRI) ══════════════ */}
          {/* Duplikat Katalog sebagai halaman khusus di /fragrancelibrary:
              daftar yang SAMA dengan Katalog (publicPerfumes — sinkron
              otomatis), kartu tanpa jalan ke Detail, tombol beli afiliasi
              hanya bila ada tautan asli. Berdiri sendiri: tanpa tab bar /
              header / footer (disembunyikan App.tsx untuk view ini) dan
              tanpa tautan masuk dari dalam aplikasi — hanya URL langsung. */}
          {view === 'fragranceLibrary' && (
            <React.Suspense fallback={
              <div className="h-65 flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <FragranceLibraryView
              perfumes={publicPerfumes}
              affiliateLinks={affiliateLinks}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              locale={locale}
            />
            </React.Suspense>
          )}

          {/* ══════════════ 2B. DISCOVER (DES 2026 — HUB PENEMUAN) ══════════════ */}
          {/* Tab ke-4 menggantikan Katalog: 4 kartu ke layar yang sudah ada
              (Kurator, Finder, Try it First, Wishlist). Layar tingkat atas —
              tab bar tampil seperti di Home/Pustaka/Jurnal. */}
          {view === 'discover' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <DiscoverView
              locale={locale}
              onOpenCard={(target) => setView(target)}
            />
            </React.Suspense>
          )}

          {/* ══════════════ 3. PRODUCT DETAIL VIEW (PHASE 2 CORE) ══════════════ */}
          {view === 'detail' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <ProductDetailView
              perfume={selectedPerfume}
              onBackToCatalog={handleBackFromDetail}
              onFilterByNote={handleFilterByNote}
              onFilterByBrand={handleFilterByBrand}
              onFilterByFamily={handleFilterByFamily}
              isWishlisted={wishlistIds.includes(selectedPerfume.id)}
              onToggleWishlist={() => handleToggleWishlist(selectedPerfume.id)}
              isCompared={compareIds.includes(selectedPerfume.id)}
              onToggleCompare={() => handleToggleCompare(selectedPerfume.id)}
              onAddBottleToLibrary={handleAddBottleToLibrary}
              allPerfumes={publicPerfumes}
              onSelectPerfume={id => {
                setSelectedPerfumeId(id);
                setView('detail');
              }}
              reviews={reviews}
              onOpenReviewModal={handleOpenReviewModal}
              onOpenStoryModal={(id) => {
                setSelectedPerfumeId(id);
                setView('diary');
              }}
              onShareCopyFailed={() => showToast(translations[locale].productDetail.linkCopyFailed)}
              onAddToBag={() => handleAddToBag(selectedPerfume.id)}
              onOpenBag={() => setView('bag')}
              locale={locale}
              onGoToFinder={() => setView('finder')}
              previewState={statePreview}
              onClearPreview={clearStatePreview}
            />
            </React.Suspense>
          )}

          {/* ══════════════ 4. COMPARE VIEW (PHASE 2 CORE) ══════════════ */}
          {view === 'compare' && (
            <CompareView
              perfumes={publicPerfumes}
              compareIds={compareIds}
              onRemoveFromCompare={id => handleToggleCompare(id)}
              onOpenCatalogToAdd={() => setView('catalog')}
              onSelectPerfume={id => {
                setSelectedPerfumeId(id);
                setView('detail');
              }}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              locale={locale}
            />
          )}

          {/* ══════════════ 5. LIBRARY VIEW (5 Des 2026: + segmen Jurnal) ══════════════ */}
          {/* Pustaka + Jurnal satu layar: view 'library' → segmen Lemari,
              view 'diary' (/journal) → segmen Jurnal. Ganti segmen = ganti
              view, jadi URL, Back/Forward, dan kembali-dari-Detail ikut
              benar tanpa state segmen terpisah. */}
          {(view === 'library' || view === 'diary') && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <LibraryView
              barsHidden={barsHidden}
              bottles={bottles}
              wearLogs={wearLogs}
              perfumes={allActivePerfumes}
              onLogWear={handleLogWear}
              onOpenLogWearDetail={() => {
                setWearDetailInitialBottleId(undefined);
                setIsLogWearDetailOpen(true);
              }}
              onSelectPerfume={(id) => {
                setSelectedPerfumeId(id);
                setView('detail');
              }}
              onAddBottle={handleAddBottle}
              addRequest={libraryAddRequest}
              onAddRequestHandled={() => setLibraryAddRequest(0)}
              onUpdateBottle={handleUpdateBottle}
              onDeleteBottle={handleDeleteBottle}
              onNavigateToDiary={() => setView('diary')}
              onNavigateToCatalog={() => setView('catalog')}
              onNavigateToDiscover={() => setView('discover')}
              segment={view === 'diary' ? 'jurnal' : 'lemari'}
              onSegmentChange={(seg) => setView(seg === 'jurnal' ? 'diary' : 'library')}
              diaryContent={(
                <ScentDiaryView
                  bottles={bottles}
                  perfumes={allActivePerfumes}
                  wearLogs={wearLogs}
                  stories={scentStories}
                  reviews={reviews}
                  onLogWearDetail={handleLogWearDetail}
                  onDeleteWearLog={handleDeleteWearLog}
                  onSaveStory={handleSaveStory}
                  onDeleteStory={handleDeleteStory}
                  onOpenReviewModal={handleOpenReviewModal}
                  onSelectPerfume={(id) => {
                    setSelectedPerfumeId(id);
                    setView('detail');
                  }}
                  onNavigateToLibrary={() => setView('library')}
                  currentUserId={user?.uid}
                  currentUserName={user?.nickname}
                  locale={locale}
                  previewState={statePreview}
                  onClearPreview={clearStatePreview}
                  sharedByStoryId={sharedByStoryId}
                  profileVisibility={profileVisibility}
                  onShareStory={handleShareStory}
                  onRevokeShare={handleRevokeShare}
                  onCopyShareLink={handleCopyShareLink}
                />
              )}
              locale={locale}
              previewState={statePreview}
              onClearPreview={clearStatePreview}
            />
            </React.Suspense>
          )}

          {/* ══════════════ 5A. WISHLIST (FASE N5 — E1–E2 + P3) ══════════════ */}
          {view === 'wishlist' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <WishlistView
              wishlistIds={wishlistIds}
              perfumes={allActivePerfumes}
              onRemoveWishlist={handleRemoveWishlist}
              onSelectPerfume={(id) => {
                setSelectedPerfumeId(id);
                setView('detail');
              }}
              onNavigateToCatalog={() => setView('catalog')}
              onNavigateToLibrary={() => setView('library')}
              onAddBottleToLibrary={handleAddWishlistBottleToLibrary}
              locale={locale}
            />
            </React.Suspense>
          )}

          {/* ══════════════ 5B. TANYA KURATOR (FASE N8 — G10 + P5) ══════════════ */}
          {view === 'curator' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <CuratorView
              locale={locale}
              onBack={() => setView('home')}
              onNavigateToFinder={() => setView('finder')}
              onSelectPerfume={(id) => {
                setSelectedPerfumeId(id);
                setView('detail');
              }}
            />
            </React.Suspense>
          )}

          {/* ══════════════ 5D. PROFILE / SETTINGS / BAHASA (FASE N6 — G1, G2, G7, G8, G12, G13, G15, G16 + P1, P10, P12, P13) ══════════════ */}
          {view === 'profile' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <ProfileView
              user={user}
              isDemoMode={isDemoMode}
              username={isDemoMode ? demoUsername : user?.username}
              wearLogs={wearLogs}
              visibility={profileVisibility}
              onNavigateToEditProfile={() => setView('editProfile')}
              onNavigateToOrders={() => setView('orders')}
              onNavigateToScentDna={() => setView('scentDna')}
              onNavigateToSettings={() => setView('settings')}
              onNavigateToInbox={() => setView('inbox')}
              onNavigateToMembership={() => setView('membership')}
              onNavigateToVisibility={() => setView('visibility')}
              onNavigateToAbout={() => setView('about')}
              onOpenAboutSenstoria={() => goLegal('terms')}
              onOpenPrivacy={() => goLegal('privacy')}
              onOpenTerms={() => goLegal('terms')}
              onOpenAffiliate={() => goLegal('affiliate')}
              onOpenDataRights={() => handleOpenLegalModal('data_rights')}
              onOpenContact={() => handleOpenLegalModal('contact')}
              onSignIn={() => goAuth('signin')}
              locale={locale}
            />
            </React.Suspense>
          )}

          {view === 'editProfile' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <EditProfileView
              key={isDemoMode ? 'demo' : user?.uid ?? 'guest'}
              user={user}
              isDemoMode={isDemoMode}
              username={isDemoMode ? demoUsername : user?.username}
              onCheckUsername={checkUsername}
              onSaveUsername={value => updateUsername(value, locale)}
              onSaveName={handleSaveProfileName}
              onBack={() => setView('profile')}
              onSignIn={() => goAuth('signin')}
              onToast={showToast}
              locale={locale}
            />
            </React.Suspense>
          )}

          {view === 'settings' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <SettingsView
              user={user}
              languageLabel={languageLabel(locale)}
              visibilityLabel={visibilityLabel}
              onChangePassword={handleChangePassword}
              onNavigateToLanguage={() => setView('language')}
              onNavigateToVisibility={() => setView('visibility')}
              onNavigateToNotifications={() => setView('notifications')}
              onNavigateToAbout={() => setView('about')}
              onOpenPrivacy={() => goLegal('privacy')}
              onOpenDataRights={() => handleOpenLegalModal('data_rights')}
              onSignOut={handleSignOutFromSettings}
              onBack={() => setView('profile')}
              onSignIn={() => goAuth('signin')}
              locale={locale}
            />
            </React.Suspense>
          )}

          {view === 'language' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <LanguageView
              locale={locale}
              onSelectLocale={setLocale}
              onDone={() => setView('settings')}
            />
            </React.Suspense>
          )}

          {view === 'inbox' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <InboxView
              onBack={() => setView('profile')}
              onNavigateToCatalog={() => setView('catalog')}
              onNavigateToOrders={() => setView('orders')}
              orders={userOrders}
              locale={locale}
            />
            </React.Suspense>
          )}

          {view === 'notifications' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <NotificationsView
              onBack={() => setView('settings')}
              onToast={showToast}
              locale={locale}
            />
            </React.Suspense>
          )}

          {view === 'visibility' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <VisibilityView
              onVisibilityChange={setProfileVisibility}
              onBack={() => setView('settings')}
              onToast={showToast}
              locale={locale}
            />
            </React.Suspense>
          )}

          {view === 'about' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <AboutView
              onBack={() => setView('settings')}
              locale={locale}
            />
            </React.Suspense>
          )}

          {view === 'membership' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <MembershipView
              user={user}
              onBack={() => setView('profile')}
              onSignIn={() => goAuth('signin')}
              locale={locale}
            />
            </React.Suspense>
          )}

          {view === 'orders' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <OrdersView
              user={user}
              orders={userOrders}
              ordersLoaded={userOrdersLoaded}
              onBack={() => setView('profile')}
              onNavigateToCatalog={() => setView('catalog')}
              onSignIn={() => goAuth('signin')}
              onCancelOrder={handleCancelOrder}
              onPayOrder={handlePayOrder}
              locale={locale}
            />
            </React.Suspense>
          )}

          {view === 'scentDna' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <ScentDnaScreen
              familyBreakdown={homeScentDna.familyBreakdown}
              perfumesCount={profilePerfumesCount}
              topNotes={rankedTopNotes}
              publishedCount={publicPerfumes.length}
              dominantLongevity={dnaDominants.longevity}
              dominantGender={dnaDominants.gender}
              onBack={() => setView('profile')}
              onNavigateToCatalog={() => setView('catalog')}
              locale={locale}
            />
            </React.Suspense>
          )}

          {/* ══════════ FASE N13 (P11): HALAMAN PUBLIK /s/<token> ══════════ */}
          {/* Tanpa akun, tanpa chrome aplikasi (header/tab bar/footer
              disembunyikan untuk view ini). Token tidak dikenal/dicabut
              ditangani komponennya sendiri dengan halaman jujur. */}
          {view === 'sharedStory' && sharedStoryToken && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
              <SharedStoryView
                token={sharedStoryToken}
                locale={locale}
                onBackHome={handleSharedStoryBackHome}
              />
            </React.Suspense>
          )}

          {/* ══════════════ 5C. TRY IT FIRST VIEW (COBA DULU) ══════════════ */}
          {view === 'tryItFirst' && (
            <TryItFirstView
              locale={locale}
              onSelectPerfume={(id) => {
                setSelectedPerfumeId(id);
                setView('detail');
              }}
              cart={decantCart}
              onOpenCart={() => setView('cart')}
              onAddToCart={handleAddToDecantCart}
              onRemoveFromCart={handleRemoveFromDecantCart}
              previewState={statePreview}
              onClearPreview={clearStatePreview}
            />
          )}

          {/* ══════════ FASE N9 (P4): KERANJANG DECANT ══════════ */}
          {view === 'cart' && (
            <DecantCartView
              locale={locale}
              cart={decantCart}
              onBack={() => setView('tryItFirst')}
              onExploreTryItFirst={() => setView('tryItFirst')}
              onSetQuantity={handleSetDecantCartQuantity}
              onRemove={handleRemoveFromDecantCart}
            />
          )}

          {/* ══════════ FASE N12 (gerbang S3): BAG + CHECKOUT ══════════ */}
          {view === 'bag' && (
            <BagView
              locale={locale}
              bag={salesBag}
              promo={salesPromo}
              promoError={promoError}
              onApplyPromo={handleApplyPromo}
              onRemovePromo={handleRemovePromo}
              deliveryCourier={deliveryCourier}
              deliveryMethod={deliveryMethod}
              postalCode={postalCode}
              shippingQuote={shippingQuote}
              shippingConfigured={shippingConfigured}
              onSaveDelivery={handleSaveDelivery}
              onBack={() => setView('catalog')}
              onExploreCatalog={() => setView('catalog')}
              onSetQuantity={handleSetBagQuantity}
              onRemove={handleRemoveFromBag}
              onCheckout={() => { setPlacedOrder(null); setView('checkout'); }}
            />
          )}

          {view === 'checkout' && (
            <CheckoutView
              locale={locale}
              user={user}
              bag={salesBag}
              promo={salesPromo}
              promoError={promoError}
              onApplyPromo={handleApplyPromo}
              onRemovePromo={handleRemovePromo}
              deliveryCourier={deliveryCourier}
              deliveryMethod={deliveryMethod}
              postalCode={postalCode}
              shippingQuote={shippingQuote}
              midtransConfigured={midtransConfigured}
              shippingConfigured={shippingConfigured}
              placedOrder={placedOrder}
              onBack={() => { setPlacedOrder(null); setView('bag'); }}
              onSignIn={() => goAuth('signin')}
              onViewOrders={() => { setPlacedOrder(null); setView('orders'); }}
              onPlaceOrder={handlePlaceOrder}
            />
          )}

          {/* ══════════════ 6. SCENT FINDER VIEW (Phase 5) ══════════════ */}
          {view === 'finder' && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <ScentFinderView
              perfumes={publicPerfumes}
              ownedPerfumeIds={ownedPerfumeIds}
              wishlistIds={wishlistIds}
              compareIds={compareIds}
              onToggleWishlist={handleToggleWishlist}
              onToggleCompare={handleToggleCompare}
              onSelectPerfume={id => {
                setSelectedPerfumeId(id);
                setView('detail');
              }}
              locale={locale}
              onToast={showToast}
              userName={user?.nickname}
              onResultsChange={setFinderShowingResults}
              onNavigateToCurator={() => setView('curator')}
              previewState={statePreview}
              onClearPreview={clearStatePreview}
            />
            </React.Suspense>
          )}

          {/* ══════════════ 7. ADMIN DASHBOARD VIEW (ADM-01 to ADM-10) ══════════════ */}
          {view === 'admin' && isLoading && (
            <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
              {translations[locale].common.loading}
            </div>
          )}
          {view === 'admin' && !isLoading && user?.isAdmin && (
            <React.Suspense fallback={
              <div className="h-[260px] flex items-center justify-center font-mono text-xs text-secondary">
                {translations[locale].common.loading}
              </div>
            }>
            <AdminDashboardView
              perfumes={adminCatalogDocs}
              onAddPerfume={handleAddCatalogPerfume}
              onUpdatePerfume={handleUpdateCatalogPerfume}
              onDeletePerfume={handleDeleteCatalogPerfume}
              onPublishPerfume={handlePublishCatalogPerfume}
              onUnpublishPerfume={handleUnpublishCatalogPerfume}
              catalogSource={catalogSource}
              catalogMigratedCount={catalogMigration.migrated}
              catalogSeedTotal={catalogMigration.total}
              catalogDeletedCount={catalogDeletedCount}
              reviews={reviews}
              onApproveReview={handleApproveReview}
              onRejectReview={handleRejectReview}
              onDeleteReview={handleDeleteReview}
              adminClicks={adminClicks}
              adminClicksLoaded={adminClicksLoaded}
              adminClicksError={adminClicksError}
              onRefreshClicks={fetchAdminClicks}
              featureFlags={allFeatureFlags}
              adminEmail={user?.email}
              locale={locale}
              onCloseAdmin={() => setView('home')}
              onSelectPerfume={(id) => {
                setSelectedPerfumeId(id);
                setView('detail');
              }}
            />
            </React.Suspense>
          )}

          {view === 'admin' && !isLoading && !user?.isAdmin && (
            <div className="border border-hairline bg-surface p-8 space-y-3" role="alert">
              <p className="font-display text-[22px] text-ink">
                {translations[locale].app.halamanIniHanyaUntukAdmin}
              </p>
              <p className="text-[14px] text-secondary">
                {translations[locale].app.kamuTidakMemilikiAksesAdminKembaliKe}
              </p>
              <button
                type="button"
                onClick={() => setView('home')}
                className="min-h-[44px] px-5 bg-bar text-paper text-[14px] font-medium rounded-full"
              >
                {translations[locale].app.kembaliKeBeranda}
              </button>
            </div>
          )}

          </div>
        </main>

        {/* ── FOOTER DIHAPUS (Des 2026, perintah founder 5 Des 2026) ──
            Footer aplikasi (logo + tautan About/Privacy/Terms/Affiliate/
            Data Rights/Contact + integrity statement) dipindah ke layar
            Profil (ProfileView, seksi "Informasi & Legal") — footer di
            sini dihapus seluruhnya. Fase N13 (P11) tetap berlaku:
            halaman publik /s/<token> dan /admin memang tanpa footer. */}

        {/* ── PERSISTENT COMPARE TRAY (CMP-01) ── */}
        {/* Fragrance Library: tray disembunyikan — tombol "Bandingkan"-nya
            adalah navigasi ke halaman lain, dan halaman ini tidak punya
            jalan keluar ke halaman Senstoria mana pun. (compareIds juga
            tidak bisa tumbuh di sana: toggle Compare disembunyikan dan
            handler-nya no-op.) */}
        {view !== 'fragranceLibrary' && (
        <CompareTray
          comparePerfumes={comparePerfumes}
          onRemove={id => handleToggleCompare(id)}
          onClear={() => {
            setCompareIds([]);
            showToast(translations[locale].app.ruangKomparasiDikosongkan);
          }}
          onOpenCompare={() => setView('compare')}
          locale={locale}
        />
        )}

        {/* ── GLOBAL UNDO TOAST (C3, BR-02) — Fase N11: durasi 2.200 ms,
            exit fade, role="status", tombol tutup, hover-pause,
            swipe-to-dismiss, posisi naik di atas CompareTray (I-05).
            Host selalu di DOM supaya screen reader mengumumkannya. ── */}
        <div
          role="status"
          aria-live="polite"
          className={`vt-toast pointer-events-none fixed z-50 right-6 max-w-md ${comparePerfumes.length > 0 ? 'bottom-[calc(168px+env(safe-area-inset-bottom,0px))]' : 'bottom-[calc(88px+env(safe-area-inset-bottom,0px))]'} lg:bottom-20`}
        >
          {toastMessage && (
            <div
              ref={toastCardRef}
              className={`pointer-events-auto bg-bar text-paper px-5 py-3.5 border border-border rounded-card flex items-center justify-between gap-4 text-xs shadow-sheet ${toastExiting ? 'animate-toast-exit' : 'animate-toast-enter'}`}
              style={{ touchAction: 'pan-y' }}
              onPointerDown={handleToastPointerDown}
              onPointerMove={handleToastPointerMove}
              onPointerUp={handleToastPointerUp}
              onPointerCancel={handleToastPointerUp}
              onClickCapture={handleToastClickCapture}
              onMouseEnter={pauseToast}
              onMouseLeave={resumeToast}
              onFocus={pauseToast}
              onBlur={resumeToast}
            >
              <span>{toastMessage}</span>
              <div className="flex items-center gap-3 shrink-0">
                {toastExtraAction && (
                  <button
                    type="button"
                    onClick={() => {
                      toastExtraAction();
                      hideToastNow();
                    }}
                    className="text-paper underline hover:text-paper text-xs cursor-pointer font-medium"
                  >
                    {toastExtraLabel || (translations[locale].app.rincian)}
                  </button>
                )}
                {undoAction && (
                  <button
                    type="button"
                    onClick={() => {
                      undoAction();
                      hideToastNow();
                    }}
                    className="bg-paper text-ink px-3 py-1 text-xs font-bold hover:bg-surface transition shrink-0 active:scale-[0.97] cursor-pointer"
                  >
                    {t.toast.undo}
                  </button>
                )}
                <button
                  type="button"
                  onClick={dismissToast}
                  aria-label={translations[locale].common.closeDialog}
                  className="min-h-[44px] min-w-[44px] p-2 -m-2 flex items-center justify-center text-paper hover:opacity-80 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── DELETE BOTTLE CONFIRMATION (Sprint 2: no one-click delete) ── */}
        <BottomSheetOrModal
          isOpen={pendingDeleteBottleId !== null}
          onClose={() => setPendingDeleteBottleId(null)}
          locale={locale}
          title={translations[locale].app.hapusBotolJudul}
          subtitle={(() => {
            // Tahap 2 (§4): konfirmasi destruktif menyebut nama objeknya.
            const bottle = bottles.find(b => b.id === pendingDeleteBottleId);
            const perfume = bottle
              ? allActivePerfumes.find(p => p.id === bottle.perfume_id)
              : undefined;
            return perfume
              ? fmt(translations[locale].app.hapusBotolIsiNama, `${perfume.brand} ${perfume.name}`)
              : translations[locale].app.hapusBotolIsi;
          })()}
          maxWidth="max-w-md"
        >
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPendingDeleteBottleId(null)}
              className="min-h-[44px] flex-1 border border-bar py-2 text-sm font-medium"
            >
              {translations[locale].app.hapusBotolBatal}
            </button>
            <button
              type="button"
              onClick={() => { void confirmDeleteBottle(); }}
              className="min-h-[44px] flex-1 bg-bar py-2 text-sm font-medium text-paper rounded-full"
            >
              {translations[locale].app.hapusBotolYa}
            </button>
          </div>
        </BottomSheetOrModal>



        {/* ── MULTI-CRITERIA REVIEW MODAL (Phase 4) ── */}
        <ReviewModal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          perfumes={allActivePerfumes}
          initialPerfumeId={reviewPerfumeIdTarget}
          userName={user?.nickname || translations[locale].app.defaultMemberName}
          userId={user?.uid || 'usr_senstoria'}
          onSubmitReview={handleSubmitReview}
          locale={locale}
        />

        {/* ── LEGAL & UU PDP COMPLIANCE CENTER MODAL (Phase 8 Hardening) ── */}
        <LegalModal
          isOpen={isLegalModalOpen}
          initialTab={legalModalTab}
          onClose={() => setIsLegalModalOpen(false)}
          locale={locale}
          userEmail={user?.email}
          isSignedIn={!!user}
          onExportServerData={async () => {
            if (!db || !user) return null;
            return fetchServerExportData(db, user.uid);
          }}
          onDeleteAccountData={async (): Promise<DeleteOutcome | null> => {
            // Sprint 7 (UU PDP Pasal 8): real server deletion, not the old
            // localStorage-only wipe. Order matters: server docs first
            // (throws on failure → modal shows deletionError, local data
            // untouched), then Auth deletion (classified, never throws),
            // then local state. A null return means the signed-out
            // local-only path.
            if (!user) {
              localStorage.clear();
              setBottles([]);
              setWearLogs([]);
              setScentStories([]);
              setReviews([]);
              return null;
            }
            let serverDocsDeleted = 0;
            if (db) {
              serverDocsDeleted = await deleteAllUserServerData(db, user.uid);
            }
            const authOutcome = auth
              ? await deleteAuthAccount(auth)
              : { serverDocsDeleted: 0, authDeleted: false, needsRelogin: false };
            localStorage.clear();
            setBottles([]);
            setWearLogs([]);
            setScentStories([]);
            setReviews([]);
            return { ...authOutcome, serverDocsDeleted };
          }}
        />

        {/* ── BUY / REPURCHASE OPTIONS BOTTOM SHEET ── */}
        <BuyOptionsSheet
          isOpen={Boolean(buyPerfume)}
          onClose={() => setBuyPerfume(null)}
          perfume={buyPerfume}
          locale={locale}
          onAddToBag={(p) => handleAddToBag(p.id)}
        />

        {/* ── LOG WEAR DETAIL BOTTOM SHEET ── */}
        <LogWearDetailSheet
          isOpen={isLogWearDetailOpen}
          onClose={() => setIsLogWearDetailOpen(false)}
          onOpenLibrary={() => {
            setIsLogWearDetailOpen(false);
            setView('library');
          }}
          bottles={bottles}
          perfumes={allActivePerfumes}
          initialBottleId={wearDetailInitialBottleId}
          onSaveWearDetail={handleLogWearDetail}
          locale={locale}
        />

        {/* ── MOMEN STREAK SETELAH CATAT SEMPROT (Opsi C, Tahap 3) ──
            Hanya tampil saat log yang berhasil adalah log terhitung
            pertama hari ini; menggantikan toast konfirmasi log itu. */}
        <StreakMomentSheet
          moment={streakMoment?.moment ?? null}
          onClose={() => setStreakMoment(null)}
          locale={locale}
          onUndo={streakMoment?.onUndo}
          onAddDetail={streakMoment?.onAddDetail}
        />

        {/* ── THUMB-ZONE FLOATING ACTION BUTTON: DIHAPUS (Tahap 0, 26 Nov 2026, D-5) ──
            FAB "Catat Semprot" menutupi konten saat scroll (B-03: menutupi
            CTA Finder di Beranda dan label seksi di Pustaka/Jurnal).
            Penggantinya: tombol utama di baris CTA hero Beranda (di atas)
            dan aksi di header Pustaka (prop onOpenLogWearDetail di bawah)
            — keduanya membuka LogWearDetailSheet yang sama persis. Jangan
            menghidupkan kembali FAB tanpa keputusan founder. */}

        {showTabBar && (
          <nav
            className={`vt-tabbar fixed inset-x-0 bottom-[calc(12px+env(safe-area-inset-bottom,0px))] z-40 mx-auto flex h-[60px] w-[88%] items-stretch rounded-[30px] bg-ink p-1.5 shadow-sheet lg:hidden ${barsHidden ? 'chrome-hidden-tabbar' : 'chrome-anim'}`}
            aria-label={t.app.mainNavAria}
          >
            {/* Daftar tab dari discoverNav.ts NAV_TABS — Katalog keluar
                (sudah ada di Home), Jurnal pindah ke dalam Pustaka
                (5 Des 2026): tab Pustaka aktif juga saat view 'diary'
                (/journal), karena layarnya memang Pustaka. */}
            {NAV_TABS.map(({ view: tab, href }) => {
              const Icon = TAB_ICONS[tab];
              const active = view === tab || (tab === 'library' && view === 'diary');
              return (
                <a
                  key={tab}
                  href={href}
                  onClick={e => goViewLink(tab, e)}
                  aria-label={t.nav[tab]}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full focus-visible:outline-2 focus-visible:-outline-offset-3 ${active
                    ? 'basis-[30%] shrink-0 bg-paper font-bold text-ink'
                    : 'flex-1 text-paper/90'}`}
                >
                  <Icon
                    aria-hidden="true"
                    className={`size-5 shrink-0 ${active ? (tab === 'discover' ? 'fill-none stroke-[2.5]' : 'fill-current stroke-[2.5]') : 'stroke-[1.75]'}`}
                  />
                  {active && <span className="text-xs whitespace-nowrap">{t.nav[tab]}</span>}
                </a>
              );
            })}
          </nav>
        )}

        {/* Fase N7 (P2): gerbang onboarding first-run — overlay layar
            penuh di atas shell (header/tab bar tertutup; z-70 di atas
            toast z-50). Bukan rute URL. */}
        {showOnboarding && (
          <OnboardingView locale={locale} invitedBy={invitedBy} onFinish={finishOnboarding} onGoAuth={handleOnboardingGoAuth} />
        )}

        {/* Fase N7 (A12): layar konfirmasi masuk setelah sign-in. */}
        {signedInOverlay && (
          <SignedInView locale={locale} name={signedInOverlay.name} onContinue={handleSignedInContinue} />
        )}

      </div>
    </div>
  );
}
