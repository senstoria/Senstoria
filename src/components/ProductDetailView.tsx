import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  ExternalLink, 
  Heart, 
  Layers, 
  Plus, 
  Check, 
  ShieldCheck, 
  Clock, 
  Wind, 
  Sun, 
  Info,
  Calendar,
  AlertTriangle,
  Star,
  BookOpen,
  Sparkles,
  MessageSquare,
  ThumbsUp,
  Share2,
  Search,
  Copy,
  CheckCircle2,
  MessageCircle,
  X,
  ChevronRight
} from 'lucide-react';
import { INITIAL_REVIEWS } from '../data/seedDiaryData.ts';
import { SeedPerfume } from '../data/seedPerfumes.ts';
import { translations, fmt, Locale, formatCurrency, formatPriceOrNoData, formatScoreOutOfFive, formatCheckedDate } from '../lib/i18n.ts';
import { calculateMatchScore, readSavedQuizAnswers } from '../lib/scentScoring.ts';
import { 
  ReviewState, 
  StoryState, 
  computeReviewSummary,
  computeCommunityReviewAggregate,
  AFFILIATE_DISCLOSURE
} from '../lib/derivedCalculations.ts';
import { BottomSheetOrModal } from './BottomSheetOrModal.tsx';
import { Bottle } from './Bottle.tsx';
import type { StatePreview } from '../lib/statePreview.ts';
import { useDelayedFlag } from '../lib/statePreview.ts';
import { ViewEmptyResults, ViewError, ViewNotFound, ViewSkeleton } from './StateViews.tsx';
import { FamilyPill, GenderTextPill, genderPillLabel } from './PerfumeCardPills.tsx';
import {
  mainNotes as deriveMainNotes,
  noteCategory,
  productSizes,
  rankYouMightLove,
  rankLayeringSuggestions,
  type NoteCategory,
} from '../lib/detailDossier.ts';

const DEMO_REVIEW_IDS = new Set(INITIAL_REVIEWS.map(review => review.id));

/** Ikon garis orisinal per kategori notes (15 Des 2026, gaya Main Notes
 *  Dossier tanpa ilustrasi bahan/AI): satu set stroke 1.5, viewBox 24,
 *  aria-hidden — label teks di bawah ikon yang dibaca. */
const NOTE_ICON_PATHS: Record<NoteCategory, React.ReactNode> = {
  citrus: (<><circle cx="12" cy="13" r="7" /><path d="M12 6c0-2 1.5-3.5 4-4-.3 2.5-1.8 4-4 4Z" /><path d="M12 6v7" /></>),
  floral: (<><circle cx="12" cy="12" r="2.2" /><path d="M12 3.5c1.8 2 1.8 4.6 0 6.3-1.8-1.7-1.8-4.3 0-6.3Z" /><path d="M20.5 12c-2 1.8-4.6 1.8-6.3 0 1.7-1.8 4.3-1.8 6.3 0Z" /><path d="M12 20.5c-1.8-2-1.8-4.6 0-6.3 1.8 1.7 1.8 4.3 0 6.3Z" /><path d="M3.5 12c2-1.8 4.6-1.8 6.3 0-1.7 1.8-4.3 1.8-6.3 0Z" /></>),
  woody: (<><path d="M12 21v-8" /><path d="M12 13 6 7M12 11l5-6M12 15l-4-3M12 15l4-3" /><circle cx="12" cy="4.5" r="1.6" /></>),
  spice: (<><path d="M12 3v18" /><path d="M12 7c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4ZM12 7c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4ZM12 13c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4ZM12 13c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4Z" /></>),
  amber: (<><path d="M12 3c3.5 4.5 6 8 6 11a6 6 0 1 1-12 0c0-3 2.5-6.5 6-11Z" /><path d="M9.5 14.5a2.8 2.8 0 0 0 2 3" /></>),
  musk: (<><path d="M4 15c3-5 6-7 8-7s5 2 8 7c-2.5 3.5-5 5-8 5s-5.5-1.5-8-5Z" /><circle cx="12" cy="14" r="2.4" /></>),
  fruity: (<><circle cx="10" cy="14" r="6" /><circle cx="16.5" cy="10" r="4.5" /><path d="M13 6c1-2 3-3 5-3-.3 2.2-2 3.6-5 3Z" /></>),
  green: (<><path d="M5 19C5 11 10 5 19 4c0 9-5 15-13 15" /><path d="M5 19c2-5 6-9 10-11" /></>),
  herbal: (<><path d="M12 21V9" /><path d="M12 9C12 5.5 9.5 3.5 6 3.5c0 3.8 2.2 5.5 6 5.5ZM12 13c0-3.5 2.5-5.5 6-5.5 0 3.8-2.2 5.5-6 5.5Z" /></>),
  other: (<><circle cx="12" cy="12" r="7.5" /><path d="M12 8v4l2.5 2" /></>),
};

const NoteCategoryIcon: React.FC<{ category: NoteCategory; className?: string }> = ({ category, className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    {NOTE_ICON_PATHS[category]}
  </svg>
);

/** Ikon botol orisinal di samping label tingkat piramida. */
const BottleTierIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    <path d="M10 3h4M10.5 3v3L8 8.5V20a1.5 1.5 0 0 0 1.5 1.5h5A1.5 1.5 0 0 0 16 20V8.5L13.5 6V3" />
    <path d="M8 14h8" />
  </svg>
);

/** Satu seksi akordeon Detail: header ≥44px, chevron, aria-expanded,
 *  animasi tinggi grid-rows yang aman reduced-motion. Konten tertutup
 *  inert supaya tidak terjangkau keyboard. */
const AccordionSection: React.FC<{
  id: string;
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}> = ({ id, title, open, onToggle, children }) => (
  <section data-testid={`detail-accordion-${id}`}>
    <h2>
      <button type="button" onClick={onToggle} aria-expanded={open}
        aria-controls={`detail-accordion-panel-${id}`}
        className="flex min-h-11 w-full items-center justify-between gap-3 py-3 text-left focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus">
        <span className="text-[15px] font-semibold text-ink">{title}</span>
        <ChevronRight aria-hidden="true"
          className={`size-5 shrink-0 text-ink transition-transform motion-reduce:transition-none ${open ? 'rotate-90' : ''}`} />
      </button>
    </h2>
    <div id={`detail-accordion-panel-${id}`} role="region" aria-label={title}
      inert={!open}
      className="grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none"
      style={{ gridTemplateRows: open ? '1fr' : '0fr' }}>
      <div className="min-h-0 overflow-hidden">
        <div className="mb-4 rounded-2xl bg-family-sand p-4 sm:p-5">{children}</div>
      </div>
    </div>
  </section>
);

interface ProductDetailViewProps {
  perfume: SeedPerfume;
  onBackToCatalog: () => void;
  onFilterByNote: (note: string) => void;
  onFilterByBrand: (brand: string) => void;
  onFilterByFamily: (family: string) => void;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  isCompared: boolean;
  onToggleCompare: () => void;
  // Founder correction 16 (1 Nov 2026): same cold-start Finder button
  // as CatalogView — opens the existing Finder view, no new page.
  // Optional; App always supplies it (setView('finder')).
  onGoToFinder?: () => void;
  onAddBottleToLibrary: (data: { size_ml: number; remaining_ml: number; status: 'sealed' | 'in_use'; price_idr: number }) => void;
  allPerfumes?: SeedPerfume[];
  onSelectPerfume?: (id: string) => void;
  reviews?: ReviewState[];
  onOpenReviewModal?: (perfumeId: string) => void;
  onOpenStoryModal?: (perfumeId: string) => void;
  // B-07: report a clipboard-copy failure through the App toast (never
  // show "Link disalin" when the copy actually failed). Optional; App
  // always supplies it.
  onShareCopyFailed?: () => void;
  // Fase N12 (gerbang S3): masukkan botol full-size ini ke Bag.
  // Optional; App selalu memasoknya untuk parfum published.
  onAddToBag?: () => void;
  onOpenBag: () => void;
  // Header Detail (founder 15 Des 2026): pill Search → katalog dengan
  // pencarian terfokus; badge bag dari hitungan bag nyata App.
  onOpenCatalogSearch?: () => void;
  bagCount?: number;
  locale: Locale;
  // Tahap 2 (§4): keadaan layar lewat `?state=…` + jalan keluarnya.
  // loading → skeleton Detail; error → panel ViewError; empty → panel
  // "tidak ditemukan" (Detail tidak pernah kosong secara alami karena
  // App selalu memilih parfum pertama sebagai fallback); empty-filter →
  // panel hasil kosong untuk seksi Aroma Serupa (satu-satunya permukaan
  // mirip filter di layar ini); offline/destructive tidak berlaku.
  previewState?: StatePreview | null;
  onClearPreview?: () => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  perfume,
  onBackToCatalog,
  onFilterByNote,
  onFilterByBrand,
  onFilterByFamily,
  isWishlisted,
  isCompared,
  onToggleWishlist,
  onToggleCompare,
  onGoToFinder,
  onAddBottleToLibrary,
  allPerfumes,
  onSelectPerfume,
  reviews = [],
  onOpenReviewModal,
  onOpenStoryModal,
  onShareCopyFailed,
  onAddToBag,
  onOpenBag,
  onOpenCatalogSearch,
  bagCount = 0,
  locale,
  previewState = null,
  onClearPreview,
}) => {
  // Sprint 3: saved quiz answers drive match % (cold-start banner when none)
  const [savedQuiz] = useState(readSavedQuizAnswers);
  const [isAddBottleModalOpen, setIsAddBottleModalOpen] = useState(false);
  const [bottleSize, setBottleSize] = useState<number>(perfume.reference_price_size_ml || 50);
  const [bottleRemaining, setBottleRemaining] = useState<number>(perfume.reference_price_size_ml || 50);
  const [bottleStatus, setBottleStatus] = useState<'sealed' | 'in_use'>('in_use');
  const [bottlePrice, setBottlePrice] = useState<number>(perfume.reference_price_idr || 350000);
  const [bottleAddedSuccess, setBottleAddedSuccess] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [gallerySlide, setGallerySlide] = useState(0);
  const galleryTrackRef = useRef<HTMLDivElement>(null);
  // Akordeon Detail ala Dossier: Notes Aroma terbuka default, sisanya tertutup.
  const [openAccordion, setOpenAccordion] = useState<string | null>('notes');
  // Ide Figma (27 Nov 2026): deskripsi dipotong 2 baris dengan toggle
  // "Read More..." / "Show Less" — toggle hanya muncul bila teksnya
  // benar-benar meluber dari potongan (diukur pada elemen hidup),
  // jadi deskripsi pendek tidak pernah menampilkan toggle yang sia-sia.
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const descRef = useRef<HTMLParagraphElement>(null);
  const [descNeedsToggle, setDescNeedsToggle] = useState(false);
  const [isSizeSheetOpen, setIsSizeSheetOpen] = useState(false);
  const sizesForProduct = useMemo(() => productSizes(perfume), [perfume]);
  const [selectedSize, setSelectedSize] = useState<number>(() => productSizes(perfume)[0] ?? 0);
  // Fase N4 (D1): panduan ukuran botol (30/50/100 ml) sebagai sheet
  // terpisah — dibuka dari tautan di bawah info konsentrasi/ukuran dan
  // dari dalam size sheet.
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const availableSizes = useMemo(() => {
    // Ukuran produk ini selalu ikut pilihan sheet tambah-botol.
    // Opsi A (28 Nov 2026): hanya baris published yang menentukan ukuran
    // katalog. Baris draft boleh membawa ukuran terverifikasi apa pun
    // (40/60/200 ml) atau 0 (belum tahu) tanpa bocor ke sheet ini.
    const published = (allPerfumes ?? [perfume]).filter(p => p.data_status === 'published');
    // Publish 12 internasional (28 Nov 2026): 3 baris published membawa ukuran
    // 0 = belum tahu (Elixir, Le Parfum, Vulcan Feu). 0 bukan ukuran yang bisa
    // dipilih — saring keluar supaya sheet tidak menawarkan botol 0 ml.
    const sizes = new Set<number>(published.map(p => p.reference_price_size_ml).filter((s): s is number => s != null && s > 0));
    for (const p of published) for (const size of productSizes(p)) sizes.add(size);
    for (const size of productSizes(perfume)) sizes.add(size);
    return [...sizes].sort((a, b) => a - b);
  }, [allPerfumes, perfume]);

  // Ganti parfum → galeri, pilihan ukuran, dan deskripsi kembali ke awal.
  useEffect(() => {
    setIsGalleryOpen(false);
    setGallerySlide(0);
    setOpenAccordion('notes');
    setSelectedSize(productSizes(perfume)[0] ?? 0);
    setIsDescExpanded(false);
  }, [perfume]);

  // Ukur apakah deskripsi meluber dari potongan 2 baris — hanya saat
  // tertutup (saat terbuka, clientHeight = tinggi penuh sehingga
  // pengukuran akan selalu bilang "tidak butuh toggle").
  useEffect(() => {
    if (isDescExpanded) return;
    const el = descRef.current;
    if (el) setDescNeedsToggle(el.scrollHeight > el.clientHeight + 1);
  }, [perfume.id, locale, isDescExpanded, openAccordion]);

  // Requirement 8: Track when user scrolls past the main buy section on mobile
  const mainBuySectionRef = useRef<HTMLDivElement>(null);
  const [isPastMainBuy, setIsPastMainBuy] = useState(false);

  // Des 2026 (footer → Profil): footer aplikasi dihapus, jadi tidak ada
  // lagi elemen <footer> yang bisa menutupi pill — observer
  // visibilitas-footer (dulu N-02) dihapus; pill tampil selama pengguna
  // sudah scroll melewati seksi buy utama. Pill fixed bottom-16 tetap
  // melayang di atas tab bar, bukan menutupi konten.

  useEffect(() => {
    const el = mainBuySectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsPastMainBuy(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shareText = `Temukan aroma ini di Senstoria: ${perfume.name} oleh ${perfume.brand}${perfume.concentration ? ` (${perfume.concentration})` : ''}
Top Notes: ${perfume.top_notes}
Heart Notes: ${perfume.heart_notes}
Base Notes: ${perfume.base_notes}
Kesesuaian Iklim Tropis: ${formatScoreOutOfFive(perfume.heat_suitability, 'Tanpa data')}
Ulasan & Piramida Aroma di Senstoria:`;

  // Product deep link (26 Nov 2026): the shared link is the product page,
  // never the current SPA URL (which is always the homepage — setView does
  // not touch the URL). Fallback to the perfume id for records without a
  // slug (e.g. a user-added custom perfume stored as Partial<SeedPerfume>).
  const productUrl = `${window.location.origin}/catalog/${perfume.slug || perfume.id}`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${perfume.name} - ${perfume.brand} | Senstoria`,
          text: shareText,
          url: productUrl
        });
        return;
      } catch {
        // Fallback to modal if cancelled or unsupported
      }
    }
    setIsShareModalOpen(true);
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n${productUrl}`);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      // B-07: never report success when the copy actually failed.
      onShareCopyFailed?.();
    }
  };

  const handleSaveBottle = (e: React.FormEvent) => {
    e.preventDefault();
    onAddBottleToLibrary({
      size_ml: Number(bottleSize),
      remaining_ml: Number(bottleRemaining),
      status: bottleStatus,
      price_idr: Number(bottlePrice)
    });
    setBottleAddedSuccess(true);
    setTimeout(() => {
      setBottleAddedSuccess(false);
      setIsAddBottleModalOpen(false);
    }, 1500);
  };

  const reviewAggregate = useMemo(
    () => computeCommunityReviewAggregate(reviews, perfume.id, 5),
    [reviews, perfume.id]
  );
  const publishedReviews = useMemo(
    () => reviews.filter(r => r.perfume_id === perfume.id && r.status === 'approved'),
    [reviews, perfume.id]
  );

  const heroReviews = publishedReviews.filter(review => !DEMO_REVIEW_IDS.has(review.id));

  // 15 Des 2026 (referensi Dossier): "You might love" diurutkan dari
  // keluarga + notes bersama (detailDossier.rankYouMightLove, hanya
  // published); "Saran layering" dari kuadran komplementer Edwards
  // yang berbagi notes. Keduanya kosong secara jujur bila data tidak
  // mendukung — tidak ada pasangan karangan.
  const similarPerfumes = useMemo(
    () => rankYouMightLove(perfume, allPerfumes ?? []),
    [allPerfumes, perfume]
  );
  const layeringSuggestions = useMemo(
    () => rankLayeringSuggestions(perfume, allPerfumes ?? []),
    [allPerfumes, perfume]
  );
  const mainNoteList = useMemo(() => deriveMainNotes(perfume), [perfume]);

  // Tahap 2 (§4): keadaan lewat `?state=…`. Diletakkan setelah semua
  // hook di atas, sebelum return, supaya urutan hook tidak berubah.
  // Skeleton baru muncul bila loading melebihi ~300ms (aturan §4).
  const showLoadingSkeleton = useDelayedFlag(previewState === 'loading');
  if (previewState === 'loading' && showLoadingSkeleton) {
    return <ViewSkeleton locale={locale} layout="detail" />;
  }
  if (previewState === 'error') {
    return <ViewError locale={locale} onRetry={onClearPreview ?? (() => {})} />;
  }
  if (previewState === 'empty') {
    // Kembali ke Katalog keluar dari pratinjau juga: bila ?state=empty
    // dibiarkan, Katalog akan menampilkan EmptyState-nya sendiri (0
    // parfum), bukan katalog yang sebenarnya.
    return <ViewNotFound locale={locale} onBack={() => { onClearPreview?.(); onBackToCatalog(); }} />;
  }
  if (previewState === 'empty-filter') {
    return <ViewEmptyResults locale={locale} onClear={onClearPreview ?? (() => {})} />;
  }

  // 15 Des 2026 (referensi Dossier, adopsi 1+2): piramida notes dengan
  // penjelasan awam per tingkat + pill karakter aroma. Pill hanya dari
  // primary_family/secondary_family yang ada di data — tanpa keduanya
  // pill tidak dirender (tidak pernah placeholder/tebakan). Tingkat
  // dengan notes kosong tidak dirender sama sekali.
  const detailCopy = translations[locale].productDetail;
  const characterFamilies = [perfume.primary_family, perfume.secondary_family]
    .map(family => family?.trim())
    .filter((family): family is string => Boolean(family));
  const pyramidTiers = [
    { key: 'top', label: detailCopy.pyramidTopLabel, explainer: detailCopy.pyramidTopExplainer, duration: detailCopy.pyramidTopDuration, dotClass: 'bg-bar', notes: perfume.top_notes },
    { key: 'heart', label: detailCopy.pyramidHeartLabel, explainer: detailCopy.pyramidHeartExplainer, duration: detailCopy.pyramidHeartDuration, dotClass: 'bg-secondary', notes: perfume.heart_notes },
    { key: 'base', label: detailCopy.pyramidBaseLabel, explainer: detailCopy.pyramidBaseExplainer, duration: detailCopy.pyramidBaseDuration, dotClass: 'bg-border', notes: perfume.base_notes },
  ].map(tier => ({ ...tier, noteList: tier.notes.split(',').map(n => n.trim()).filter(Boolean) }))
    .filter(tier => tier.noteList.length > 0);

  const intensityLevelLabel = [
    detailCopy.detailIntensityLevel1, detailCopy.detailIntensityLevel2,
    detailCopy.detailIntensityLevel3, detailCopy.detailIntensityLevel4,
  ][Math.max(0, Math.min(3, perfume.projection_expected - 1))] ?? '';

  // Kartu terkait (You might love / saran layering): satu target
  // ketuk, pill keluarga + gender, tanpa harga/rating di kartu.
  const renderRelatedCard = (rel: SeedPerfume, note?: string, category?: string) => (
    <button key={rel.id} type="button" onClick={() => onSelectPerfume?.(rel.id)}
      data-testid="detail-related-card"
      className="flex min-h-11 flex-col gap-3 rounded-banner border border-hairline bg-card p-3 text-left transition hover:border-bar focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus">
      <span className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-size bg-photo">
        {rel.image_url ? (
          <img src={rel.image_url} alt="" className="h-[82%] w-[82%] object-contain" />
        ) : (
          <Bottle fragranceId={rel.id} name={rel.name} brand={rel.brand}
            size="md" className="h-[82%] [&>svg]:h-full [&>svg]:w-auto" />
        )}
      </span>
      <span className="space-y-1.5">
        <span className="block text-xs font-semibold uppercase tracking-wider text-muted">{rel.brand}</span>
        <span className="block text-[15px] font-bold leading-5 text-ink">{rel.name}</span>
        {(rel.primary_family || rel.gender_label !== 'unknown') && (
          <span className="flex flex-wrap gap-1.5">
            <FamilyPill primaryFamily={rel.primary_family} />
            <GenderTextPill genderLabel={rel.gender_label} locale={locale} />
          </span>
        )}
        <span className="block truncate text-xs text-secondary">{rel.top_notes}</span>
        {category && (
          <span className="inline-flex w-fit rounded-full bg-family-sand px-2.5 py-1 text-xs font-semibold text-ink">{category}</span>
        )}
        {note && <span className="block text-xs font-medium text-warm">{note}</span>}
        {category && (
          <span className="line-clamp-2 block text-xs leading-4 text-secondary">
            {locale === 'id' ? rel.description_id : rel.description_en}
          </span>
        )}
      </span>
    </button>
  );

  const gallerySlideCount = perfume.image_url_2 ? 3 : 2;
  const goToSlide = (index: number) => {
    const clamped = Math.max(0, Math.min(gallerySlideCount - 1, index));
    setGallerySlide(clamped);
    const el = galleryTrackRef.current;
    if (el) {
      const reduced = typeof window !== 'undefined'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollTo({ left: clamped * el.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <div className="space-y-12 md:space-y-16">
      
      <div className="grid gap-5 md:grid-cols-12 md:gap-x-12 md:items-start">
        {/* Header Detail (founder 15 Des 2026): back, pill Search,
            Share Product, bag (+badge nyata), hati tetap terjangkau.
            Semua target ≥44px. */}
        <div data-testid="detail-header" className="flex items-center gap-2 max-md:mx-1 md:col-span-full">
          <button type="button" onClick={onBackToCatalog}
            aria-label={detailCopy.kembaliKeKatalog}
            className="grid size-11 shrink-0 place-items-center text-ink">
            <ArrowLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => (onOpenCatalogSearch ?? onBackToCatalog)()}
            aria-label={detailCopy.detailSearchAria}
            data-testid="detail-search-pill"
            className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-muted/40 bg-white px-4 text-sm font-medium text-muted">
            <Search className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{detailCopy.detailSearchPill}</span>
          </button>
          <button type="button" onClick={handleShare}
            aria-label={detailCopy.detailShareProduct}
            data-testid="detail-share-button"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-muted/40 bg-white text-ink">
            <Share2 className="size-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={onOpenBag}
            aria-label={fmt(detailCopy.detailBagAria, bagCount)}
            data-testid="detail-bag-button"
            className="relative grid size-11 shrink-0 place-items-center rounded-full border border-muted/40 bg-white text-ink">
            <ShoppingBag className="size-5" aria-hidden="true" />
            {bagCount > 0 && (
              <span data-testid="detail-bag-badge" aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 grid min-h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-bold text-white">
                {bagCount}
              </span>
            )}
          </button>
          <button type="button" onClick={onToggleWishlist} aria-pressed={isWishlisted}
            aria-label={detailCopy.addWishlist}
            className={`grid size-11 shrink-0 place-items-center rounded-full border bg-white ${isWishlisted ? 'border-wishlist/20 text-wishlist' : 'border-muted/40 text-ink'}`}>
            <Heart className={`size-5 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        </div>

        <div className="min-w-0 space-y-3 md:col-span-5">
          {/* Galeri carousel ala Dossier: slide 1 foto produk, slide 2
              panel infografis notes dirender sebagai UI dari data,
              slide 3 hanya bila foto kedua nyata ada di data. Desktop
              memakai carousel yang sama (bukan thumbnail terpisah). */}
          <div data-testid="detail-gallery" role="region" aria-roledescription="carousel"
            aria-label={detailCopy.detailGalleryLabel} className="relative max-md:mx-1">
            <div ref={galleryTrackRef} tabIndex={0}
              aria-label={detailCopy.detailGalleryLabel}
              onScroll={event => {
                const el = event.currentTarget;
                if (el.clientWidth > 0) setGallerySlide(Math.round(el.scrollLeft / el.clientWidth));
              }}
              onKeyDown={event => {
                if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
                event.preventDefault();
                goToSlide(gallerySlide + (event.key === 'ArrowRight' ? 1 : -1));
              }}
              className="flex snap-x snap-mandatory overflow-x-auto rounded-hero motion-safe:scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 md:gap-3 md:overflow-visible md:rounded-none">
              <div role="group" aria-roledescription="slide"
                aria-label={fmt(detailCopy.detailSlideOf, 1, gallerySlideCount)}
                className="relative isolate grid aspect-square w-full shrink-0 snap-center place-items-center overflow-hidden bg-photo md:rounded-hero">
                <span aria-hidden="true" className="display-watermark absolute top-0 left-1/2 -translate-x-1/2 whitespace-nowrap uppercase text-[clamp(40px,11vw,72px)]">
                  {perfume.primary_family || perfume.name}
                </span>
                <div className="relative flex h-[76%] w-[80%] -rotate-12 items-center justify-center">
                  {perfume.image_url ? (
                    <img src={perfume.image_url} alt={`${perfume.brand} ${perfume.name}`}
                      className="h-full w-full object-contain" />
                  ) : (
                    <Bottle fragranceId={perfume.id} name={perfume.name} brand={perfume.brand}
                      size="lg" className="h-full [&>svg]:h-full [&>svg]:w-auto" />
                  )}
                </div>
                <button type="button" onClick={() => setIsGalleryOpen(true)} aria-haspopup="dialog"
                  className="absolute bottom-3 left-1/2 flex min-h-11 -translate-x-1/2 items-center rounded-full bg-white px-5 text-xs font-semibold text-ink">
                  {locale === 'id' ? 'Lihat foto' : 'View photos'}
                </button>
              </div>

              <div role="group" aria-roledescription="slide"
                aria-label={fmt(detailCopy.detailSlideOf, 2, gallerySlideCount)}
                data-testid="detail-gallery-notes"
                className="flex aspect-square w-full shrink-0 snap-center flex-col justify-center gap-4 overflow-hidden bg-family-sand p-6 md:aspect-auto md:overflow-visible md:rounded-hero">
                {characterFamilies.length > 0 && (
                  <p className="inline-flex w-fit max-w-full items-center rounded-full bg-paper px-4 py-2 text-[14px] font-medium text-ink">
                    {fmt(detailCopy.scentCharacter, characterFamilies.join(' · '))}
                  </p>
                )}
                {mainNoteList.length > 0 && (
                  <div>
                    <p className="label-caps text-muted">{detailCopy.detailMainNotes}</p>
                    <ul className="mt-2 flex flex-wrap gap-4">
                      {mainNoteList.map(note => (
                        <li key={note} className="flex w-16 flex-col items-center gap-1 text-center">
                          <NoteCategoryIcon category={noteCategory(note)} className="size-8 text-ink" />
                          <span className="text-xs font-medium leading-4 text-ink">{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <dl className="space-y-1.5 text-sm text-ink">
                  {pyramidTiers.map(tier => (
                    <div key={tier.key} className="flex gap-2">
                      <dt className="shrink-0 font-bold">{tier.label}:</dt>
                      <dd className="min-w-0">{tier.noteList.join(', ')}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {perfume.image_url_2 && (
                <div role="group" aria-roledescription="slide"
                  aria-label={fmt(detailCopy.detailSlideOf, 3, gallerySlideCount)}
                  className="relative grid aspect-square w-full shrink-0 snap-center place-items-center overflow-hidden bg-photo md:rounded-hero">
                  <img src={perfume.image_url_2} alt={`${perfume.brand} ${perfume.name} — ${detailCopy.detailGallerySecondPhoto}`}
                    className="h-full w-full object-contain" />
                </div>
              )}
            </div>
            <div className="mt-1 flex items-center justify-center md:hidden">
              {Array.from({ length: gallerySlideCount }, (_, i) => (
                <button key={i} type="button" onClick={() => goToSlide(i)}
                  aria-label={fmt(detailCopy.detailSlideOf, i + 1, gallerySlideCount)}
                  aria-current={gallerySlide === i ? 'true' : undefined}
                  data-testid={`detail-gallery-dot-${i}`}
                  className="grid size-11 place-items-center">
                  <span aria-hidden="true"
                    className={`rounded-full transition-all motion-reduce:transition-none ${gallerySlide === i ? 'h-2 w-6 bg-ink' : 'size-2 bg-muted/50'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-6 md:col-span-7">
          <div className="space-y-3 max-md:mx-1">
            <div className="label-caps flex flex-wrap items-center gap-2 text-muted">
              <button type="button" onClick={() => onFilterByBrand(perfume.brand)} className="uppercase hover:underline">
                {perfume.brand}
              </button>
              {perfume.primary_family && (
                <>
                  <span>·</span>
                  <button type="button" onClick={() => onFilterByFamily(perfume.primary_family ?? '')} className="uppercase hover:underline">
                    {perfume.primary_family}
                  </button>
                </>
              )}
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
              <h1 className="text-detail-title min-w-0 break-words text-ink">{perfume.name}</h1>
              <p className="text-price-detail shrink-0 text-ink sm:text-right">
                {formatPriceOrNoData(perfume.reference_price_idr, translations[locale].productDetail.hargaBelumTersedia, locale)}
              </p>
            </div>
            {heroReviews.length > 0 && (
              <p className="flex items-center gap-1.5 text-sm text-ink">
                <Star className="size-4 fill-current" aria-hidden="true" />
                {(heroReviews.reduce((sum, review) => sum + review.rating, 0) / heroReviews.length).toFixed(1)}
                <span className="text-muted">({heroReviews.length} {translations[locale].productDetail.ulasan})</span>
              </p>
            )}
            {/* Meta + pill ukuran dari data produk ini saja (varian,
                atau reference_price_size_ml). Dulu pill hardcoded
                30/50/100 sehingga meta "EDP · 200 ml" bertabrakan
                dengan pill — sekarang keduanya sizesForProduct. */}
            <p data-testid="detail-meta-line" className="font-mono text-[14px] text-secondary tabular-nums">
              {[perfume.concentration, sizesForProduct.length > 0 ? `${selectedSize} ml` : detailCopy.detailSizeNoData]
                .filter(Boolean).join(' · ')}
            </p>

            <div className="flex items-center justify-between gap-2">
              <h2 id="detail-size-label" className="text-sm font-bold text-ink">{locale === 'id' ? 'Ukuran' : 'Size'}</h2>
              <button type="button" onClick={() => setIsGuideOpen(true)}
                className="min-h-11 text-xs font-medium text-secondary underline underline-offset-2">
                {detailCopy.sizeGuideLink}
              </button>
            </div>
            {sizesForProduct.length > 0 ? (
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="detail-size-label" data-testid="detail-size-pills">
                {sizesForProduct.map(size => {
                  const selected = selectedSize === size;
                  return (
                    <button key={size} type="button" aria-label={`${size} ml`}
                      aria-pressed={selected} onClick={() => setSelectedSize(size)}
                      className={`grid min-h-11 min-w-11 place-items-center rounded-size border px-3 text-sm font-bold ${selected ? 'border-ink bg-ink text-white' : 'border-muted/40 bg-white text-ink'}`}>
                      {size}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-secondary">{detailCopy.detailSizeNoData}</p>
            )}
            {onAddToBag && (
              <div className="flex items-center gap-3 pt-1">
                <a href="/bag" aria-label="Bag"
                  onClick={event => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    onOpenBag();
                  }}
                  className="grid size-14 shrink-0 place-items-center rounded-full border border-muted/40 bg-white text-ink">
                  <ShoppingBag className="size-5" aria-hidden="true" />
                </a>
                <button type="button" onClick={onAddToBag} data-testid="detail-add-to-bag"
                  className="flex h-14 flex-1 items-center justify-between gap-2 rounded-full bg-ink pl-5 pr-2 text-[15px] font-bold text-white">
                  {translations[locale].productDetail.addToBag}
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-ink" aria-hidden="true">
                    <ArrowRight className="size-5" />
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Finder box tetap terlihat di atas akordeon. */}
          <div className="space-y-2">
            {savedQuiz.hasRealAnswers ? (
              <div className="bg-card border border-hairline p-5 mt-2 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-bar shrink-0" aria-hidden="true" />
                <p className="display-md text-ink">
                  {fmt(translations[locale].common.matchPercent, calculateMatchScore(perfume, savedQuiz.answers).matchScore)}
                </p>
              </div>
            ) : (
              <div className="text-[12px] text-secondary bg-surface border border-hairline p-4 mt-2 flex flex-wrap items-center justify-between gap-3">
                <span>{translations[locale].common.coldStartBanner}</span>
                {onGoToFinder && (
                  <button
                    type="button"
                    onClick={onGoToFinder}
                    aria-label={translations[locale].common.finderButtonAria}
                    className="min-h-[44px] px-3 py-1.5 rounded-none border border-bar text-xs font-semibold flex items-center gap-1.5 bg-card hover:bg-surface cursor-pointer shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{translations[locale].common.finderButton}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Akordeon Detail ala Dossier (15 Des 2026): Notes Aroma
              terbuka default → Tentang → Info pembelian → FAQ.
              Harga/CTA/ukuran tetap di atas, tidak diduplikasi. */}
          <div data-testid="detail-accordions" className="divide-y divide-hairline border-y border-hairline">
            <AccordionSection id="notes" title={detailCopy.detailAccordionNotes}
              open={openAccordion === 'notes'}
              onToggle={() => setOpenAccordion(openAccordion === 'notes' ? null : 'notes')}>
              {(pyramidTiers.length > 0 || characterFamilies.length > 0) && (
              <div data-testid="detail-notes-pyramid" className="space-y-4">
                <div className="space-y-0.5">
                  <h3 className="text-ink">{detailCopy.piramidaAroma}</h3>
                  <p className="text-[14px] leading-[20px] text-warm">
                    {detailCopy.strukturKomposisiNotesTigaBaris}
                  </p>
                </div>

                {characterFamilies.length > 0 && (
                  <p data-testid="detail-character-pill"
                    className="inline-flex max-w-full items-center rounded-full bg-paper px-4 py-2 text-[14px] font-medium text-ink">
                    {fmt(detailCopy.scentCharacter, characterFamilies.join(' · '))}
                  </p>
                )}

                {mainNoteList.length > 0 && (
                  <div data-testid="detail-main-notes">
                    <p className="label-caps text-muted">{detailCopy.detailMainNotes}</p>
                    <ul className="mt-3 flex flex-wrap gap-4">
                      {mainNoteList.map(note => (
                        <li key={note} className="flex w-16 flex-col items-center gap-1 text-center">
                          <NoteCategoryIcon category={noteCategory(note)} className="size-9 text-ink" />
                          <span className="text-xs font-medium leading-4 text-ink">{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-2.5">
                  {pyramidTiers.map(tier => (
                    <div key={tier.key} className="flex flex-col gap-3 rounded-size bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="shrink-0 space-y-1 sm:w-52">
                        <div className="flex items-center gap-2">
                          <BottleTierIcon className="size-4 shrink-0 text-ink" />
                          <span className={`inline-block h-2 w-2 ${tier.dotClass}`} aria-hidden="true"></span>
                          <p className="text-[12px] font-bold uppercase tracking-wider text-ink">{tier.label}</p>
                        </div>
                        <p className="text-[13px] leading-[18px] text-warm">{tier.explainer}</p>
                        <span className="block font-mono text-[12px] text-secondary">{tier.duration}</span>
                      </div>
                      <div className="flex flex-1 flex-wrap gap-2">
                        {tier.noteList.map(note => (
                          <button
                            key={note}
                            type="button"
                            onClick={() => onFilterByNote(note)}
                            className="inline-flex min-h-11 items-center rounded-full bg-gray-100 px-4 text-[13px] font-medium text-ink transition hover:bg-photo focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus active:scale-[0.97]"
                          >
                            {note}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              )}
            </AccordionSection>

            <AccordionSection id="about" title={detailCopy.detailAccordionAbout}
              open={openAccordion === 'about'}
              onToggle={() => setOpenAccordion(openAccordion === 'about' ? null : 'about')}>
              <div className="space-y-5" data-testid="detail-product-details">
                <div className="space-y-2">
                  <p ref={descRef} className={`text-[16px] leading-[28px] text-secondary ${isDescExpanded ? '' : 'line-clamp-2'}`}>
                    {locale === 'id' ? perfume.description_id : perfume.description_en}
                  </p>
                  {descNeedsToggle && (
                    <button
                      type="button"
                      onClick={() => setIsDescExpanded(v => !v)}
                      aria-expanded={isDescExpanded}
                      className="min-h-[44px] text-[14px] font-medium text-ink underline underline-offset-2 cursor-pointer transition active:scale-[0.97]"
                    >
                      {isDescExpanded ? detailCopy.showLess : detailCopy.readMore}
                    </button>
                  )}
                </div>

                {/* Intensitas: segmen terisi = projection_expected/4,
                    hanya di sini (kartu statistik pastel lama dihapus
                    supaya stat yang sama tidak tampil dua desain).
                    Tanpa data valid → pesan jujur, bukan segmen karangan. */}
                <div data-testid="detail-intensity" className="space-y-2">
                  <p className="text-sm font-bold text-ink">{detailCopy.detailIntensityLabel}</p>
                  {Number.isInteger(perfume.projection_expected) && perfume.projection_expected >= 1 && perfume.projection_expected <= 4 ? (
                    <>
                      <div className="flex gap-1.5" role="img"
                        aria-label={`${detailCopy.detailIntensityLabel}: ${fmt(detailCopy.projectionLevel, perfume.projection_expected)} — ${intensityLevelLabel}`}>
                        {[1, 2, 3, 4].map(segment => (
                          <span key={segment} aria-hidden="true" data-filled={segment <= perfume.projection_expected ? 'true' : 'false'}
                            className={`h-2 flex-1 rounded-full ${segment <= perfume.projection_expected ? 'bg-ink' : 'bg-photo'}`} />
                        ))}
                      </div>
                      <p className="text-sm text-secondary">
                        {intensityLevelLabel} · {fmt(detailCopy.projectionLevel, perfume.projection_expected)}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-secondary">{detailCopy.detailIntensityNoData}</p>
                  )}
                  <p className="text-sm text-secondary">
                    {detailCopy.detailLongevityExpected}: {perfume.longevity_expected_band && perfume.longevity_expected_band !== 'unknown'
                      ? perfume.longevity_expected_band
                      : detailCopy.detailLongevityNoData}
                  </p>
                </div>

                <dl className="space-y-3 text-[14px] leading-[22px]">
                  {perfume.concentration && (
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                      <dt className="text-secondary shrink-0">{detailCopy.detailRowConcentration}</dt>
                      <dd className="text-ink font-medium sm:text-right">{perfume.concentration}</dd>
                    </div>
                  )}
                  {genderPillLabel(perfume.gender_label, locale) && (
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                      <dt className="text-secondary shrink-0">{detailCopy.detailGenderRow}</dt>
                      <dd className="text-ink font-medium sm:text-right">{genderPillLabel(perfume.gender_label, locale)}</dd>
                    </div>
                  )}
                  {perfume.primary_family && (
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                      <dt className="text-secondary shrink-0">{detailCopy.detailRowFamily}</dt>
                      <dd className="text-ink font-medium sm:text-right">
                        {[perfume.primary_family, perfume.secondary_family].filter(Boolean).join(' · ')}
                      </dd>
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                    <dt className="text-secondary shrink-0">{detailCopy.tropicalClimate}</dt>
                    <dd className="text-ink font-medium sm:text-right tabular-nums">
                      {perfume.heat_suitability != null ? fmt(detailCopy.heatScore, perfume.heat_suitability) : detailCopy.iklimTanpaData}
                    </dd>
                  </div>
                  {perfume.origin && (
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                      <dt className="text-secondary shrink-0">{detailCopy.detailRowOrigin}</dt>
                      <dd className="text-ink font-medium sm:text-right">{perfume.origin === 'ID' ? 'Lokal Indonesia' : 'Global / Internasional'}</dd>
                    </div>
                  )}
                  {perfume.release_year && (
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                      <dt className="text-secondary shrink-0">{detailCopy.detailRowYear}</dt>
                      <dd className="text-ink font-medium sm:text-right tabular-nums">{perfume.release_year}</dd>
                    </div>
                  )}
                  {perfume.price_checked_date && (
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                      <dt className="text-secondary shrink-0">{detailCopy.detailRowPrice}</dt>
                      <dd className="text-ink font-medium sm:text-right">
                        {fmt(translations[locale].common.priceCheckedOn, formatCheckedDate(perfume.price_checked_date, locale))}
                      </dd>
                    </div>
                  )}
                  {perfume.brand_claims && (
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                      <dt className="text-secondary shrink-0">{detailCopy.detailRowBrandClaims}</dt>
                      <dd className="text-ink font-medium sm:text-right">
                        {perfume.brand_claims.replace(/^Klaim Brand:\s*/, '')}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </AccordionSection>

            <AccordionSection id="buying" title={detailCopy.detailAccordionBuying}
              open={openAccordion === 'buying'}
              onToggle={() => setOpenAccordion(openAccordion === 'buying' ? null : 'buying')}>
              <div className="space-y-3 text-[14px] leading-[22px] text-secondary">
                <p>{detailCopy.detailBuyingFullSize}</p>
                <p>{detailCopy.detailBuyingDecant}</p>
                <p>{detailCopy.detailBuyingGated}</p>
                <p className="text-[12px]">{AFFILIATE_DISCLOSURE[locale]}</p>
              </div>
            </AccordionSection>

            <AccordionSection id="faq" title={detailCopy.detailAccordionFaq}
              open={openAccordion === 'faq'}
              onToggle={() => setOpenAccordion(openAccordion === 'faq' ? null : 'faq')}>
              <dl className="space-y-4 text-[14px] leading-[22px]">
                {[
                  [detailCopy.detailFaqQ1, detailCopy.detailFaqA1],
                  [detailCopy.detailFaqQ2, detailCopy.detailFaqA2],
                  [detailCopy.detailFaqQ3, detailCopy.detailFaqA3],
                ].map(([question, answer]) => (
                  <div key={question} className="space-y-1">
                    <dt className="font-bold text-ink">{question}</dt>
                    <dd className="text-secondary">{answer}</dd>
                  </div>
                ))}
              </dl>
            </AccordionSection>
          </div>

          {/* Real Wearers vs Official Claims */}
          <div className="space-y-5 bg-surface p-6 md:p-8 border border-hairline">
            {/* Fase N4 (Y5): judul seksi satu suara Fraunces — class
                font-sans di h3 ini menimpa aturan h3 di index.css
                (Fraunces 24/28.8/800); tanpa override, h3 memakai
                suara display yang sama dengan h1/h2. */}
            <h3 className="text-ink">
              {translations[locale].productDetail.validasiKomunitas}
            </h3>
            <p className="text-[14px] leading-[20px] text-secondary">
              {translations[locale].productDetail.ulasanPemakaiNyataVsKlaimResmiBrand}
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {perfume.brand_claims ? (
                <div className="bg-paper p-4 border border-hairline space-y-2">
                  <span className="label-caption block">
                    {translations[locale].productDetail.klaimResmiBrand}
                  </span>
                  <p className="text-[14px] text-secondary italic leading-relaxed">
                    "{perfume.brand_claims}"
                  </p>
                  <span className="text-[12px] text-secondary block">
                    {translations[locale].productDetail.sumberMateriPeluncuranResmiBrand}
                  </span>
                </div>
              ) : null}

              <div className="bg-paper p-4 border border-hairline space-y-2">
                <span className="text-[12px] uppercase tracking-wider font-medium text-ink block">
                  {translations[locale].productDetail.dataPemakaiSenstoria}
                </span>
                {reviewAggregate.hasEnoughReviews ? (
                  <>
                    <p className="text-[14px] font-medium text-ink">
                      {reviewAggregate.totalPublishedReviews} {translations[locale].productDetail.ulasanKomunitas} ({reviewAggregate.averageRating?.toFixed(1)} ★)
                    </p>
                    <div className="text-[12px] text-secondary space-y-1">
                      <p>• {translations[locale].productDetail.ketahananNyataKulit} {reviewAggregate.longevityDominantBand}</p>
                      <p>• {translations[locale].productDetail.proyeksiAroma} {reviewAggregate.sillageDominant}</p>
                      <p>• {reviewAggregate.repurchaseYesRatePct}% {translations[locale].productDetail.bersediaMembeliBotolPenuhKembali}</p>
                    </div>
                  </>
                ) : (
                  <div className="py-1 space-y-1">
                    <p className="text-[14px] font-medium text-secondary">
                      {translations[locale].productDetail.belumCukupUlasan}
                    </p>
                    <p className="text-[12px] text-secondary leading-relaxed">
                      {translations[locale].productDetail.memerlukanMinimal5UlasanTerpublikasiU}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tropical Climate Wear Guide */}
          <div className="border border-hairline bg-card p-6 md:p-8 space-y-4">
            <span className="label-caption flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-bar" />
              <span>{translations[locale].productDetail.tropicalGuideHeading}</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3 bg-surface border border-hairline space-y-1">
                <p className="font-medium text-[14px] text-ink">{translations[locale].productDetail.climateOutdoor}</p>
                <p className="text-[12px] text-secondary leading-relaxed">{translations[locale].productDetail.climateOutdoorTip}</p>
              </div>
              <div className="p-3 bg-surface border border-hairline space-y-1">
                <p className="font-medium text-[14px] text-ink">{translations[locale].productDetail.climateOffice}</p>
                <p className="text-[12px] text-secondary leading-relaxed">{translations[locale].productDetail.climateOfficeTip}</p>
              </div>
              <div className="p-3 bg-surface border border-hairline space-y-1">
                <p className="font-medium text-[14px] text-ink">{translations[locale].productDetail.climateNight}</p>
                <p className="text-[12px] text-secondary leading-relaxed">{translations[locale].productDetail.climateNightTip}</p>
              </div>
            </div>
          </div>

          {/* Affiliate Outbound Buttons & Secondary Actions */}
          <div ref={mainBuySectionRef} className="space-y-3 pt-2">
            <p className="text-[14px] font-medium text-ink">
              {translations[locale].productDetail.buyViaPartners}
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a 
                href={`/go/${perfume.id}?platform=shopee&src=product_detail`}
                target="_blank"
                rel="sponsored nofollow noopener"
                className="min-h-[48px] h-12 bg-bar hover:bg-ink text-paper flex items-center justify-center gap-2 font-medium text-[14px] transition rounded-full"
              >
                <span>{translations[locale].productDetail.buyShopeeMall}</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <a 
                href={`/go/${perfume.id}?platform=tokopedia&src=product_detail`}
                target="_blank"
                rel="sponsored nofollow noopener"
                className="min-h-[48px] h-12 border border-border hover:bg-surface text-ink flex items-center justify-center gap-2 font-medium text-[14px] transition"
              >
                <span>{translations[locale].productDetail.buyTokopediaOfficial}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* Secondary Action Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-hairline pt-5 mt-2">
              <button
                onClick={() => setIsSizeSheetOpen(true)}
                className="min-h-[44px] border border-border hover:bg-surface text-[12px] font-medium text-ink flex items-center justify-center gap-1.5 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{translations[locale].productDetail.addToWardrobe}</span>
              </button>

            </div>

            <p className="text-[12px] text-secondary leading-relaxed pt-1">
              {AFFILIATE_DISCLOSURE[locale]}
            </p>
          </div>

          <div className="flex items-stretch gap-2">
            <button
              onClick={onToggleCompare}
              className={`max-lg:flex-1 max-lg:justify-center min-h-[44px] px-3 py-1.5 border text-[12px] font-medium flex items-center gap-1.5 transition ${
                isCompared ? 'bg-bar text-paper border-bar' : 'border-border text-ink hover:bg-surface'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{isCompared ? translations[locale].productDetail.inComparison : translations[locale].productDetail.compareAction}</span>
            </button>

            <button
              onClick={handleShare}
              className="max-lg:flex-1 max-lg:justify-center min-h-[44px] px-3 py-1.5 border border-border hover:bg-surface text-[12px] text-ink font-medium flex items-center gap-1.5 transition"
              title={translations[locale].productDetail.shareScentTitle}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{translations[locale].productDetail.shareButton}</span>
            </button>
          </div>
          <div className="w-full flex items-center justify-between text-[12px] font-mono uppercase bg-paper px-3 py-1.5 border border-hairline text-secondary">
            {perfume.origin && <span>{perfume.origin === 'ID' ? 'Lokal Indonesia' : 'Global / Internasional'}</span>}
            {perfume.release_year && <span className="tabular-nums">{perfume.release_year}</span>}
            <span>{perfume.market_tier}</span>
          </div>

          <div className="text-center space-y-1 w-full border-t border-hairline pt-4">
            <div className="flex items-center justify-center gap-1.5 text-[12px] text-ink font-medium">
              <ShieldCheck className="w-4 h-4 text-bar" />
              <span>{translations[locale].productDetail.kurasiIndependenSenstoria}</span>
            </div>
            <p className="text-[12px] text-secondary leading-relaxed">
              {translations[locale].productDetail.promoFreeNote}
            </p>
          </div>
        </div>
      </div>

      {/* ── MODERATED REVIEWS SECTION (Sprint 4: stories excerpt removed) ── */}
      {(() => {
        return (
          <div className="border-t border-hairline pt-10 md:pt-12 space-y-8">
            
            {/* Header & Overall Summary */}
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
              <div className="space-y-1">
                <span className="label-caption block">
                  {translations[locale].productDetail.evaluasiKomunitasIndependen}
                </span>
                <h2 className="font-display text-ink">
                  {translations[locale].productDetail.ulasanMultiKriteriaCeritaAroma}
                </h2>
                <p className="text-[14px] text-secondary">
                  {translations[locale].productDetail.dataKetahananNyataKulitJejakAromaDan}
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {onOpenStoryModal && (
                  <button
                    onClick={() => onOpenStoryModal(perfume.id)}
                    className="px-4 py-2 bg-surface hover:bg-paper border border-border text-[12px] font-medium text-ink flex items-center gap-1.5 transition"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-bar" />
                    <span>{translations[locale].productDetail.tulisCerita}</span>
                  </button>
                )}

                {onOpenReviewModal && (
                  <button
                    onClick={() => onOpenReviewModal(perfume.id)}
                    className="px-4 py-2 bg-bar hover:bg-ink text-paper text-[12px] font-medium flex items-center gap-1.5 transition rounded-full"
                  >
                    <Star className="w-3.5 h-3.5 text-paper" />
                    <span>{translations[locale].productDetail.tulisUlasanParfumIni}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Scorecard Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-paper border border-hairline p-5">
              
              {/* Average Rating */}
              <div className="space-y-1">
                <span className="text-[12px] font-mono uppercase text-secondary block">
                  {translations[locale].productDetail.rataRataKomunitas}
                </span>
                {reviewAggregate.hasEnoughReviews ? (
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 fill-bar text-bar" />
                    <span className="font-display text-[24px] leading-[32px] font-normal text-ink tabular-nums">
                      {reviewAggregate.averageRating?.toFixed(1)}
                    </span>
                    <span className="text-secondary font-mono text-[12px] tabular-nums">
                      ({reviewAggregate.totalPublishedReviews})
                    </span>
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    <span className="text-[13px] font-medium text-secondary block">
                      {translations[locale].productDetail.belumCukupUlasan}
                    </span>
                    <span className="text-[12px] text-secondary font-mono block">
                      ({reviewAggregate.totalPublishedReviews} {translations[locale].productDetail.ulasan})
                    </span>
                  </div>
                )}
              </div>

              {/* Longevity Consensus */}
              <div className="space-y-1">
                <span className="text-[12px] font-mono uppercase text-secondary block">
                  {translations[locale].productDetail.ketahananKulit}
                </span>
                {reviewAggregate.hasEnoughReviews ? (
                  <>
                    <p className="font-medium text-[14px] text-ink">
                      {reviewAggregate.longevityDominantBand}
                    </p>
                    <span className="text-[12px] text-secondary block">
                      {translations[locale].productDetail.konsensusIklimTropis}
                    </span>
                  </>
                ) : (
                  <p className="text-[13px] text-secondary">
                    {translations[locale].productDetail.belumCukupUlasan}
                  </p>
                )}
              </div>

              {/* Sillage Projection */}
              <div className="space-y-1">
                <span className="text-[12px] font-mono uppercase text-secondary block">
                  {translations[locale].productDetail.jejakAromaSillage}
                </span>
                {reviewAggregate.hasEnoughReviews ? (
                  <>
                    <p className="font-medium text-[14px] text-ink capitalize">
                      {reviewAggregate.sillageDominant}
                    </p>
                    <span className="text-[12px] text-secondary block">
                      {translations[locale].productDetail.ramahRuangTertutupAc}
                    </span>
                  </>
                ) : (
                  <p className="text-[13px] text-secondary">
                    {translations[locale].productDetail.belumCukupUlasan}
                  </p>
                )}
              </div>

              {/* Repurchase Rate */}
              <div className="space-y-1">
                <span className="text-[12px] font-mono uppercase text-secondary block">
                  {translations[locale].productDetail.niatBeliUlang}
                </span>
                {reviewAggregate.hasEnoughReviews ? (
                  <>
                    <p className="font-medium text-[14px] text-ink tabular-nums">
                      {reviewAggregate.repurchaseYesRatePct}% {translations[locale].productDetail.pastiBeliLagi}
                    </p>
                    <span className="text-[12px] text-secondary block">
                      {translations[locale].productDetail.tingkatKepuasanTinggi}
                    </span>
                  </>
                ) : (
                  <p className="text-[13px] text-secondary">
                    {translations[locale].productDetail.belumCukupUlasan}
                  </p>
                )}
              </div>

            </div>

            {/* Nike Fase 3: slider konsensus ketahanan — padanan slider
                "kecocokan ukuran" Nike (mis. Fits Small–Runs Large):
                penanda hitam di pita dominan dari ulasan yang sudah
                terbit. Bila ulasan belum cukup (kurang dari 5
                terpublikasi), slider tampil tanpa penanda + catatan
                jujur — tidak ada konsensus yang ditebak. Skala 5 pita
                mengikuti nilai longevity_band ulasan ('<3 jam' s.d.
                '>12 jam'). */}
            <div className="bg-card border border-hairline p-5 space-y-3" data-testid="detail-longevity-slider">
              <span className="text-[12px] font-mono uppercase text-secondary block">
                {translations[locale].productDetail.ketahananKulit}
              </span>
              {reviewAggregate.totalPublishedReviews === 0 ? (
                // Fase N4 (D6 — N-06): 0 ulasan → track disembunyikan;
                // hanya pesan jujur + CTA "Tulis Ulasan". Track kosong
                // menyiratkan skala tanpa konsensus; tidak ada yang ditebak.
                // (1–4 ulasan tetap menampilkan track tanpa penanda +
                // "Belum cukup ulasan" seperti sebelumnya.)
                <div className="space-y-3">
                  <p className="text-[14px] text-secondary">
                    {translations[locale].productDetail.belumCukupUlasan}
                  </p>
                  {onOpenReviewModal && (
                    <button
                      type="button"
                      onClick={() => onOpenReviewModal(perfume.id)}
                      className="min-h-[44px] px-5 bg-bar hover:bg-ink text-paper text-[12px] font-medium rounded-full transition"
                    >
                      {translations[locale].productDetail.detailWriteReview}
                    </button>
                  )}
                </div>
              ) : (
                (() => {
                const bands = ['<3 jam', '3-6 jam', '6-8 jam', '8-12 jam', '>12 jam'];
                const bandLabel = (b: string) => b.replace(' jam', locale === 'id' ? ' jam' : ' h');
                const dominantIdx = reviewAggregate.hasEnoughReviews
                  ? bands.indexOf(reviewAggregate.longevityDominantBand ?? '6-8 jam')
                  : -1;
                return (
                  <>
                    <div
                      className="relative"
                      role="img"
                      aria-label={reviewAggregate.hasEnoughReviews
                        ? `${translations[locale].productDetail.ketahananKulit}: ${reviewAggregate.longevityDominantBand}`
                        : translations[locale].productDetail.ketahananKulit}
                    >
                      <div className="h-1.5 bg-gray-100 border border-hairline relative">
                        {dominantIdx >= 0 && (
                          <span
                            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-bar border-2 border-white shadow"
                            style={{ left: `${(dominantIdx / (bands.length - 1)) * 100}%` }}
                          />
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between text-[12px] font-mono text-secondary">
                      {bands.map(b => (
                        <span key={b} className={dominantIdx >= 0 && bands[dominantIdx] === b ? 'text-ink font-bold' : undefined}>
                          {bandLabel(b)}
                        </span>
                      ))}
                    </div>
                    {reviewAggregate.hasEnoughReviews ? (
                      <p className="text-[12px] text-secondary">
                        {translations[locale].productDetail.konsensusIklimTropis} {reviewAggregate.longevityDominantBand}
                      </p>
                    ) : (
                      <p className="text-[12px] text-secondary">
                        {translations[locale].productDetail.belumCukupUlasan}
                      </p>
                    )}
                  </>
                );
                })()
              )}
            </div>

            {/* Reviews List */}
            <div className="space-y-4">
              <span className="label-caption block">
                {fmt(translations[locale].productDetail.ulasanPengguna0, reviewAggregate.totalPublishedReviews)}
              </span>

              {publishedReviews.length === 0 ? (
                <div className="p-8 bg-card border border-hairline text-center space-y-3">
                  <p className="text-[14px] text-secondary">
                    {translations[locale].productDetail.belumAdaUlasanTerperinciUntukWewangia}
                  </p>
                  {onOpenReviewModal && (
                    <button
                      onClick={() => onOpenReviewModal(perfume.id)}
                      className="px-5 py-2.5 bg-bar hover:bg-ink text-paper text-[12px] font-medium rounded-full"
                    >
                      {translations[locale].productDetail.tulisUlasanPertama}
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {publishedReviews.map(r => (
                    <div key={r.id} className="bg-card border border-hairline p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                        <div className="flex items-center gap-2 text-[12px]">
                          <span className="font-medium text-ink">{r.user_name}</span>
                          {r.user_badge && (
                            <span className="bg-surface text-ink text-[12px] font-mono px-2 py-0.5 border border-hairline">
                              ✓ {r.user_badge}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 font-mono text-[12px] text-ink tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-bar text-bar" />
                          <span>{r.rating.toFixed(1)} / 5.0</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[12px] bg-surface p-3 border border-hairline">
                        <div>
                          <span className="text-secondary block">{translations[locale].admin.reviewLongevity}</span>
                          <span className="font-medium text-ink">{r.longevity_band}</span>
                        </div>
                        <div>
                          <span className="text-secondary block">{translations[locale].productDetail.reviewSillageLabel}</span>
                          <span className="font-medium text-ink capitalize">{r.sillage}</span>
                        </div>
                        <div>
                          <span className="text-secondary block">{translations[locale].productDetail.repurchaseLabel}</span>
                          <span className="font-medium text-ink">{r.repurchase_intent === 'yes_definitely' ? translations[locale].productDetail.repurchaseYes : translations[locale].productDetail.repurchaseMaybe}</span>
                        </div>
                        <div>
                          <span className="text-secondary block">{translations[locale].productDetail.formatLabel}</span>
                          <span className="font-medium text-ink">{r.format_used === 'full_bottle' ? translations[locale].productDetail.fullBottle : translations[locale].productDetail.decantFormat}</span>
                        </div>
                      </div>

                      <h4 className="font-sans text-[16px] leading-[22px] font-medium text-ink">{r.title}</h4>
                      <p className="text-[14px] text-secondary leading-relaxed">
                        {r.review_text}
                      </p>

                      {(r.pros || r.cons) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px] pt-1">
                          {r.pros && r.pros.length > 0 && (
                            <div className="text-ink space-y-0.5">
                              <span className="font-medium uppercase block text-secondary">{translations[locale].productDetail.prosLabel}</span>
                              {r.pros.map((p: string, i: number) => <p key={i}>• {p}</p>)}
                            </div>
                          )}
                          {r.cons && r.cons.length > 0 && (
                            <div className="text-secondary space-y-0.5">
                              <span className="font-medium uppercase block text-secondary">{translations[locale].productDetail.consLabel}</span>
                              {r.cons.map((c: string, i: number) => <p key={i}>• {c}</p>)}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex justify-between items-center text-[12px] text-secondary pt-2 border-t border-hairline">
                        <span className="tabular-nums font-mono">{new Date(r.created_at).toLocaleDateString(translations[locale].app.idId, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        <span className="flex items-center gap-1">
                          <ThumbsUp className="w-3.5 h-3.5 text-secondary" />
                          <span className="tabular-nums font-mono">{fmt(translations[locale].productDetail.helpfulCount, r.helpful_count ?? 0)}</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        );
      })()}

      {/* ── YOU MIGHT LOVE (15 Des 2026, referensi Dossier) ──
          Diurutkan keluarga + notes bersama dari katalog published;
          kartu tanpa harga/rating (harga hanya di Detail). Keadaan
          kosong tetap jujur. */}
      {allPerfumes && onSelectPerfume && (
        <div className="border-t border-hairline pt-10 md:pt-12 space-y-6" data-testid="detail-you-might-love">
          <div className="space-y-0.5">
            <h2 className="font-display text-ink">{detailCopy.detailYouMightLove}</h2>
            <p className="text-[14px] leading-[20px] text-secondary">{detailCopy.detailYouMightLoveSub}</p>
          </div>
          {similarPerfumes.length === 0 ? (
            <p className="text-[14px] leading-[20px] text-secondary">{detailCopy.detailYouMightLoveEmpty}</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {similarPerfumes.map(({ perfume: rel }) => renderRelatedCard(rel))}
            </div>
          )}
        </div>
      )}

      {/* ── SARAN LAYERING ── hanya dirender bila aturan kuadran
          komplementer Edwards menghasilkan kandidat nyata yang
          berbagi notes; dilabeli saran, bukan kurasi. */}
      {allPerfumes && onSelectPerfume && layeringSuggestions.length > 0 && (
        <div className="border-t border-hairline pt-10 md:pt-12 space-y-6" data-testid="detail-layering">
          <div className="space-y-0.5">
            <h2 className="font-display text-ink">{detailCopy.detailLayeringTitle}</h2>
            <p className="text-[14px] leading-[20px] text-secondary">{detailCopy.detailLayeringSub}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {layeringSuggestions.map(suggestion => renderRelatedCard(
              suggestion.perfume,
              fmt(detailCopy.detailSharedNotes, suggestion.sharedNotes),
              fmt(detailCopy.detailLayeringPair, suggestion.fromQuadrant, suggestion.toQuadrant),
            ))}
          </div>
        </div>
      )}

      <BottomSheetOrModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        locale={locale}
        title={locale === 'id' ? 'Galeri produk' : 'Product gallery'}
        maxWidth="max-w-lg"
      >
        {perfume.image_url ? (
          <img src={perfume.image_url} alt={`${perfume.brand} ${perfume.name}`}
            className="mx-auto max-h-[60vh] max-w-full object-contain" />
        ) : (
          <figure className="flex flex-col items-center gap-2">
            <Bottle fragranceId={perfume.id} name={perfume.name} brand={perfume.brand} size="lg" />
            <figcaption className="text-sm text-secondary">
              {locale === 'id' ? 'Ilustrasi botol' : 'Bottle illustration'}
            </figcaption>
          </figure>
        )}
      </BottomSheetOrModal>

      {/* ── BOTTOM SHEET / MODAL: ADD BOTTLE TO LIBRARY ── */}
      {/* Nike Fase 3: bottom sheet pemilih ukuran botol — pill outline
          hitam-putih ala Nike (ukuran sepatu → ukuran botol). Pilih
          ukuran → "Lanjutkan" membuka formulir tambah botol dengan
          ukuran + sisa awal terisi ukuran terpilih. */}
      <BottomSheetOrModal
        isOpen={isSizeSheetOpen}
        onClose={() => setIsSizeSheetOpen(false)}
        locale={locale}
        title={translations[locale].productDetail.chooseSizeTitle}
        subtitle={translations[locale].productDetail.chooseSizeSubtitle}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label={translations[locale].productDetail.chooseSizeTitle}>
            {availableSizes.map(size => (
              <button
                key={size}
                type="button"
                aria-pressed={selectedSize === size}
                onClick={() => setSelectedSize(size)}
                className={`min-h-[48px] px-5 rounded-full border text-[14px] font-medium transition ${selectedSize === size ? 'bg-bar text-paper border-bar' : 'border-border bg-card text-ink hover:border-bar'}`}
              >
                {size} ml
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!availableSizes.includes(selectedSize)}
            onClick={() => {
              setBottleSize(selectedSize);
              setBottleRemaining(selectedSize);
              setIsSizeSheetOpen(false);
              setIsAddBottleModalOpen(true);
            }}
            className="w-full min-h-[48px] bg-bar hover:bg-ink text-paper text-[14px] font-medium rounded-full transition"
          >
            {translations[locale].finder.continue}
          </button>
          {/* Fase N4 (D1): tautan panduan ukuran dari dalam size sheet —
              menutup sheet ini lalu membuka sheet panduan. */}
          <button
            type="button"
            onClick={() => {
              setIsSizeSheetOpen(false);
              setIsGuideOpen(true);
            }}
            className="w-full min-h-[44px] text-[12px] font-medium text-secondary underline underline-offset-2 hover:text-ink transition"
          >
            {translations[locale].productDetail.sizeGuideLink}
          </button>
        </div>
      </BottomSheetOrModal>

      {/* ── FASE N4 (D1): PANDUAN UKURAN BOTOL (30/50/100 ml) ── */}
      {/* "Size Guide" Nike → panduan ukuran botol: tiga ukuran standar
          dengan penjelasan netral (tanpa angka daya tahan / jumlah
          semprotan yang dikarang — seed tidak menyediakannya) + baris
          ukuran yang benar-benar bisa dipilih untuk parfum ini
          (availableSizes dari data katalog). */}
      <BottomSheetOrModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        locale={locale}
        title={translations[locale].productDetail.sizeGuideTitle}
        subtitle={translations[locale].productDetail.sizeGuideSubtitle}
        maxWidth="max-w-md"
      >
        <div className="space-y-3">
          {[
            { title: translations[locale].productDetail.sizeGuide30Title, desc: translations[locale].productDetail.sizeGuide30Desc },
            { title: translations[locale].productDetail.sizeGuide50Title, desc: translations[locale].productDetail.sizeGuide50Desc },
            { title: translations[locale].productDetail.sizeGuide100Title, desc: translations[locale].productDetail.sizeGuide100Desc },
          ].map(row => (
            <div key={row.title} className="bg-surface border border-hairline p-4 space-y-1">
              <p className="font-medium text-[14px] text-ink">{row.title}</p>
              <p className="text-[12px] text-secondary leading-relaxed">{row.desc}</p>
            </div>
          ))}
          <p className="text-[12px] text-secondary leading-relaxed">
            {fmt(detailCopy.sizeGuideAvailable, sizesForProduct.length > 0 ? `${sizesForProduct.join(', ')} ml` : detailCopy.detailSizeNoData)}
          </p>
          <button
            type="button"
            onClick={() => {
              setIsGuideOpen(false);
              setIsSizeSheetOpen(true);
            }}
            className="w-full min-h-[48px] bg-bar hover:bg-ink text-paper text-[14px] font-medium rounded-full transition"
          >
            {translations[locale].productDetail.chooseSizeTitle}
          </button>
        </div>
      </BottomSheetOrModal>

      <BottomSheetOrModal
        isOpen={isAddBottleModalOpen}
        onClose={() => setIsAddBottleModalOpen(false)}
        locale={locale}
        title={fmt(translations[locale].productDetail.addBottleTitle, perfume.name)}
        subtitle={translations[locale].productDetail.addBottleSubtitle}
        maxWidth="max-w-md"
      >
        {bottleAddedSuccess ? (
          <div className="p-6 bg-surface border border-hairline text-center text-ink text-[12px] font-medium space-y-2">
            <CheckCircle2 className="w-10 h-10 text-bar mx-auto" aria-hidden="true" />
            <p className="font-display text-[24px] leading-[32px] font-normal text-ink">{translations[locale].productDetail.bottleAddedTitle}</p>
            <p className="text-[12px] text-secondary">{translations[locale].productDetail.bottleAddedBody}</p>
          </div>
        ) : (
          <form onSubmit={handleSaveBottle} className="space-y-4 text-[12px]">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="detail-bottle-size" className="font-medium block text-ink">Ukuran Botol (ml)</label>
                <input 
                  type="number" 
                  inputMode="numeric"
                  min="1" 
                  max="1000"
                  value={bottleSize}
                  id="detail-bottle-size"
                  name="bottle-size"
                  onChange={e => {
                    const val = Number(e.target.value);
                    setBottleSize(val);
                    if (bottleRemaining > val) setBottleRemaining(val);
                  }}
                  className="w-full min-h-[44px] p-2 bg-paper border border-border text-[14px] font-mono tabular-nums text-ink"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="detail-bottle-remaining" className="font-medium block text-ink">Sisa Cairan (ml)</label>
                <input 
                  type="number" 
                  inputMode="numeric"
                  min="0" 
                  max={bottleSize}
                  step="0.5"
                  value={bottleRemaining}
                  id="detail-bottle-remaining"
                  name="bottle-remaining"
                  onChange={e => setBottleRemaining(Number(e.target.value))}
                  className="w-full min-h-[44px] p-2 bg-paper border border-border text-[14px] font-mono tabular-nums text-ink"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-medium block text-ink">{translations[locale].productDetail.bottleStatusLabel}</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setBottleStatus('in_use')}
                  className={`min-h-[44px] py-2 border text-center transition text-[12px] ${bottleStatus === 'in_use' ? 'border-bar bg-surface font-medium text-ink' : 'border-hairline bg-paper text-secondary'}`}
                >
                  Sedang Dipakai (In Use)
                </button>
                <button
                  type="button"
                  onClick={() => setBottleStatus('sealed')}
                  className={`min-h-[44px] py-2 border text-center transition text-[12px] ${bottleStatus === 'sealed' ? 'border-bar bg-surface font-medium text-ink' : 'border-hairline bg-paper text-secondary'}`}
                >
                  Masih Tersegel (Sealed)
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="detail-bottle-price" className="font-medium block text-ink">Harga Pembelian (Rp)</label>
              <input 
                type="number" 
                inputMode="numeric"
                value={bottlePrice}
                id="detail-bottle-price"
                name="bottle-price"
                onChange={e => setBottlePrice(Number(e.target.value))}
                className="w-full min-h-[44px] p-2 bg-paper border border-border text-[14px] font-mono tabular-nums text-ink"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-hairline">
              <button 
                type="button"
                onClick={() => setIsAddBottleModalOpen(false)}
                className="min-h-[44px] px-4 py-2 border border-border text-[12px] text-ink hover:bg-surface"
              >
                {translations[locale].review.batal}
              </button>
              <button 
                type="submit"
                className="min-h-[48px] px-6 py-2 bg-bar hover:bg-ink text-paper text-[12px] font-medium rounded-full"
              >
                {translations[locale].productDetail.saveBottle}
              </button>
            </div>
          </form>
        )}
      </BottomSheetOrModal>

      {/* ── SHARE MODAL ── */}
      {/* Fase N11 (N-01/N-07): dulu modal custom `div` tanpa role="dialog",
          tanpa focus trap, tanpa Escape. Sekarang lewat BottomSheetOrModal
          — dialog semantik + Escape + focus trap + animasi + drag. */}
      <BottomSheetOrModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        locale={locale}
        title={perfume.name}
        subtitle={`${perfume.brand} · ${perfume.concentration}`}
        maxWidth="max-w-md"
      >
        <span className="label-caption block">
          {translations[locale].productDetail.shareScentHeading}
        </span>

        {/* Formatted Text Preview */}
        <div className="bg-surface border border-hairline p-4 text-[12px] space-y-1.5 font-mono text-ink">
          <p>Top: {perfume.top_notes}</p>
          <p>Heart: {perfume.heart_notes}</p>
          <p>Base: {perfume.base_notes}</p>
          <p className="text-[12px] text-secondary pt-1 tabular-nums">Iklim Tropis: {formatScoreOutOfFive(perfume.heat_suitability, translations[locale].productDetail.iklimTanpaData)}</p>
        </div>

        {/* Actions */}
        <div className="space-y-2 pt-1">
          <button
            onClick={handleCopyShareLink}
            className="w-full min-h-[48px] bg-bar hover:bg-ink text-paper text-[12px] font-medium flex items-center justify-center gap-2 transition rounded-full"
          >
            {shareCopied ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-paper" />
                <span>{translations[locale].productDetail.linkCopied}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>{translations[locale].productDetail.copyLinkSummary}</span>
              </>
            )}
          </button>

          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + '\n' + productUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] border border-border hover:bg-surface text-ink text-[12px] font-medium flex items-center justify-center gap-2 transition text-center"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{translations[locale].productDetail.shareWhatsApp}</span>
          </a>
        </div>
      </BottomSheetOrModal>

      {/* ── MOBILE STICKY MARKETPLACE BUY BAR (Requirement 8: sticky at bottom on mobile above nav bar once scrolled past main buy section) ── */}
      {/* Ide Figma (27 Nov 2026): bar melayang bentuk pil — lebar penuh
          dikurangi margin, radius 40, di atas tab bar (bottom-16 ≈
          60dp clearance, sama seperti sebelumnya), tombol CTA 60px
          membulat penuh. TANPA harga di dalam tombol. Baris disclosure
          afiliasi tetap di bawah tombol.
          Des 2026 (footer → Profil): syarat visibilitas-footer dihapus —
          footer aplikasi sudah tidak ada, jadi tidak ada yang perlu
          dihindari pill saat scroll penuh. */}
      {isPastMainBuy && (
        <div className="fixed bottom-16 left-4 right-4 z-30 bg-paper border border-bar rounded-[40px] shadow-sheet p-3 lg:hidden animate-sheet-enter">
          <div className="grid grid-cols-2 gap-2">
            <a 
              href={`/go/${perfume.id}?platform=shopee&src=sticky_mobile`}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="h-[60px] bg-bar hover:bg-ink text-paper flex items-center justify-center gap-1.5 font-medium text-xs transition rounded-full"
            >
              <span>Shopee Mall</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <a 
              href={`/go/${perfume.id}?platform=tokopedia&src=sticky_mobile`}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="h-[60px] border border-bar bg-card hover:bg-surface text-ink flex items-center justify-center gap-1.5 font-medium text-xs transition rounded-full"
            >
              <span>Tokopedia Official</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Affiliate disclosure line kept directly under the buttons in the sticky bar too */}
          <p className="text-[12px] text-secondary text-center pt-1.5 leading-tight">
            {AFFILIATE_DISCLOSURE[locale]}
          </p>
        </div>
      )}

    </div>
  );
};
