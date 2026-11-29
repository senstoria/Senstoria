import React, { useState, useMemo, useEffect } from 'react';
import { 
  Heart,
  CircleCheckBig,
  ThumbsUp,
  Droplet, 
  Sparkles, 
  Plus, 
  ExternalLink, 
  Trash2, 
  Edit3, 
  Check, 
  AlertTriangle, 
  Search, 
  Archive, 
  X,
  Layers,
  ChevronRight,
  Sun,
  Wind,
  Clock,
  Info,
  RotateCcw,
  BookOpen,
  Compass,
  Star
} from 'lucide-react';
import { 
  BottleState, 
  calculateRemainingPercentage, 
  isLowBottle, 
  computeCollectionSummary, 
  computeScentDna,
  computeSharedBottleStats,
  WearState,
  ScentStoryState,
  ReviewState
} from '../lib/derivedCalculations.ts';
import { SeedPerfume, SEED_PERFUMES } from '../data/seedPerfumes.ts';
import { Locale, formatCurrency, translations, fmt } from '../lib/i18n.ts';
import { 
  ScentDnaVisualisation, 
  countProfilePerfumes, 
  extractRankedTopNotes 
} from './ScentDnaVisualisation.tsx';

import { usePrefersReducedMotion } from '../lib/motion.ts';
import type { StatePreview } from '../lib/statePreview.ts';
import { useDelayedFlag } from '../lib/statePreview.ts';
import { ViewEmptyResults, ViewError, ViewSkeleton } from './StateViews.tsx';
import { BottomSheetOrModal } from './BottomSheetOrModal.tsx';
import { EmptyState } from './EmptyState.tsx';
import { Bottle } from './Bottle.tsx';

// Library shelves are single-active buttons, not stacked sections and
// not hash anchors: only the pressed shelf renders. Scent DNA Analysis
// is a separate section at the very bottom, not a peer shelf button.
// WaitlistLoadingIcon (founder correction 15, 1 Nov 2026): the Waitlist
// shelf symbol as a "loading" icon — a segmented (dashed) ring, like a
// spinner, drawn as inline SVG (the snapshot push path rejects binary
// files, so no PNG is ever uploaded). It replaces the monochrome open
// arc from PR #38. The ring is NOT monochrome currentColor and NOT the
// orange gradient from the first PR #38 version: it carries its own
// two-colour gradient, black → white, via two stops:
//   0% #000000 (black) · 100% #FFFFFF (white)
// (dulu tiga stop abu-abu — dihapus 27 Nov 2026, dua warna saja).
// The segments come from stroke-dasharray on the ring (dash 8, gap 5).
// The icon is static, not animated: it is a shelf symbol, not a live
// loading state, so no spin animation is attached. Honest limit,
// documented, not worked around: on the ACTIVE shelf button the
// background is dark (bg-bar), so the black (#000000) segment of the
// gradient is low-contrast there — that is a consequence of the
// requested black/white gradient, not a render error, and the active
// button colour is deliberately NOT changed to hide it. The button
// keeps its text label, so the icon stays aria-hidden and the shelf
// remains keyboard-accessible by its label. The Admin waitlist tab
// (ShoppingBag icon) is a different icon and is NOT changed here.
const WaitlistLoadingIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="waitlist-loading-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#000000" />
        <stop offset="100%" stopColor="#FFFFFF" />
      </linearGradient>
    </defs>
    <circle
      cx="12"
      cy="12"
      r="8.5"
      stroke="url(#waitlist-loading-gradient)"
      strokeWidth="4"
      strokeLinecap="round"
      strokeDasharray="8 5"
    />
  </svg>
);
export type ShelfTab = 'wearing' | 'wishlist' | 'waitlist' | 'favorites' | 'memories';

// Manual cover photo (work 6/32): downscale a chosen image to a small JPEG
// data URL so it fits the same localStorage record as the manual perfume
// (a raw phone photo would blow the ~5 MB localStorage quota). No server
// upload is involved: the repo has no Firebase Storage upload path and
// manual perfumes are device-local only.
const downscaleImageFile = (file: File): Promise<string> => new Promise((resolve, reject) => {
  if (!file.type.startsWith('image/')) {
    reject(new Error('not an image'));
    return;
  }
  const objectUrl = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(objectUrl);
    const maxSide = 640;
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('no canvas context'));
      return;
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    resolve(canvas.toDataURL('image/jpeg', 0.82));
  };
  img.onerror = () => {
    URL.revokeObjectURL(objectUrl);
    reject(new Error('image load failed'));
  };
  img.src = objectUrl;
});

// Renders a manual perfume's cover photo when one was uploaded, otherwise
// the standard bottle illustration. Cover photos exist only on manual
// perfumes, never on canonical catalog rows.
const CoverVisual: React.FC<{
  // Only the fields the visual needs: shelf fallbacks for missing perfumes
  // are partial literals, not full SeedPerfume rows.
  perfume: Pick<SeedPerfume, 'id' | 'name' | 'brand' | 'concentration' | 'cover_image_data_url'>;
  size: 'sm' | 'md';
  showFill?: boolean;
  fillPercentage?: number;
  alt: string;
}> = ({ perfume, size, showFill, fillPercentage, alt }) => {
  if (perfume.cover_image_data_url) {
    return (
      <img
        src={perfume.cover_image_data_url}
        alt={alt}
        className="h-full w-full object-cover"
      />
    );
  }
  return (
    <Bottle
      fragranceId={perfume.id}
      name={perfume.name}
      brand={perfume.brand}
      concentrationLabel={size === 'md' ? perfume.concentration : undefined}
      size={size}
      showFill={showFill ?? false}
      fillPercentage={fillPercentage}
    />
  );
};

interface LibraryViewProps {
  bottles: BottleState[];
  wishlistIds: string[];
  perfumes: SeedPerfume[];
  onLogWear: (bottleId: string) => void;
  // Tahap 0 (26 Nov 2026, D-5): membuka sheet Catat Semprot tanpa botol
  // yang dipilih lebih dulu — pengganti FAB yang dihapus. Opsional agar
  // LibraryView tetap bisa dipakai tanpa aksi ini.
  onOpenLogWearDetail?: () => void;
  onSelectPerfume: (id: string) => void;
  onOpenTryItFirst: (id: string) => void;
  // Perfume ids the user already owns (non-deleted bottle records). Try it
  // First is hidden for these even on the wishlist tab, where a perfume can
  // be both wishlisted and owned: an owned perfume needs no sample try.
  ownedPerfumeIds: string[];
  onAddBottle: (bottleData: Omit<BottleState, 'id'>, customPerfume?: Partial<SeedPerfume>) => void;
  // Beranda card-first (26 Nov 2026): tile "Tambah Botol" di Beranda
  // meminta Pustaka membuka modal tambah botol langsung. Counter naik
  // tiap tile ditekan; modal dibuka saat nilainya berubah (navigasi
  // biasa ke Pustaka tidak memicu ulang). Setelah dibuka, permintaan
  // dikonsumsi (onAddRequestHandled → counter kembali 0) supaya
  // mount berikutnya tidak membuka modal dari nilai yang sudah basi.
  addRequest?: number;
  onAddRequestHandled?: () => void;
  onUpdateBottle: (bottleId: string, updates: Partial<BottleState>) => void;
  onDeleteBottle: (bottleId: string) => void;
  onRemoveWishlist: (perfumeId: string) => void;
  onNavigateToDiary?: () => void;
  onNavigateToCatalog?: () => void;
  // Fase N5 (P3): rak Wishlist membuka layar Wishlist penuh (bukan tab).
  onNavigateToWishlist?: () => void;
  wearLogs?: WearState[];
  stories?: ScentStoryState[];
  reviews?: ReviewState[];
  locale: Locale;
  // Tahap 2 (§4): keadaan layar lewat `?state=…` + jalan keluarnya.
  // loading → skeleton Pustaka; error → panel ViewError; empty → data
  // dianggap kosong (EmptyState alami tiap rak); empty-filter → panel
  // hasil kosong; offline/destructive tidak berlaku di sini (hapus botol
  // dikonfirmasi App, dibuka dari `?state=destructive` di App).
  previewState?: StatePreview | null;
  onClearPreview?: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  bottles: bottlesProp,
  wishlistIds: wishlistIdsProp,
  perfumes,
  onLogWear,
  onOpenLogWearDetail,
  onSelectPerfume,
  onOpenTryItFirst,
  ownedPerfumeIds,
  onAddBottle,
  addRequest,
  onAddRequestHandled,
  onUpdateBottle,
  onDeleteBottle,
  onRemoveWishlist,
  onNavigateToDiary,
  onNavigateToCatalog,
  onNavigateToWishlist,
  wearLogs: wearLogsProp = [],
  stories = [],
  reviews = [],
  locale,
  previewState = null,
  onClearPreview,
}) => {
  const t = translations[locale];
  // Tahap 2 (§4): `?state=empty` — lemari kosong: data diperlakukan
  // sebagai kosong, sehingga EmptyState alami tiap rak yang tampil.
  const bottles = previewState === 'empty' ? [] : bottlesProp;
  const wishlistIds = previewState === 'empty' ? [] : wishlistIdsProp;
  const wearLogs = previewState === 'empty' ? [] : wearLogsProp;
  // Tahap 2 (§4): skeleton baru muncul bila loading melebihi ~300ms.
  const showLoadingSkeleton = useDelayedFlag(previewState === 'loading');
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addMode, setAddMode] = useState<'catalog' | 'custom'>('catalog');
  // Beranda card-first: buka modal tambah botol saat tile Beranda
  // memintanya (addRequest > 0). Permintaan dikonsumsi lewat
  // onAddRequestHandled supaya mount berikutnya tidak membuka modal
  // dari nilai yang sudah basi. Mount biasa (addRequest 0) tidak
  // membuka apa pun.
  useEffect(() => {
    if ((addRequest ?? 0) > 0) {
      setAddMode('catalog');
      setIsAddModalOpen(true);
      onAddRequestHandled?.();
    }
  }, [addRequest]);
  const [removingWishlistId, setRemovingWishlistId] = useState<string | null>(null);
  // Single-active shelf (correction of PR #20): only the pressed shelf
  // renders. Buttons below never touch the URL/hash/history, so pressing
  // a shelf cannot navigate away from Library (see App.tsx popstate,
  // which maps unknown history states to Home).
  const [activeShelf, setActiveShelf] = useState<ShelfTab>('wearing');

  const handleRemoveWishlistWithFade = (perfumeId: string) => {
    if (prefersReducedMotion) {
      onRemoveWishlist(perfumeId);
    } else {
      setRemovingWishlistId(perfumeId);
      setTimeout(() => {
        onRemoveWishlist(perfumeId);
        setRemovingWishlistId(null);
      }, 180);
    }
  };

  // Catalog surfaces (count, add-from-catalog picker) use published rows
  // only: `perfumes` also carries draft rows and demo bottle lookups, so
  // counting or listing it here would contradict the published catalog.
  const catalogPerfumes = perfumes.filter(p => p.data_status === 'published');

  // Add bottle form states
  const [catalogSearch, setCatalogSearch] = useState('');
  const [selectedCatalogId, setSelectedCatalogId] = useState<string>(catalogPerfumes[0]?.id || '');
  const [bottleSize, setBottleSize] = useState<number>(50);
  const [bottleRemaining, setBottleRemaining] = useState<number>(50);
  const [bottleStatus, setBottleStatus] = useState<'in_use' | 'sealed'>('in_use');
  const [bottlePrice, setBottlePrice] = useState<number>(350000);
  const [bottleIsFavorite, setBottleIsFavorite] = useState<boolean>(false);

  // Custom perfume form states
  const [customBrand, setCustomBrand] = useState('');
  const [customName, setCustomName] = useState('');
  const [customConcentration, setCustomConcentration] = useState<'EDP' | 'EDT' | 'Extrait' | 'EDC'>('EDP');
  const [customFamily, setCustomFamily] = useState('Woody');
  const [customTopNotes, setCustomTopNotes] = useState('');
  // Manual cover photo (work 6/32): downscaled data URL + processing error.
  // Reset on save together with the other manual fields below.
  const [customCoverDataUrl, setCustomCoverDataUrl] = useState<string | null>(null);
  const [customCoverError, setCustomCoverError] = useState(false);

  // Edit bottle modal state
  const [editingBottle, setEditingBottle] = useState<BottleState | null>(null);
  const [editRemainingMl, setEditRemainingMl] = useState<number>(0);
  const [editIsFavorite, setEditIsFavorite] = useState<boolean>(false);

  // Derived Single Source of Truth
  const summary = computeCollectionSummary(bottles);
  const sharedBottleStats = useMemo(() => computeSharedBottleStats(bottles, perfumes, wearLogs), [bottles, perfumes, wearLogs]);
  const scentDna = sharedBottleStats.scentDna;
  const profilePerfumesCount = useMemo(() => countProfilePerfumes(bottles), [bottles]);
  const rankedTopNotes = useMemo(() => extractRankedTopNotes(bottles, perfumes, 8), [bottles, perfumes]);

  // Active Shelves filtering
  const currentlyWearingBottles = bottles.filter(b => !b.deleted_at && (b.status === 'in_use' || b.status === 'sealed'));
  const favoriteBottles = bottles.filter(b => !b.deleted_at && b.is_favorite && b.status !== 'finished');
  const memoryBottles = bottles.filter(b => !b.deleted_at && b.status === 'finished');
  const wishlistPerfumes = wishlistIds
    .map(id => perfumes.find(p => p.id === id))
    .filter((p): p is SeedPerfume => Boolean(p));

  // Catalog suggestions based on user's Scent DNA. Sprint 7: an empty DNA
  // profile (dominantFamily '') recommends nothing — it must not fall
  // through to matching family-less perfumes via the '' === '' branch.
  const dnaRecommendedPerfumes = useMemo(() => {
    if (scentDna.dominantFamily === '') return [];
    const ownedIds = new Set(bottles.filter(b => !b.deleted_at).map(b => b.perfume_id));
    return perfumes
      .filter(p => !ownedIds.has(p.id))
      .filter(p => (p.primary_family || '').toLowerCase() === scentDna.dominantFamily.toLowerCase() || 
                   scentDna.topNotes.some(n => (p.top_notes + ' ' + p.heart_notes).toLowerCase().includes(n.note.toLowerCase())))
      .slice(0, 3);
  }, [bottles, perfumes, scentDna]);

  // Duplicate detection for custom perfume ("Did you mean...?")
  const detectedCatalogDuplicate = useMemo(() => {
    if (!customName.trim() || customName.length < 3) return null;
    const query = customName.toLowerCase().trim();
    return perfumes.find(p => 
      p.name.toLowerCase().includes(query) || 
      query.includes(p.name.toLowerCase()) ||
      (customBrand && p.brand.toLowerCase().includes(customBrand.toLowerCase()) && p.name.toLowerCase().includes(query))
    );
  }, [customName, customBrand, perfumes]);

  // Filter catalog selection options for Add Modal (published rows only)
  const filteredCatalogOptions = useMemo(() => {
    if (!catalogSearch.trim()) return catalogPerfumes.slice(0, 10);
    const q = catalogSearch.toLowerCase().trim();
    return catalogPerfumes.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
  }, [catalogPerfumes, catalogSearch]);

  const handleSelectCatalogPerfume = (p: SeedPerfume) => {
    setSelectedCatalogId(p.id);
    setBottleSize(p.reference_price_size_ml || 50);
    setBottleRemaining(p.reference_price_size_ml || 50);
    setBottlePrice(p.reference_price_idr || 350000);
  };

  const handleSaveAddBottle = (e: React.FormEvent) => {
    e.preventDefault();
    if (addMode === 'catalog') {
      const selectedP = catalogPerfumes.find(p => p.id === selectedCatalogId) || catalogPerfumes[0];
      onAddBottle({
        perfume_id: selectedP.id,
        status: bottleStatus,
        format: bottleSize <= 10 ? 'decant' : 'full',
        size_ml: Number(bottleSize),
        remaining_ml: Number(bottleRemaining),
        ml_per_wear: 0.5,
        price_idr: Number(bottlePrice),
        is_favorite: bottleIsFavorite
      });
    } else {
      // Manual custom perfume
      const generatedId = 'custom_' + Math.random().toString(36).substring(2, 8);
      const customPerfumeObj: Partial<SeedPerfume> = {
        id: generatedId,
        slug: `${customBrand.toLowerCase().replace(/\s+/g, '-')}-${customName.toLowerCase().replace(/\s+/g, '-')}`,
        name: customName || 'Custom Fragrance',
        brand: customBrand || 'Private / Bespoke',
        concentration: customConcentration,
        primary_family: customFamily,
        top_notes: customTopNotes || 'Citrus, Woods',
        heart_notes: 'Spices, Florals',
        base_notes: 'Musk, Amber',
        origin: 'ID',
        reference_price_idr: Number(bottlePrice),
        reference_price_size_ml: Number(bottleSize),
        heat_suitability: 4,
        ...(customCoverDataUrl ? { cover_image_data_url: customCoverDataUrl } : {})
      };

      onAddBottle({
        perfume_id: generatedId,
        status: bottleStatus,
        format: bottleSize <= 10 ? 'decant' : 'full',
        size_ml: Number(bottleSize),
        remaining_ml: Number(bottleRemaining),
        ml_per_wear: 0.5,
        price_idr: Number(bottlePrice),
        is_favorite: bottleIsFavorite
      }, customPerfumeObj);
    }

    setIsAddModalOpen(false);
    // Reset inputs
    setCatalogSearch('');
    setCustomBrand('');
    setCustomName('');
    setCustomTopNotes('');
    setCustomCoverDataUrl(null);
    setCustomCoverError(false);
  };

  const handleOpenEdit = (bottle: BottleState) => {
    setEditingBottle(bottle);
    setEditRemainingMl(bottle.remaining_ml);
    setEditIsFavorite(Boolean(bottle.is_favorite));
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBottle) return;

    const newRemaining = Number(editRemainingMl);
    const newStatus = newRemaining === 0 ? 'finished' : editingBottle.status;

    onUpdateBottle(editingBottle.id, {
      remaining_ml: newRemaining,
      is_favorite: editIsFavorite,
      status: newStatus
    });

    setEditingBottle(null);
  };

  const handleMarkAsFinished = (bottle: BottleState) => {
    onUpdateBottle(bottle.id, {
      status: 'finished',
      remaining_ml: 0
    });
  };

  // Tahap 2 (§4): keadaan lewat `?state=…`. Diletakkan setelah semua
  // hook di atas, sebelum return, supaya urutan hook tidak berubah.
  if (previewState === 'loading' && showLoadingSkeleton) {
    return <ViewSkeleton locale={locale} layout="library" />;
  }
  if (previewState === 'error') {
    return <ViewError locale={locale} onRetry={onClearPreview ?? (() => {})} />;
  }
  if (previewState === 'empty-filter') {
    return <ViewEmptyResults locale={locale} onClear={onClearPreview ?? (() => {})} />;
  }

  return (
    <div className="space-y-8">
      
      {/* ── TOP SHELF BANNER & HEADER (Standardized Pattern) ── */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
        <div className="space-y-1">
          <span className="label-caption block">
            {translations[locale].libraryView.koleksiPribadi}
          </span>
          <h2 className="font-display text-ink">
            {translations[locale].libraryView.lemariWewangianScentDna}
          </h2>
          <p className="text-[14px] leading-[20px] text-secondary font-mono">
            {summary.currentlyWearingCount} {translations[locale].libraryView.botolAktif} · {summary.favoritesCount} {translations[locale].libraryView.favorit}
          </p>
        </div>

        {/* Action: Add bottle to shelf */}
        <div className="flex flex-wrap items-center gap-2">
          {onOpenLogWearDetail && (
            <button
              type="button"
              onClick={onOpenLogWearDetail}
              className="min-h-[44px] px-4 py-2 border border-bar hover:bg-surface text-ink text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer rounded-full"
              aria-label={translations[locale].app.logWearAria}
            >
              <Droplet className="w-3.5 h-3.5" />
              <span>{translations[locale].library.logWear}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setAddMode('catalog');
              setIsAddModalOpen(true);
            }}
            className="min-h-[44px] px-4 py-2 bg-bar hover:bg-ink text-paper text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer rounded-full"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{translations[locale].libraryView.tambahBotolKeLemari}</span>
          </button>
        </div>
      </div>

      {/* Nike Fase 2: hero valuasi Pustaka — bukan lagi kartu biru;
          angka valuasi sebagai Display md Archivo tebal di atas putih;
          hitungan botol/favorit tetap di header. */}
      <div className="space-y-1">
        <span className="label-caption block">
          {translations[locale].libraryView.valuasiKoleksi}
        </span>
        <p key={summary.totalCollectionValueIdr} className="display-md text-ink animate-num-change">
          {formatCurrency(summary.totalCollectionValueIdr, locale)}
        </p>
        <p className="text-[14px] leading-[20px] text-secondary">
          {summary.currentlyWearingCount} {translations[locale].libraryView.botolAktif} · {summary.favoritesCount} {translations[locale].libraryView.favorit}
        </p>
      </div>

      {/* ── SHELF BUTTONS (single-active; buttons only, never anchors) ── */}
      <nav aria-label="Library shelves" className="sticky top-0 z-20 bg-app/95 backdrop-blur-xs py-2 border-b border-hairline flex flex-wrap desktop:flex-nowrap items-center gap-1.5 desktop:gap-2 desktop:overflow-x-auto desktop:scrollbar-none -mx-4 px-4 desktop:mx-0 desktop:px-0">
        <button
          type="button"
          onClick={() => setActiveShelf('wearing')}
          aria-pressed={activeShelf === 'wearing'}
          className={`min-h-[44px] px-2 py-2.5 text-[13px] transition font-medium flex flex-1 basis-[calc(33.333%-6px)] min-w-0 items-center justify-center gap-1.5 text-center cursor-pointer active:scale-[0.97] desktop:flex-none desktop:basis-auto desktop:whitespace-nowrap desktop:shrink-0 desktop:px-4 desktop:gap-2 desktop:text-base ${activeShelf === 'wearing'
            ? 'bg-bar text-paper'
            : 'bg-card border border-hairline text-secondary hover:border-ink hover:text-ink'
          }`}>
          <CircleCheckBig className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>{translations[locale].libraryView.shelfButtonWearing}</span>
          <span className="font-mono text-[12px] opacity-80">({currentlyWearingBottles.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveShelf('wishlist')}
          aria-pressed={activeShelf === 'wishlist'}
          className={`min-h-[44px] px-2 py-2.5 text-[13px] transition font-medium flex flex-1 basis-[calc(33.333%-6px)] min-w-0 items-center justify-center gap-1.5 text-center cursor-pointer active:scale-[0.97] desktop:flex-none desktop:basis-auto desktop:whitespace-nowrap desktop:shrink-0 desktop:px-4 desktop:gap-2 desktop:text-base ${activeShelf === 'wishlist'
            ? 'bg-bar text-paper'
            : 'bg-card border border-hairline text-secondary hover:border-ink hover:text-ink'
          }`}>
          <Heart className="w-3.5 h-3.5" />
          <span>{translations[locale].libraryView.shelfButtonWishlist}</span>
          <span className="font-mono text-[12px] opacity-80">({wishlistPerfumes.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveShelf('waitlist')}
          aria-pressed={activeShelf === 'waitlist'}
          className={`min-h-[44px] px-2 py-2.5 text-[13px] transition font-medium flex flex-1 basis-[calc(33.333%-6px)] min-w-0 items-center justify-center gap-1.5 text-center cursor-pointer active:scale-[0.97] desktop:flex-none desktop:basis-auto desktop:whitespace-nowrap desktop:shrink-0 desktop:px-4 desktop:gap-2 desktop:text-base ${activeShelf === 'waitlist'
            ? 'bg-bar text-paper'
            : 'bg-card border border-hairline text-secondary hover:border-ink hover:text-ink'
          }`}>
          <WaitlistLoadingIcon className="w-3.5 h-3.5" />
          <span>{translations[locale].libraryView.shelfButtonWaitlist}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveShelf('favorites')}
          aria-pressed={activeShelf === 'favorites'}
          className={`min-h-[44px] px-2 py-2.5 text-[13px] transition font-medium flex flex-1 basis-[calc(33.333%-6px)] min-w-0 items-center justify-center gap-1.5 text-center cursor-pointer active:scale-[0.97] desktop:flex-none desktop:basis-auto desktop:whitespace-nowrap desktop:shrink-0 desktop:px-4 desktop:gap-2 desktop:text-base ${activeShelf === 'favorites'
            ? 'bg-bar text-paper'
            : 'bg-card border border-hairline text-secondary hover:border-ink hover:text-ink'
          }`}>
          <ThumbsUp className="w-3.5 h-3.5" />
          <span>{translations[locale].libraryView.shelfButtonFavorites}</span>
          <span className="font-mono text-[12px] opacity-80">({favoriteBottles.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveShelf('memories')}
          aria-pressed={activeShelf === 'memories'}
          className={`min-h-[44px] px-2 py-2.5 text-[13px] transition font-medium flex flex-1 basis-[calc(33.333%-6px)] min-w-0 items-center justify-center gap-1.5 text-center cursor-pointer active:scale-[0.97] desktop:flex-none desktop:basis-auto desktop:whitespace-nowrap desktop:shrink-0 desktop:px-4 desktop:gap-2 desktop:text-base ${activeShelf === 'memories'
            ? 'bg-bar text-paper'
            : 'bg-card border border-hairline text-secondary hover:border-ink hover:text-ink'
          }`}>
          <Archive className="w-3.5 h-3.5" />
          <span>{translations[locale].libraryView.shelfButtonMemories}</span>
          <span className="font-mono text-[12px] opacity-80">({memoryBottles.length})</span>
        </button>
      </nav>

      {/* Single-active shelf wrapper: only the pressed shelf renders below;
          Scent DNA Analysis always renders after it, at the bottom. */}
      <div key={activeShelf} className="space-y-12 animate-screen-enter">
      {/* ══════════════ SHELF 1: SEDANG DIPAKAI (CURRENTLY WEARING) ══════════════ */}
      {activeShelf === 'wearing' && (<section id="shelf-wearing" className="space-y-6 scroll-mt-24"><div className="border-b border-hairline pb-3 flex items-baseline justify-between gap-2"><h3 className="font-display text-[24px] leading-[32px] text-ink">{translations[locale].libraryView.sedangDipakai}</h3><span className="font-mono text-[12px] text-secondary">({currentlyWearingBottles.length})</span></div>
        <div className="space-y-6">
          <div className="flex flex-wrap justify-between items-baseline gap-2">
            <p className="text-xs text-secondary">
              {translations[locale].libraryView.botolAktifYangSaatIniTersediaDiMeja}
            </p>
            {onNavigateToDiary && (
              <button
                onClick={onNavigateToDiary}
                className="text-xs text-bar hover:underline font-semibold flex items-center gap-1 shrink-0 min-h-[44px]"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{translations[locale].libraryView.bukaBukuHarianCerita}</span>
              </button>
            )}
          </div>

          {currentlyWearingBottles.length === 0 ? (
            <EmptyState
              title={t.emptyStates.libraryWearingTitle}
              body={t.emptyStates.libraryWearingBody}
              ctaLabel={t.emptyStates.libraryWearingCta}
              onCtaClick={() => onNavigateToCatalog ? onNavigateToCatalog() : setIsAddModalOpen(true)}
              iconType="shelf"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 desktop:grid-cols-4 gap-6 items-stretch">
              {currentlyWearingBottles.map((bottle, idx) => {
                const perfume = perfumes.find(p => p.id === bottle.perfume_id) || {
                  id: bottle.perfume_id,
                  name: 'Custom Fragrance',
                  brand: 'Private Perfume',
                  concentration: 'EDP' as const,
                  top_notes: 'Custom notes',
                  primary_family: 'Bespoke',
                  reference_price_idr: bottle.price_idr || 0,
                  reference_price_size_ml: bottle.size_ml
                };

                const rawPct = calculateRemainingPercentage(bottle);
                const percentage = rawPct ?? 0;
                const low = isLowBottle(bottle);

                return (
                  <div 
                    key={`shelf-\${bottle.id}`}
                    className="bg-card p-5 md:p-6 border border-hairline flex flex-col justify-between h-full space-y-5 hover:border-ink transition-colors animate-card-enter"
                    style={{ animationDelay: `${Math.min(idx, 7) * 30}ms` }}
                  >
                    {/* Top Thumbnail & Action Badges */}
                    <div className="space-y-3">
                      <div 
                        onClick={() => onSelectPerfume(perfume.id)}
                        className="h-56 bg-surface border border-hairline flex items-center justify-center relative cursor-pointer group p-4"
                      >
                        <CoverVisual
                          perfume={perfume}
                          size="md"
                          showFill={true}
                          fillPercentage={rawPct ?? undefined}
                          alt={translations[locale].libraryView.coverPhotoAlt}
                        />

                        {/* Favorite button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateBottle(bottle.id, { is_favorite: !bottle.is_favorite });
                          }}
                          className="absolute top-2 right-2 min-h-[44px] min-w-[44px] p-2 bg-card border border-hairline hover:bg-surface text-bar transition toggle-icon cursor-pointer active:scale-[0.97] flex items-center justify-center"
                          title={translations[locale].libraryView.favoriteToggleTitle}
                          aria-label={translations[locale].libraryView.saveToFavoriteAria}
                          aria-pressed={bottle.is_favorite}
                        >
                          <Heart className={`w-3.5 h-3.5 ${bottle.is_favorite ? 'fill-bar text-bar toggle-icon-on' : 'text-secondary'}`} />
                        </button>

                        {/* Calm Low Bottle Alert Tag */}
                        {low && (
                          <span className="absolute top-2 left-2 text-[12px] font-mono font-medium border border-bar bg-card text-ink px-2 py-0.5">
                            {translations[locale].libraryView.menipis20}
                          </span>
                        )}

                        <span className="absolute bottom-2 left-2 text-[12px] font-mono px-2 py-0.5 bg-card border border-hairline text-secondary">
                          {sharedBottleStats.perBottleTimesWorn[bottle.id] ?? 0}x {translations[locale].libraryView.dipakai}
                        </span>
                      </div>

                      {/* Details */}
                      <div>
                        <div className="flex justify-between items-baseline text-xs text-secondary">
                          <span className="font-semibold uppercase tracking-wider">{perfume.brand}</span>
                          {perfume.concentration && <span className="font-mono text-xs">{perfume.concentration}</span>}
                        </div>

                        <h3 
                          onClick={() => onSelectPerfume(perfume.id)}
                          className="text-[18px] leading-[24px] font-medium text-ink mt-1 cursor-pointer hover:underline line-clamp-2 h-[48px]"
                        >
                          {perfume.name}
                        </h3>

                        <p className="text-[14px] leading-[20px] text-secondary mt-1 line-clamp-1">
                          {perfume.primary_family}
                        </p>
                      </div>

                      {/* Fill Level Progress Bar (BR-02 & Calm Motion: 200ms transform scaleX) */}
                      <div className="space-y-1.5 pt-2 border-t border-hairline">
                        <div className="w-full bg-surface border border-hairline h-2 overflow-hidden">
                          <div 
                            className="h-full w-full origin-left transition-transform duration-200 ease-out bg-bar" 
                            style={{ 
                              transform: `scaleX(${Math.max(0, Math.min(1, percentage / 100))})`
                            }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-[12px] font-mono text-secondary tabular-nums">
                          <span>{percentage}% {t.home.remainingText}</span>
                          <span>{bottle.remaining_ml} / {bottle.size_ml} ml</span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action CTAs — EXACTLY ONE primary button */}
                    <div className="space-y-2 pt-3 border-t border-hairline">
                      <button 
                        type="button"
                        onClick={() => onLogWear(bottle.id)} 
                        className="w-full min-h-[48px] py-3 bg-bar hover:bg-ink text-paper text-xs font-semibold transition active:scale-[0.97] flex items-center justify-center gap-2 cursor-pointer rounded-full"
                      >
                        <Droplet className="w-4 h-4" />
                        <span>{t.home.logWearAction}</span>
                      </button>

                      {low && (
                        <button 
                          type="button"
                          onClick={() => onSelectPerfume(perfume.id)}
                          className="w-full min-h-[44px] py-2 border border-bar text-ink text-xs font-semibold hover:bg-surface transition text-center cursor-pointer active:scale-[0.97]"
                        >
                          {t.home.buyAgain}
                        </button>
                      )}

                      <div className="flex items-center justify-between text-xs pt-1 text-secondary">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(bottle)}
                          className="hover:text-ink flex items-center gap-1 text-[12px] cursor-pointer min-h-[44px]"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>{translations[locale].libraryView.editVolume}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMarkAsFinished(bottle)}
                          className="hover:text-ink flex items-center gap-1 text-[12px] cursor-pointer min-h-[44px]"
                        >
                          <Archive className="w-3 h-3" />
                          <span>{translations[locale].home.markAsFinished}</span>
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>)}

      {/* ══════════════ SHELF 2: WISHLIST ══════════════ */}
      {activeShelf === 'wishlist' && (<section id="shelf-wishlist" className="space-y-6 scroll-mt-24"><div className="border-b border-hairline pb-3 flex items-baseline justify-between gap-2"><h3 className="font-display text-[24px] leading-[32px] text-ink">{translations[locale].libraryView.inginDicobaWishlist}</h3><span className="flex items-baseline gap-3"><span className="font-mono text-[12px] text-secondary">({wishlistPerfumes.length})</span>{onNavigateToWishlist && (<button type="button" onClick={onNavigateToWishlist} className="min-h-[44px] px-2 text-[12px] font-medium text-bar underline underline-offset-2 hover:text-ink transition">{translations[locale].libraryView.openWishlist}</button>)}</span></div>
        <div className="space-y-6">
          <p className="text-[14px] leading-[20px] text-secondary">
            {translations[locale].libraryView.wewangianYangMenarikMinatmuDanInginK}
          </p>

          {wishlistPerfumes.length === 0 ? (
            <EmptyState
              title={t.emptyStates.libraryWishlistTitle}
              body={t.emptyStates.libraryWishlistBody}
              ctaLabel={t.emptyStates.libraryWishlistCta}
              onCtaClick={() => onNavigateToCatalog ? onNavigateToCatalog() : undefined}
              iconType="shelf"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 desktop:grid-cols-4 gap-6 items-stretch">
              {wishlistPerfumes.map((perfume, idx) => (
                <div 
                  key={`shelf-\${perfume.id}`}
                  className={`bg-card p-5 md:p-6 border border-hairline flex flex-col justify-between h-full space-y-5 hover:border-ink transition-opacity duration-150 ease-out animate-card-enter ${
                    removingWishlistId === perfume.id ? 'opacity-0' : 'opacity-100'
                  }`}
                  style={{ animationDelay: `${Math.min(idx, 7) * 30}ms` }}
                >
                  <div className="space-y-3">
                    <div 
                      onClick={() => onSelectPerfume(perfume.id)}
                      className="h-48 bg-surface border border-hairline flex items-center justify-center relative cursor-pointer p-3"
                    >
                      <CoverVisual perfume={perfume} size="sm" alt={translations[locale].libraryView.coverPhotoAlt} />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveWishlistWithFade(perfume.id);
                        }}
                        className="absolute top-2 right-2 p-2 bg-card border border-hairline text-ink hover:bg-surface active:scale-[0.97] transition cursor-pointer"
                        title={translations[locale].libraryView.hapusDariWishlist}
                        aria-label={translations[locale].libraryView.hapusDariWishlist}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div>
                      <span className="text-xs uppercase font-medium text-secondary block tracking-wider">
                        {[perfume.brand, perfume.concentration].filter(Boolean).join(' · ')}
                      </span>
                      <h3 
                        onClick={() => onSelectPerfume(perfume.id)}
                        className="text-[18px] leading-[24px] font-medium text-ink mt-1 cursor-pointer hover:underline line-clamp-2 h-[48px]"
                      >
                        {perfume.name}
                      </h3>
                      <p className="text-[14px] leading-[20px] text-secondary mt-1 line-clamp-1">{perfume.primary_family}</p>
                    </div>

                    <div className="text-xs font-mono font-bold pt-2 border-t border-hairline tabular-nums">
                      {formatCurrency(perfume.reference_price_idr, locale)} ({perfume.reference_price_size_ml}ml)
                    </div>
                  </div>

                  {/* Actions: Exactly ONE primary button */}
                  <div className="space-y-2 pt-3 border-t border-hairline">
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectCatalogPerfume(perfume);
                        setBottleStatus('in_use');
                        setAddMode('catalog');
                        setIsAddModalOpen(true);
                      }}
                      className="w-full min-h-[48px] py-3 bg-bar hover:bg-ink text-paper text-xs font-semibold transition cursor-pointer rounded-full"
                    >
                      {translations[locale].libraryView.sudahPunyaPindahKeLemari}
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      {!ownedPerfumeIds.includes(perfume.id) && (
                        <button
                          type="button"
                          onClick={() => onOpenTryItFirst(perfume.id)}
                          className="min-h-[44px] py-2 border border-bar hover:bg-surface text-xs font-medium text-ink cursor-pointer"
                        >
                          {translations[locale].libraryView.cobaDulu}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectPerfume(perfume.id)}
                        className="min-h-[44px] py-2 border border-border text-center text-xs font-medium hover:bg-surface text-bar cursor-pointer"
                      >
                        {translations[locale].libraryView.lihatDetail}
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      </section>)}


      {/* ══════════════ SHELF: WAITLIST (decant try-list) ══════════════ */}
      {activeShelf === 'waitlist' && (<section id="shelf-waitlist" className="space-y-6 scroll-mt-24">
        <div className="border-b border-hairline pb-3 flex items-baseline justify-between gap-2">
          <h3 className="font-display text-[24px] leading-[32px] text-ink">{translations[locale].libraryView.waitlistShelfTitle}</h3>
        </div>
        <div className="bg-card p-6 md:p-8 border border-hairline space-y-3">
          <p className="text-[14px] leading-[20px] text-secondary">
            {translations[locale].libraryView.waitlistShelfBody}
          </p>
          <p className="text-[14px] leading-[20px] text-secondary">
            {translations[locale].libraryView.waitlistShelfNote}
          </p>
          {onNavigateToCatalog && (
            <button
              type="button"
              onClick={onNavigateToCatalog}
              className="min-h-[44px] px-4 py-2 bg-bar hover:bg-ink text-paper text-xs font-semibold transition cursor-pointer rounded-full"
            >
              {translations[locale].libraryView.waitlistShelfCta}
            </button>
          )}
        </div>
      </section>)}

      {/* ══════════════ SHELF: FAVORIT ══════════════ */}
      {activeShelf === 'favorites' && (<section id="shelf-favorites" className="space-y-6 scroll-mt-24"><div className="border-b border-hairline pb-3 flex items-baseline justify-between gap-2"><h3 className="font-display text-[24px] leading-[32px] text-ink">{translations[locale].libraryView.favorit2}</h3><span className="font-mono text-[12px] text-secondary">({favoriteBottles.length})</span></div>
        <div className="space-y-6">
          <p className="text-xs text-secondary">
            {translations[locale].libraryView.wewangianYangMenjadiIdentitasKhasDan}
          </p>

          {favoriteBottles.length === 0 ? (
            <EmptyState
              title={t.emptyStates.libraryFavoritesTitle}
              body={t.emptyStates.libraryFavoritesBody}
              ctaLabel={t.emptyStates.libraryFavoritesCta}
              onCtaClick={() => setActiveShelf('wearing')}
              iconType="shelf"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 desktop:grid-cols-4 gap-6 items-stretch">
              {favoriteBottles.map((bottle, idx) => {
                const perfume = perfumes.find(p => p.id === bottle.perfume_id);
                if (!perfume) return null;

                return (
                  <div 
                    key={`shelf-\${bottle.id}`}
                    className="bg-card p-5 md:p-6 border border-hairline flex flex-col justify-between h-full space-y-5 hover:border-ink transition-colors animate-card-enter"
                    style={{ animationDelay: `${Math.min(idx, 7) * 30}ms` }}
                  >
                    <div className="space-y-3">
                      <div 
                        onClick={() => onSelectPerfume(perfume.id)}
                        className="h-48 bg-surface border border-hairline flex items-center justify-center relative cursor-pointer p-3"
                      >
                        <CoverVisual perfume={perfume} size="sm" alt={translations[locale].libraryView.coverPhotoAlt} />
                        <span className="absolute top-2 right-2 text-ink bg-card border border-hairline p-1.5 toggle-icon" aria-label={translations[locale].libraryView.favoriteBadgeAria}>
                          <Heart className="w-3.5 h-3.5 fill-current" />
                        </span>
                      </div>

                      <div>
                        <span className="text-xs uppercase font-medium text-secondary block tracking-wider">{perfume.brand}</span>
                        <h3 
                          onClick={() => onSelectPerfume(perfume.id)}
                          className="text-[18px] leading-[24px] font-medium text-ink mt-1 cursor-pointer hover:underline line-clamp-2 h-[48px]"
                        >
                          {perfume.name}
                        </h3>
                      </div>

                      {/* "Why I love it" text on Favorites renders in serif italic like a note in a diary */}
                      {(() => {
                        const relStory = stories.find(s => s.perfume_id === perfume.id);
                        const relWear = wearLogs.find(w => w.perfume_id === perfume.id && w.note);
                        const noteText = relStory?.body || relWear?.note || (translations[locale].libraryView.aromaKhasYangSelaluMemberiRasaTenang);
                        return (
                          <div className="bg-surface p-3 border-l-2 border-bar space-y-1">
                            <span className="label-caption block">
                              {translations[locale].libraryView.catatanDiary}
                            </span>
                            <p className="font-display italic text-[14px] leading-[20px] text-bar">
                              “{noteText.length > 120 ? `${noteText.slice(0, 120)}…` : noteText}”
                            </p>
                          </div>
                        );
                      })()}

                      {/* Rule 2: NO fill bar or remaining % on Favorites shelf */}
                      <div className="flex justify-between items-baseline text-xs text-secondary pt-2 border-t border-hairline">
                        <span className="font-mono">{[perfume.primary_family, perfume.concentration].filter(Boolean).join(' · ')}</span>
                        <span className="font-mono text-xs">
                          {sharedBottleStats.perBottleTimesWorn[bottle.id] ?? 0}x {translations[locale].libraryView.dipakai}
                        </span>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>)}

      {/* ══════════════ SHELF: KENANGAN & BOTOL HABIS ══════════════ */}
      {activeShelf === 'memories' && (<section id="shelf-memories" className="space-y-6 scroll-mt-24"><div className="border-b border-hairline pb-3 flex items-baseline justify-between gap-2"><h3 className="font-display text-[24px] leading-[32px] text-ink">{translations[locale].libraryView.kenanganBotolHabis}</h3><span className="font-mono text-[12px] text-secondary">({memoryBottles.length})</span></div>
        <div className="space-y-6">
          <p className="text-[14px] leading-[20px] text-secondary">
            {translations[locale].libraryView.arsipBotolYangTelahKosongAtauAromaM}
          </p>

          {memoryBottles.length === 0 ? (
            <EmptyState
              title={t.emptyStates.libraryMemoriesTitle}
              body={t.emptyStates.libraryMemoriesBody}
              ctaLabel={t.emptyStates.libraryMemoriesCta}
              onCtaClick={() => onNavigateToCatalog ? onNavigateToCatalog() : undefined}
              iconType="shelf"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 desktop:grid-cols-4 gap-6 items-stretch">
              {memoryBottles.map((bottle, idx) => {
                const perfume = perfumes.find(p => p.id === bottle.perfume_id);
                if (!perfume) return null;

                return (
                  <div 
                    key={`shelf-\${bottle.id}`}
                    className="bg-card p-5 md:p-6 border border-hairline flex flex-col justify-between h-full space-y-5 hover:border-ink transition-colors animate-card-enter"
                    style={{ animationDelay: `${Math.min(idx, 7) * 30}ms` }}
                  >
                    <div className="space-y-3">
                      <div 
                        onClick={() => onSelectPerfume(perfume.id)}
                        className="h-48 bg-surface border border-hairline flex items-center justify-center relative cursor-pointer p-3 opacity-60"
                      >
                        <CoverVisual perfume={perfume} size="sm" alt={translations[locale].libraryView.coverPhotoAlt} />
                        <span className="absolute top-2 right-2 text-xs font-mono px-2 py-0.5 bg-card border border-hairline text-secondary">
                          {translations[locale].libraryView.habis0Ml}
                        </span>
                      </div>

                      <div>
                        <span className="text-xs uppercase font-medium text-secondary block tracking-wider">{perfume.brand}</span>
                        <h3 
                          onClick={() => onSelectPerfume(perfume.id)}
                          className="text-[18px] leading-[24px] font-medium line-through text-secondary mt-1 cursor-pointer hover:underline line-clamp-2 h-[48px]"
                        >
                          {perfume.name}
                        </h3>
                      </div>

                      <p className="text-[14px] leading-[20px] text-secondary">
                        {fmt(translations[locale].libraryView.telahDisemprotSebanyak0KaliSelamaMen, sharedBottleStats.perBottleTimesWorn[bottle.id] ?? 0)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectPerfume(perfume.id)}
                      className="w-full min-h-[44px] py-2 border border-bar hover:bg-surface text-ink text-xs font-medium cursor-pointer"
                    >
                      {translations[locale].libraryView.lihatDetail}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>)}

      {/* ══════════════ SCENT DNA ANALYSIS — SEPARATE SECTION AT THE BOTTOM (not a shelf) ══════════════ */}
      <section id="shelf-dna" className="space-y-6 scroll-mt-24"><div className="border-b border-hairline pb-3 flex items-baseline justify-between gap-2"><h3 className="font-display text-[24px] leading-[32px] text-ink">{translations[locale].libraryView.dashboardScentDna}</h3></div>
        {profilePerfumesCount < 3 ? (
          <div className="bg-card p-6 md:p-8 border border-hairline">
            <EmptyState
              title={translations[locale].libraryView.profilScentDnaMembutuhkanMinimal3Par}
              body={translations[locale].libraryView.tambahkanMinimal3ParfumKeLemarimuUnt}
              ctaLabel={translations[locale].emptyStates.libraryWishlistCta}
              onCtaClick={() => onNavigateToCatalog ? onNavigateToCatalog() : undefined}
              iconType="shelf"
            />
          </div>
        ) : (
          <div className="space-y-8 bg-card p-6 md:p-8 border border-hairline">
            
            {/* Header Persona */}
            <div className="border-b border-hairline pb-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-bar">
                <Sparkles className="w-4 h-4" />
                <span>{translations[locale].libraryView.profilDnaAromaPribadi}</span>
              </div>
              <h2 className="font-display text-bar">
                {fmt(translations[locale].libraryView.karakterUtama0Devotee, scentDna.dominantFamily)}
              </h2>
              <p className="text-sm text-secondary leading-relaxed max-w-3xl italic">
                "{locale === 'id' ? scentDna.editorialPersonaId : scentDna.editorialPersonaEn}"
              </p>
            </div>

            {/* Grid Metrics & Family Distribution */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              
              {/* Left: Olfactive Family Breakdown + Data Table Toggle + Top 8 Notes (bars only; radar moved to Finder results per D-V1 option c) */}
              <div className="md:col-span-7">
                <ScentDnaVisualisation
                  familyBreakdown={scentDna.familyBreakdown}
                  perfumesCount={profilePerfumesCount}
                  topNotes={rankedTopNotes}
                  locale={locale}
                  isDashboard={true}
                  onNavigateToCatalog={onNavigateToCatalog}
                />
              </div>

              {/* Right: Climate Suitability & Stats */}
              <div className="md:col-span-5 bg-surface p-6 border border-hairline space-y-5">
                <h3 className="text-xs uppercase tracking-wider font-semibold text-ink">
                  {translations[locale].libraryView.kesesuaianIklimTropisIndonesia}
                </h3>

                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="flex items-center gap-1 font-medium text-ink">
                        <Sun className="w-3.5 h-3.5 text-bar" /> {translations[locale].libraryView.siangTerikOutdoorTropis}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-ink">{scentDna.climateSuitability.tropicalOutdoorPct}%</span>
                    </div>
                    <div className="w-full bg-paper h-2 overflow-hidden border border-hairline">
                      <div className="bg-bar h-full animate-bar-grow" style={{ width: `${scentDna.climateSuitability.tropicalOutdoorPct}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="flex items-center gap-1 font-medium text-ink">
                        <Wind className="w-3.5 h-3.5 text-secondary" /> {translations[locale].libraryView.ruangBerAcSeharianKantor}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-ink">{scentDna.climateSuitability.officeAcPct}%</span>
                    </div>
                    <div className="w-full bg-paper h-2 overflow-hidden border border-hairline">
                      <div className="bg-secondary h-full animate-bar-grow" style={{ width: `${scentDna.climateSuitability.officeAcPct}%`, animationDelay: '30ms' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="flex items-center gap-1 font-medium text-ink">
                        <Clock className="w-3.5 h-3.5 text-secondary" /> {translations[locale].libraryView.malamHariCuacaHujan}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-ink">{scentDna.climateSuitability.eveningRainPct}%</span>
                    </div>
                    <div className="w-full bg-paper h-2 overflow-hidden border border-hairline">
                      <div className="bg-bar h-full animate-bar-grow" style={{ width: `${scentDna.climateSuitability.eveningRainPct}%`, animationDelay: '60ms' }}></div>
                    </div>
                  </div>
                </div>

                {/* Wardrobe Summary Card — Fase N10 (BR-02): % remaining
                    HANYA di Currently Wearing. Baris rata-rata % sisa
                    dihapus dari ringkasan ini; total volume (ml) dan nilai
                    koleksi tetap, karena keduanya bukan persentase sisa. */}
                <div className="pt-4 border-t border-hairline space-y-2 text-[12px] leading-[16px]">
                  <div className="flex justify-between">
                    <span className="text-secondary">{translations[locale].libraryView.totalVolumeTersisa}</span>
                    <span className="font-mono tabular-nums font-bold">{scentDna.totalVolumeMl} ml</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary">{translations[locale].libraryView.totalNilaiKoleksi}</span>
                    <span className="font-mono tabular-nums font-bold">{formatCurrency(summary.totalCollectionValueIdr, locale)}</span>
                  </div>
                </div>

              </div>

            </div>

          {/* ── REKOMENDASI PARFUM BERDASARKAN SCENT DNA ── */}
          {dnaRecommendedPerfumes.length > 0 && (
            <div className="pt-6 border-t border-hairline space-y-4">
              <div className="flex justify-between items-baseline">
                <div>
                  <h3 className="text-[12px] uppercase tracking-wider font-semibold text-ink flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-bar" />
                    <span>{translations[locale].libraryView.dnaRecsHeading}</span>
                  </h3>
                  <p className="text-[12px] text-secondary">
                    {fmt(translations[locale].libraryView.dnaRecsSubtitle, scentDna.dominantFamily)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
                {dnaRecommendedPerfumes.map(rec => (
                  <div 
                    key={rec.id}
                    className="bg-surface border border-hairline p-4 flex flex-col justify-between space-y-3 hover:border-bar transition h-full"
                  >
                    <div>
                      <div className="flex justify-between text-[12px] font-mono text-secondary">
                        <span>{translations[locale].libraryView.dnaMatchBadge}</span>
                        <span className="uppercase">{rec.origin}</span>
                      </div>
                      <h4 
                        onClick={() => onSelectPerfume(rec.id)}
                        className="font-sans text-[18px] leading-[24px] font-medium text-ink mt-1 cursor-pointer hover:underline line-clamp-2"
                      >
                        {rec.name}
                      </h4>
                      <p className="text-[12px] text-secondary font-mono">{[rec.brand, rec.concentration].filter(Boolean).join(' · ')}</p>
                      <p className="text-[12px] leading-[18px] text-bar mt-1.5 line-clamp-2">
                        {rec.top_notes}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-hairline flex items-center justify-between">
                      <span className="text-[12px] font-mono tabular-nums font-semibold text-ink">{formatCurrency(rec.reference_price_idr, locale)}</span>
                      <button
                        onClick={() => onSelectPerfume(rec.id)}
                        className="text-[12px] text-ink hover:underline font-semibold"
                      >
                        {translations[locale].libraryView.openDetails}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          </div>
        )}
      </section>
      </div>

      {/* ── BOTTOM SHEET / MODAL: TAMBAH BOTOL KE LEMARI (CAB-04 & CUSTOM DUPLICATE GUARD) ── */}
      <BottomSheetOrModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        locale={locale}
        title={translations[locale].libraryView.tambahParfumKeLemarimu}
        subtitle={translations[locale].libraryView.kurasiKoleksiBotolParfumPersonalmu}
        maxWidth="max-w-lg"
      >
        {/* Mode Selector: Cari di Katalog vs Input Manual */}
        <div className="grid grid-cols-2 border border-bar text-center text-[12px] p-0.5 bg-surface">
          <button
            type="button"
            onClick={() => setAddMode('catalog')}
            className={`min-h-[44px] py-2 font-semibold transition ${addMode === 'catalog' ? 'bg-bar text-paper' : 'text-secondary hover:text-ink'}`}
          >
            {fmt(translations[locale].libraryView.pilihDariKatalog0Kurasi, catalogPerfumes.length)}
          </button>
          <button
            type="button"
            onClick={() => setAddMode('custom')}
            className={`min-h-[44px] py-2 font-semibold transition ${addMode === 'custom' ? 'bg-bar text-paper' : 'text-secondary hover:text-ink'}`}
          >
            Tambah Manual (Custom / Privat)
          </button>
        </div>

        <form onSubmit={handleSaveAddBottle} className="space-y-4 text-[12px]">
          {/* MODE 1: PILIH DARI KATALOG */}
          {addMode === 'catalog' ? (
            <div className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="library-catalog-search" className="font-semibold block text-ink">{translations[locale].libraryView.searchCatalogLabel}</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-secondary absolute left-3 top-3 pointer-events-none" />
                  <input 
                    type="text"
                    value={catalogSearch}
                    id="library-catalog-search"
                    name="catalog-search"
                    autoComplete="off"
                    spellCheck={false}
                    onChange={e => setCatalogSearch(e.target.value)}
                    placeholder={translations[locale].libraryView.searchPlaceholder}
                    className="w-full min-h-[44px] pl-9 pr-3 py-2 bg-paper border border-border text-[14px] text-ink focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus"
                  />
                </div>
              </div>

              {/* Candidates List */}
              <div className="max-h-40 overflow-y-auto divide-y divide-hairline border border-hairline bg-paper">
                {filteredCatalogOptions.map(p => (
                  <div 
                    key={p.id}
                    onClick={() => handleSelectCatalogPerfume(p)}
                    className={`p-3 min-h-[44px] flex justify-between items-center cursor-pointer transition ${
                      selectedCatalogId === p.id ? 'bg-surface font-bold border-l-4 border-l-bar' : 'hover:bg-surface'
                    }`}
                  >
                    <div>
                      <span className="text-[12px] uppercase text-secondary">{p.brand}</span>
                      <p className="text-[14px] font-sans font-medium text-ink">{p.name}</p>
                    </div>
                    <span className="font-mono tabular-nums text-[12px] text-secondary">{[p.concentration, `${p.reference_price_size_ml}ml`].filter(Boolean).join(' · ')}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* MODE 2: INPUT MANUAL DENGAN DUPLICATE DETECTION ("DID YOU MEAN...?") */
            <div className="space-y-3 bg-surface p-4 border border-hairline">
              <div className="space-y-1">
                <label htmlFor="library-custom-brand" className="font-semibold block text-ink">{translations[locale].libraryView.brandNameLabel}</label>
                <input 
                  type="text"
                  value={customBrand}
                  id="library-custom-brand"
                  name="brand"
                  autoComplete="off"
                  spellCheck={false}
                  onChange={e => setCustomBrand(e.target.value)}
                  placeholder={translations[locale].libraryView.brandExamplePlaceholder}
                  className="w-full min-h-[44px] p-2 bg-paper border border-border text-[14px] text-ink"
                  required
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="library-custom-name" className="font-semibold block text-ink">{translations[locale].libraryView.variantNameLabel}</label>
                <input 
                  type="text"
                  value={customName}
                  id="library-custom-name"
                  name="perfume-name"
                  autoComplete="off"
                  spellCheck={false}
                  onChange={e => setCustomName(e.target.value)}
                  placeholder={translations[locale].libraryView.variantExamplePlaceholder}
                  className="w-full min-h-[44px] p-2 bg-paper border border-border text-[14px] text-ink"
                  required
                />
              </div>

              {/* Duplicate Detection Alert */}
              {detectedCatalogDuplicate && (
                <div className="p-3 bg-surface border border-border text-ink space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-[12px]">
                    <AlertTriangle className="w-3.5 h-3.5 text-bar" />
                    <span>Apakah maksudmu: {detectedCatalogDuplicate.brand} — {detectedCatalogDuplicate.name}?</span>
                  </div>
                  <p className="text-[12px] text-secondary">
                    {translations[locale].libraryView.duplicateNotice}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectCatalogPerfume(detectedCatalogDuplicate);
                      setAddMode('catalog');
                    }}
                    className="min-h-[44px] text-[12px] font-bold underline text-ink mt-1 flex items-center"
                  >
                    {translations[locale].libraryView.chooseCatalogData}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label htmlFor="library-custom-concentration" className="font-semibold block text-ink">Konsentrasi</label>
                  <select 
                    value={customConcentration}
                    id="library-custom-concentration"
                    name="concentration"
                    onChange={e => setCustomConcentration(e.target.value as any)}
                    className="w-full min-h-[44px] p-2 bg-paper border border-border text-[14px] text-ink"
                  >
                    <option value="EDP">EDP</option>
                    <option value="EDT">EDT</option>
                    <option value="Extrait">Extrait de Parfum</option>
                    <option value="EDC">EDC</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="library-custom-family" className="font-semibold block text-ink">{translations[locale].catalogView.familyHeading}</label>
                  <select 
                    value={customFamily}
                    id="library-custom-family"
                    name="family"
                    onChange={e => setCustomFamily(e.target.value)}
                    className="w-full min-h-[44px] p-2 bg-paper border border-border text-[14px] text-ink"
                  >
                    <option value="Woody">Woody</option>
                    <option value="Floral">Floral</option>
                    <option value="Fresh">Fresh</option>
                    <option value="Ambery">Ambery</option>
                    <option value="Gourmand">Gourmand</option>
                    <option value="Aromatic">Aromatic</option>
                  </select>
                </div>
              </div>

              {/* Manual cover photo (work 6/32): optional, manual perfumes only */}
              <div className="space-y-1">
                <label className="font-semibold block text-ink">{translations[locale].libraryView.coverPhotoLabel}</label>
                <input
                  type="file"
                  accept="image/*"
                  aria-label={translations[locale].libraryView.coverPhotoLabel}
                  className="w-full min-h-[44px] p-2 bg-paper border border-border text-[14px] text-ink"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setCustomCoverError(false);
                    downscaleImageFile(file).then(url => {
                      setCustomCoverDataUrl(url);
                      setCustomCoverError(false);
                    }).catch(() => {
                      setCustomCoverDataUrl(null);
                      setCustomCoverError(true);
                    });
                  }}
                />
                <p className="text-[12px] text-secondary">{translations[locale].libraryView.coverPhotoHint}</p>
                {customCoverError && (
                  <p className="text-[12px] text-ink font-semibold">{translations[locale].libraryView.coverPhotoError}</p>
                )}
                {customCoverDataUrl && (
                  <div className="flex items-center gap-3 pt-1">
                    <img
                      src={customCoverDataUrl}
                      alt={translations[locale].libraryView.coverPhotoAlt}
                      className="h-20 w-20 object-cover border border-hairline"
                    />
                    <button
                      type="button"
                      onClick={() => setCustomCoverDataUrl(null)}
                      className="min-h-[44px] px-3 py-2 border border-border text-[12px] font-medium hover:bg-surface cursor-pointer"
                    >
                      {translations[locale].libraryView.coverPhotoRemove}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* COMMON BOTTLE QUANTITY & PRICE DETAILS */}
          <div className="space-y-3 pt-2 border-t border-hairline">
            {/* Big tappable size chips (2 / 5 / 10 / 30 / 50 / 75 / 100 ml) */}
            <div className="space-y-1.5">
              <label className="font-semibold block text-ink text-[12px] uppercase tracking-wider">
                {translations[locale].libraryView.pilihUkuranBotolMl}
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {[2, 5, 10, 30, 50, 75, 100].map(sz => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      setBottleSize(sz);
                      setBottleRemaining(sz);
                    }}
                    className={`min-h-[44px] py-2 px-1 text-center text-xs font-mono font-medium border transition cursor-pointer active:scale-[0.97] ${
                      bottleSize === sz
                        ? 'bg-bar text-paper border-bar'
                        : 'bg-card text-ink border-hairline hover:border-ink'
                    }`}
                  >
                    {sz} ml
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="library-bottle-size" className="font-semibold block text-ink text-xs">{translations[locale].libraryView.ukuranPenuhMl}</label>
                <input 
                  type="number" 
                  inputMode="numeric"
                  min="1" 
                  max="1000"
                  value={bottleSize}
                  id="library-bottle-size"
                  name="bottle-size"
                  onChange={e => {
                    const val = Number(e.target.value);
                    setBottleSize(val);
                    if (bottleRemaining > val) setBottleRemaining(val);
                  }}
                  className="w-full min-h-[44px] p-2 bg-paper border border-border text-[14px] font-mono tabular-nums text-ink"
                  required
                />
              </div>

            <div className="space-y-1">
              <label htmlFor="library-bottle-remaining" className="font-semibold block text-ink">{translations[locale].libraryView.remainingLiquidLabel}</label>
              <input 
                type="number" 
                inputMode="numeric"
                min="0" 
                max={bottleSize}
                step="0.5"
                value={bottleRemaining}
                id="library-bottle-remaining"
                name="bottle-remaining"
                onChange={e => setBottleRemaining(Number(e.target.value))}
                className="w-full min-h-[44px] p-2 bg-paper border border-border text-[14px] font-mono tabular-nums text-ink"
                required
              />
            </div>
          </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="library-bottle-price" className="font-semibold block text-ink">Harga Pembelian (Rp)</label>
              <input 
                type="number" 
                inputMode="numeric"
                value={bottlePrice}
                id="library-bottle-price"
                name="bottle-price"
                onChange={e => setBottlePrice(Number(e.target.value))}
                className="w-full min-h-[44px] p-2 bg-paper border border-border text-[14px] font-mono tabular-nums text-ink"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="library-bottle-status" className="font-semibold block text-ink">{translations[locale].libraryView.initialStatusLabel}</label>
              <select 
                value={bottleStatus}
                id="library-bottle-status"
                name="bottle-status"
                onChange={e => setBottleStatus(e.target.value as any)}
                className="w-full min-h-[44px] p-2 bg-paper border border-border text-[14px] text-ink"
              >
                <option value="in_use">Sedang Dipakai (In Use)</option>
                <option value="sealed">Masih Tersegel (Sealed)</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1 min-h-[44px]">
            <input 
              type="checkbox"
              checked={bottleIsFavorite}
              onChange={e => setBottleIsFavorite(e.target.checked)}
              className="accent-bar w-4 h-4"
            />
            <span className="font-medium text-[12px] text-ink">{translations[locale].libraryView.markFavoriteLabel}</span>
          </label>

          <div className="flex justify-end gap-3 pt-3 border-t border-hairline">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="min-h-[48px] px-4 py-2 border border-border hover:border-bar text-[14px] font-medium text-ink"
            >
              Batalkan
            </button>
            <button
              type="submit"
              className="min-h-[48px] px-6 py-2 bg-bar hover:bg-ink text-paper text-[14px] font-medium rounded-full"
            >
              {translations[locale].libraryView.saveBottleToWardrobe}
            </button>
          </div>
        </form>
      </BottomSheetOrModal>

      {/* ── BOTTOM SHEET / MODAL: UPDATE LEVEL (REMAINING ML) & EDIT BOTOL ── */}
      <BottomSheetOrModal
        isOpen={Boolean(editingBottle)}
        onClose={() => setEditingBottle(null)}
        locale={locale}
        title={translations[locale].libraryView.editVolumeSisaBotol}
        subtitle={translations[locale].libraryView.perbaruiSisaVolumeCairanBotolParfum}
        maxWidth="max-w-sm"
      >
        {editingBottle && (
          <form onSubmit={handleSaveEdit} className="space-y-4 text-[12px]">
            <div className="space-y-1.5">
              <label htmlFor="library-edit-remaining" className="font-semibold block text-ink">{translations[locale].libraryView.remainingLiquidLabel}</label>
              <input 
                type="number"
                inputMode="numeric"
                min="0"
                max={editingBottle.size_ml}
                step="0.5"
                value={editRemainingMl}
                id="library-edit-remaining"
                name="bottle-remaining"
                onChange={e => setEditRemainingMl(Number(e.target.value))}
                className="w-full min-h-[44px] p-2.5 bg-paper border border-border font-mono tabular-nums text-[14px] text-ink"
                required
              />
              <div className="flex justify-between items-center text-[12px] text-secondary">
                <span>{fmt(translations[locale].libraryView.fullSizeLabel, editingBottle.size_ml)}</span>
                <span className="font-mono tabular-nums">
                  {editingBottle.size_ml > 0 ? Math.round((editRemainingMl / editingBottle.size_ml) * 100) : 0}% {translations[locale].libraryView.percentRemaining}
                </span>
              </div>
            </div>

            {/* Quick Adjust Buttons in Thumb Zone (Min 44px tap targets) */}
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {[-5, -1, 1, 5].map(delta => (
                <button
                  type="button"
                  key={delta}
                  onClick={() => {
                    setEditRemainingMl(prev => Math.min(editingBottle.size_ml, Math.max(0, Number((prev + delta).toFixed(1)))));
                  }}
                  className="min-h-[44px] bg-surface border border-hairline hover:border-bar text-[12px] font-mono tabular-nums font-bold text-ink"
                >
                  {delta > 0 ? `+${delta}ml` : `${delta}ml`}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 cursor-pointer pt-1 min-h-[44px]">
              <input 
                type="checkbox"
                checked={editIsFavorite}
                onChange={e => setEditIsFavorite(e.target.checked)}
                className="accent-bar w-4 h-4"
              />
              <span className="font-medium text-[12px] text-ink">{translations[locale].libraryView.makeFavoriteLabel}</span>
            </label>

            <div className="flex justify-between items-center pt-3 border-t border-hairline">
              <button
                type="button"
                onClick={() => {
                  onDeleteBottle(editingBottle.id);
                  setEditingBottle(null);
                }}
                className="min-h-[48px] text-error hover:underline flex items-center gap-1 text-[12px] font-medium px-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{translations[locale].libraryView.deleteBottleLabel}</span>
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingBottle(null)}
                  className="min-h-[48px] px-3 py-1.5 border border-border hover:border-bar text-[14px] font-medium text-ink"
                >
                  Batalkan
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-5 py-1.5 bg-bar text-paper hover:bg-ink font-medium text-[14px] rounded-full"
                >
                  {translations[locale].admin.formSave}
                </button>
              </div>
            </div>
          </form>
        )}
      </BottomSheetOrModal>

    </div>
  );
};
