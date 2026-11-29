import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Package,
  MessageSquare,
  Sliders,
  Check,
  X,
  Trash2,
  Edit3,
  Plus,
  Search,
  Users,
  RefreshCw,
  ShoppingBag,
  ToggleLeft,
  ToggleRight,
  Download,
  ClipboardList,
  Share2,
  Menu,
} from 'lucide-react';
import { type PerfumeDoc, type CatalogSource, validatePerfumeForSave, PublishValidationError } from '../lib/catalog.ts';
import { PUBLISHED_PERFUMES, type CanonicalOccasionTag } from '../data/seedPerfumes.ts';
import { DUMMY_DECANTS } from '../data/dummyDecants.ts';
import { BottomSheetOrModal } from './BottomSheetOrModal.tsx';
import { ReviewState, WaitlistState } from '../lib/derivedCalculations.ts';
import { fetchAllWaitlistEntriesForAdmin, fetchAllSalesOrdersForAdmin, updateSalesOrderStatus, updateSalesOrderTracking, fetchAllSharedStoriesForAdmin, revokeSharedStory } from '../lib/firebase.ts';
import { nextAdminStatuses, type SalesOrder, type SalesOrderStatus } from '../lib/salesN12.ts';
import type { SharedStoryDoc } from '../lib/storySharingN13.ts';
import { Locale, formatCurrency, formatScoreOutOfFive, translations, fmt } from '../lib/i18n.ts';

interface AdminDashboardViewProps {
  perfumes: PerfumeDoc[];
  onAddPerfume: (perfume: PerfumeDoc) => Promise<void>;
  onUpdatePerfume: (perfume: PerfumeDoc) => Promise<void>;
  onDeletePerfume: (perfumeId: string) => Promise<void>;
  onPublishPerfume: (perfumeId: string) => Promise<void>;
  onUnpublishPerfume: (perfumeId: string) => Promise<void>;
  catalogSource: CatalogSource;
  catalogMigratedCount?: number;
  catalogSeedTotal?: number;
  catalogDeletedCount?: number;
  reviews: ReviewState[];
  onApproveReview: (reviewId: string) => void;
  onRejectReview: (reviewId: string) => void;
  onDeleteReview: (reviewId: string) => void;
  adminClicks: { totalCounted: number; clicks: any[] };
  adminClicksLoaded: boolean;
  adminClicksError: boolean;
  onRefreshClicks: () => void;
  featureFlags: Record<string, boolean>;
  adminEmail?: string;
  locale: Locale;
  onCloseAdmin: () => void;
  onSelectPerfume?: (perfumeId: string) => void;
}

type AdminTab = 'analytics' | 'catalog' | 'products' | 'reviews' | 'waitlist' | 'orders' | 'shared' | 'flags';

export function AdminDashboardView({
  perfumes,
  onAddPerfume,
  onUpdatePerfume,
  onDeletePerfume,
  onPublishPerfume,
  onUnpublishPerfume,
  catalogSource,
  catalogMigratedCount,
  catalogSeedTotal,
  catalogDeletedCount,
  reviews,
  onApproveReview,
  onRejectReview,
  onDeleteReview,
  adminClicks,
  adminClicksLoaded,
  adminClicksError,
  onRefreshClicks,
  featureFlags,
  adminEmail,
  locale,
  onCloseAdmin,
  onSelectPerfume
}: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'catalog' | 'products' | 'reviews' | 'waitlist' | 'orders' | 'shared' | 'flags'>('analytics');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const handleExportWaitlistCsv = () => {
    if (waitlistEntries.length === 0) return;
    const header = ['ID', 'Perfume ID', 'Size (ml)', 'Email', 'WhatsApp', 'Notification', 'Status', 'Timestamp'];
    const rows = waitlistEntries.map(w => [
      w.id,
      w.perfume_id,
      w.size_ml,
      w.email,
      w.whatsapp_number || '',
      w.notification_pref || '',
      w.status,
      w.created_at
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [header.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `senstoria_waitlist_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const [catalogQuery, setCatalogQuery] = useState('');
  const [catalogStatusFilter, setCatalogStatusFilter] = useState<'all' | 'draft' | 'review' | 'published'>('all');
  const [isAddPerfumeOpen, setIsAddPerfumeOpen] = useState(false);
  const [editingPerfume, setEditingPerfume] = useState<PerfumeDoc | null>(null);
  const [catalogActionError, setCatalogActionError] = useState<string | null>(null);
  const [publishErrors, setPublishErrors] = useState<{ id: string; reasons: { field: string; message: string }[] } | null>(null);
  const [busyPerfumeId, setBusyPerfumeId] = useState<string | null>(null);

  const handlePublishClick = async (p: PerfumeDoc) => {
    if (busyPerfumeId) return;
    setPublishErrors(null);
    setCatalogActionError(null);
    setBusyPerfumeId(p.id);
    try {
      await onPublishPerfume(p.id);
    } catch (err) {
      if (err instanceof PublishValidationError) {
        setPublishErrors({ id: p.id, reasons: err.reasons });
      } else {
        setCatalogActionError(err instanceof Error ? err.message : 'Gagal menerbitkan parfum. Coba lagi.');
      }
    } finally {
      setBusyPerfumeId(null);
    }
  };

  const handleUnpublishClick = async (p: PerfumeDoc) => {
    if (busyPerfumeId) return;
    setPublishErrors(null);
    setCatalogActionError(null);
    setBusyPerfumeId(p.id);
    try {
      await onUnpublishPerfume(p.id);
    } catch (err) {
      setCatalogActionError(err instanceof Error ? err.message : 'Gagal menarik parfum dari publik. Coba lagi.');
    } finally {
      setBusyPerfumeId(null);
    }
  };

  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending' | 'approved' | 'flagged'>('pending');
  const [pendingDelete, setPendingDelete] = useState<{ kind: 'perfume' | 'review'; id: string; label: string } | null>(null);

  const filteredPerfumes = perfumes.filter(p => {
    if (catalogStatusFilter !== 'all' && p.data_status !== catalogStatusFilter) return false;
    return p.name.toLowerCase().includes(catalogQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(catalogQuery.toLowerCase()) ||
      (p.primary_family || '').toLowerCase().includes(catalogQuery.toLowerCase());
  });

  const filteredReviews = reviews.filter(r => {
    if (reviewFilter === 'all') return true;
    if (reviewFilter === 'pending') return r.status === 'pending_moderation';
    if (reviewFilter === 'approved') return r.status === 'approved';
    if (reviewFilter === 'flagged') return r.status === 'flagged' || r.status === 'rejected';
    return true;
  });

  const funnelSteps: Array<{ label: string; count: number; pct: number }> = [];

  const [waitlistEntries, setWaitlistEntries] = useState<WaitlistState[]>([]);
  const [waitlistLoaded, setWaitlistLoaded] = useState(false);
  const [waitlistError, setWaitlistError] = useState(false);
  useEffect(() => {
    fetchAllWaitlistEntriesForAdmin()
      .then(entries => { setWaitlistEntries(entries); setWaitlistLoaded(true); })
      .catch(() => { setWaitlistError(true); setWaitlistLoaded(true); });
  }, []);

  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [salesOrdersLoaded, setSalesOrdersLoaded] = useState(false);
  const [salesOrdersError, setSalesOrdersError] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>({});
  const [trackingSavedId, setTrackingSavedId] = useState<string | null>(null);
  useEffect(() => {
    fetchAllSalesOrdersForAdmin()
      .then(orders => { setSalesOrders(orders); setSalesOrdersLoaded(true); })
      .catch(() => { setSalesOrdersError(true); setSalesOrdersLoaded(true); });
  }, []);

  const [sharedStories, setSharedStories] = useState<SharedStoryDoc[]>([]);
  const [sharedLoaded, setSharedLoaded] = useState(false);
  const [sharedError, setSharedError] = useState(false);
  const [revokingToken, setRevokingToken] = useState<string | null>(null);
  useEffect(() => {
    fetchAllSharedStoriesForAdmin()
      .then(stories => { setSharedStories(stories); setSharedLoaded(true); })
      .catch(() => { setSharedError(true); setSharedLoaded(true); });
  }, []);

  const handleRevokeSharedStory = async (story: SharedStoryDoc) => {
    if (story.revoked || revokingToken) return;
    setRevokingToken(story.token);
    try {
      await revokeSharedStory(story.token);
      setSharedStories(prev => prev.map(s => s.token === story.token
        ? { ...s, revoked: true, revoked_at: new Date().toISOString() }
        : s));
    } catch {
      setSharedError(true);
    } finally {
      setRevokingToken(null);
    }
  };

  const orderStatusLabel = (status: SalesOrderStatus): string => {
    const ot = translations[locale].ordersView;
    return status === 'baru' ? ot.statusBaru
      : status === 'dibayar' ? ot.statusDibayar
      : status === 'dikirim' ? ot.statusDikirim
      : status === 'selesai' ? ot.statusSelesai
      : ot.statusBatal;
  };

  const handleAdvanceOrder = async (order: SalesOrder, next: SalesOrderStatus) => {
    setUpdatingOrderId(order.id);
    const now = new Date().toISOString();
    const extra: Partial<Pick<SalesOrder, 'paid_at' | 'shipped_at' | 'cancelled_at'>> = {};
    if (next === 'dibayar') extra.paid_at = now;
    if (next === 'dikirim') extra.shipped_at = now;
    if (next === 'batal') extra.cancelled_at = now;
    try {
      await updateSalesOrderStatus(order.id, order.status, next, extra);
      setSalesOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: next, updated_at: now, ...extra } : o));
    } catch {
      setSalesOrdersError(true);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleSaveTracking = async (order: SalesOrder) => {
    const value = (trackingDrafts[order.id] ?? order.tracking_number ?? '').trim();
    try {
      await updateSalesOrderTracking(order.id, value);
      setSalesOrders(prev => prev.map(o => o.id === order.id ? { ...o, tracking_number: value } : o));
      setTrackingSavedId(order.id);
    } catch {
      setSalesOrdersError(true);
    }
  };

  const totalWaitlistCount = waitlistEntries.length;
  const confirmedWaitlistCount = waitlistEntries.filter(w => w.status === 'active' || w.status === 'notified').length;
  const pendingWaitlistCount = waitlistEntries.filter(w => w.status === 'pending_confirm').length;

  const [formName, setFormName] = useState('');
  const [formBrand, setFormBrand] = useState('');
  const [formFamily, setFormFamily] = useState('');
  const [formSecondaryFamily, setFormSecondaryFamily] = useState('');
  const [formGender, setFormGender] = useState('');
  const [formSeason, setFormSeason] = useState('');
  const [formOccasionTags, setFormOccasionTags] = useState<CanonicalOccasionTag[]>([]);
  const [formConcentration, setFormConcentration] = useState('');
  const [formOrigin, setFormOrigin] = useState<'ID' | 'INT'>('ID');
  const [formMarketTier, setFormMarketTier] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formSize, setFormSize] = useState('');
  const [formReleaseYear, setFormReleaseYear] = useState('');
  const [formPerfumer, setFormPerfumer] = useState('');
  const [formTopNotes, setFormTopNotes] = useState('');
  const [formHeartNotes, setFormHeartNotes] = useState('');
  const [formBaseNotes, setFormBaseNotes] = useState('');
  const [formHeatSuitability, setFormHeatSuitability] = useState('');
  const [formProjection, setFormProjection] = useState('');
  const [formDescriptionId, setFormDescriptionId] = useState('');
  const [formDescriptionEn, setFormDescriptionEn] = useState('');
  const [formBrandClaims, setFormBrandClaims] = useState('');
  const [formSourceUrl, setFormSourceUrl] = useState('');
  const [formSourceDate, setFormSourceDate] = useState('');
  const [formPhotoUrl, setFormPhotoUrl] = useState('');
  const [formPhotoChecklist, setFormPhotoChecklist] = useState({ ratio: false, background: false, rounded: false, cover: false });
  const [formSampleCandidate, setFormSampleCandidate] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formSaveError, setFormSaveError] = useState<string | null>(null);
  const [savingPerfume, setSavingPerfume] = useState(false);

  const resetFormState = () => {
    setFormName('');
    setFormBrand('');
    setFormFamily('');
    setFormSecondaryFamily('');
    setFormGender('');
    setFormSeason('');
    setFormOccasionTags([]);
    setFormConcentration('');
    setFormOrigin('ID');
    setFormMarketTier('');
    setFormPrice('');
    setFormSize('');
    setFormReleaseYear('');
    setFormPerfumer('');
    setFormTopNotes('');
    setFormHeartNotes('');
    setFormBaseNotes('');
    setFormHeatSuitability('');
    setFormProjection('');
    setFormDescriptionId('');
    setFormDescriptionEn('');
    setFormBrandClaims('');
    setFormSourceUrl('');
    setFormSourceDate('');
    setFormPhotoUrl('');
    setFormPhotoChecklist({ ratio: false, background: false, rounded: false, cover: false });
    setFormSampleCandidate(false);
    setFormErrors({});
    setFormSaveError(null);
  };

  const handleOpenAdd = () => {
    setEditingPerfume(null);
    resetFormState();
    setIsAddPerfumeOpen(true);
  };

  const handleOpenEdit = (p: PerfumeDoc) => {
    setEditingPerfume(p);
    setFormName(p.name);
    setFormBrand(p.brand);
    setFormFamily(p.primary_family ?? '');
    setFormSecondaryFamily(p.secondary_family ?? '');
    setFormGender(p.gender_label === 'unknown' ? '' : p.gender_label);
    setFormSeason(p.season ?? '');
    setFormOccasionTags(p.occasion_tags ?? []);
    setFormConcentration(p.concentration);
    setFormOrigin(p.origin);
    setFormMarketTier(p.market_tier ?? '');
    setFormPrice(p.reference_price_idr ? String(p.reference_price_idr) : '');
    setFormSize(p.reference_price_size_ml ? String(p.reference_price_size_ml) : '');
    setFormReleaseYear(p.release_year ? String(p.release_year) : '');
    setFormPerfumer(p.perfumer ?? '');
    setFormTopNotes(p.top_notes);
    setFormHeartNotes(p.heart_notes);
    setFormBaseNotes(p.base_notes);
    setFormHeatSuitability(p.heat_suitability ? String(p.heat_suitability) : '');
    setFormProjection(p.projection_expected ? String(p.projection_expected) : '');
    setFormDescriptionId(p.description_id);
    setFormDescriptionEn(p.description_en);
    setFormBrandClaims(p.brand_claims ?? '');
    setFormSourceUrl(p.source_official_url ?? '');
    setFormSourceDate(p.source_checked_date ?? '');
    setFormPhotoUrl(p.photo_url ?? p.image_url ?? '');
    setFormPhotoChecklist({
      ratio: Boolean(p.photo_verified),
      background: Boolean(p.photo_verified),
      rounded: Boolean(p.photo_verified),
      cover: Boolean(p.photo_verified),
    });
    setFormSampleCandidate(p.sample_candidate);
    setFormErrors({});
    setFormSaveError(null);
    setIsAddPerfumeOpen(true);
  };

  const handleSavePerfumeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingPerfume) return;
    const photoVerified =
      formPhotoUrl.trim() !== '' &&
      formPhotoChecklist.ratio && formPhotoChecklist.background &&
      formPhotoChecklist.rounded && formPhotoChecklist.cover;
    const doc: PerfumeDoc = {
      ...(editingPerfume ?? {}),
      id: editingPerfume ? editingPerfume.id : 'prf_' + Math.random().toString(36).substring(2, 8),
      slug: editingPerfume
        ? editingPerfume.slug
        : `${formBrand}-${formName}`.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      name: formName.trim(),
      brand: formBrand.trim(),
      concentration: formConcentration as PerfumeDoc['concentration'],
      ...(formReleaseYear.trim() ? { release_year: Number(formReleaseYear) } : { release_year: undefined }),
      gender_label: (formGender || 'unknown') as PerfumeDoc['gender_label'],
      primary_family: formFamily.trim() || undefined,
      secondary_family: formSecondaryFamily.trim() || undefined,
      origin: formOrigin,
      ...(formMarketTier ? { market_tier: formMarketTier as NonNullable<PerfumeDoc['market_tier']> } : { market_tier: undefined }),
      reference_price_idr: formPrice.trim() === '' ? 0 : Number(formPrice),
      reference_price_size_ml: formSize.trim() === '' ? 0 : Number(formSize),
      price_is_sample: false,
      top_notes: formTopNotes.trim(),
      heart_notes: formHeartNotes.trim(),
      base_notes: formBaseNotes.trim(),
      ...(formHeatSuitability ? { heat_suitability: Number(formHeatSuitability) } : { heat_suitability: undefined }),
      longevity_expected_band: editingPerfume ? editingPerfume.longevity_expected_band : 'unknown',
      projection_expected: formProjection.trim() === '' ? 0 : Number(formProjection),
      description_id: formDescriptionId.trim(),
      description_en: formDescriptionEn.trim(),
      brand_claims: formBrandClaims.trim() || undefined,
      sample_candidate: formSampleCandidate,
      shopee_url: '',
      tokopedia_url: '',
      data_status: editingPerfume ? editingPerfume.data_status : 'draft',
      source_official_url: formSourceUrl.trim() || undefined,
      source_checked_date: formSourceDate || undefined,
      verified_by: editingPerfume?.verified_by,
      ...(formPhotoUrl.trim()
        ? { photo_url: formPhotoUrl.trim(), photo_verified: photoVerified }
        : { photo_url: undefined, photo_verified: false }),
      ...(formSeason ? { season: formSeason } : { season: undefined }),
      ...(formOccasionTags.length > 0 ? { occasion_tags: formOccasionTags } : { occasion_tags: undefined }),
      ...(formPerfumer.trim() ? { perfumer: formPerfumer.trim() } : { perfumer: undefined }),
    } as PerfumeDoc;

    const reasons = validatePerfumeForSave(doc);
    if (reasons.length > 0) {
      const errors: Record<string, string> = {};
      for (const r of reasons) errors[r.field] = r.message;
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    setFormSaveError(null);
    setSavingPerfume(true);
    try {
      if (editingPerfume) await onUpdatePerfume(doc);
      else await onAddPerfume(doc);
      setIsAddPerfumeOpen(false);
      setEditingPerfume(null);
    } catch (err) {
      setFormSaveError(err instanceof Error ? err.message : 'Gagal menyimpan parfum. Periksa koneksi lalu coba lagi.');
    } finally {
      setSavingPerfume(false);
    }
  };

  const OCCASION_OPTIONS: { id: CanonicalOccasionTag; label: string }[] = [
    { id: 'office', label: 'Kantor' },
    { id: 'casual', label: 'Santai' },
    { id: 'daily', label: 'Harian' },
    { id: 'date_night', label: 'Kencan' },
    { id: 'formal', label: 'Formal' },
    { id: 'night_out', label: 'Malam' },
    { id: 'sport', label: 'Olahraga' },
  ];

  const admin = translations[locale].admin;
  const navItems: { id: AdminTab; label: string; icon: typeof BarChart3; count?: number }[] = [
    { id: 'analytics', label: admin.navDashboard, icon: BarChart3 },
    { id: 'catalog', label: admin.navCatalog, icon: Package, count: perfumes.length },
    { id: 'products', label: admin.navProducts, icon: ShoppingBag },
    { id: 'reviews', label: admin.navReviews, icon: MessageSquare, count: reviews.filter(r => r.status === 'pending_moderation').length },
    { id: 'waitlist', label: admin.navWaitlist, icon: Users, count: waitlistEntries.length },
    { id: 'orders', label: admin.navOrders, icon: ClipboardList, count: salesOrders.length },
    { id: 'shared', label: admin.navShared, icon: Share2, count: sharedStories.filter(s => !s.revoked).length },
    { id: 'flags', label: admin.navFlags, icon: Sliders },
  ];
  const currentSection = navItems.find(item => item.id === activeTab)?.label;
  const resolvedDecants = DUMMY_DECANTS.flatMap(decant => {
    const perfume = PUBLISHED_PERFUMES.find(p => p.id === decant.basePerfumeId);
    return perfume ? [{ decant, perfume }] : [];
  });

  const sidebar = (
    <aside className="flex h-full w-[248px] flex-col border-r border-gray-200 bg-white font-sans">
      <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-5">
        <img src="/assets/senstoria-logo.png" alt="Senstoria" className="h-6 w-auto object-contain" />
        <div className="min-w-0">
          <div className="font-bold text-ink">Senstoria</div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-secondary">ADMIN</div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => { setActiveTab(item.id); setMenuOpen(false); }}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition ${
                isActive ? 'bg-gray-100 font-bold text-ink' : 'font-medium text-secondary hover:bg-gray-100'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="min-w-0 flex-1">{item.label}</span>
              {item.count !== undefined && (
                <span className="rounded-full border border-gray-200 bg-white px-2 py-0.5 text-xs font-semibold text-ink">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      <div className="space-y-4 border-t border-gray-200 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 font-bold text-ink">
            {(adminEmail?.charAt(0) || 'A').toUpperCase()}
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-ink">{adminEmail || 'Admin'}</div>
            <div className="text-xs text-muted">{admin.sidebarRole}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseAdmin}
          className="min-h-[44px] w-full rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-ink transition hover:bg-gray-100"
        >
          {admin.exitShop}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-ink lg:pl-[248px]">
      <div className="fixed inset-y-0 left-0 z-30 hidden lg:block">{sidebar}</div>
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={admin.navMenuClose}
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-ink/60"
          />
          <div className="absolute inset-y-0 left-0">{sidebar}</div>
        </div>
      )}

      <header className="sticky top-0 z-20 flex min-h-[72px] items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setMenuOpen(open => !open)}
            aria-label={menuOpen ? admin.navMenuClose : admin.navMenuOpen}
            aria-expanded={menuOpen}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-ink transition hover:bg-gray-100 lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="min-w-0">
            <div className="text-xs text-muted">Senstoria / Admin</div>
            <h1 className="truncate font-sans text-lg font-bold text-ink">{currentSection}</h1>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-gray-200 bg-gray-100 px-3 py-1.5 text-xs font-semibold text-ink">
          {admin.sidebarRole}
        </span>
      </header>

      <main className="p-4 sm:p-6 lg:p-8">
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1 rounded-xl border border-gray-200 bg-white p-5">
                <span className="block text-xs font-semibold uppercase tracking-wide text-secondary">{translations[locale].admin.statClicks}</span>
                <p className="font-sans text-3xl font-bold text-ink">{adminClicks.totalCounted}</p>
                <span className="block text-xs text-muted">
                  {adminClicksError
                    ? translations[locale].app.gagalMenyimpanPerubahanCobaLagi
                    : adminClicksLoaded
                      ? translations[locale].admin.clicksFromServer
                      : translations[locale].common.loading}
                </span>
              </div>
              <div className="space-y-1 rounded-xl border border-gray-200 bg-white p-5">
                <span className="block text-xs font-semibold uppercase tracking-wide text-secondary">{translations[locale].admin.statWaitlistDemand}</span>
                <p className="font-sans text-3xl font-bold text-ink">{totalWaitlistCount}</p>
                <span className="block text-xs text-muted">{fmt(translations[locale].admin.waitlistConfirmed, confirmedWaitlistCount)}</span>
              </div>
              <div className="space-y-1 rounded-xl border border-gray-200 bg-white p-5">
                <span className="block text-xs font-semibold uppercase tracking-wide text-secondary">{translations[locale].admin.statReviews}</span>
                <p className="font-sans text-3xl font-bold text-ink">{reviews.length}</p>
                <span className="block text-xs text-muted">
                  {fmt(translations[locale].admin.statPendingReviews, reviews.filter(r => r.status === 'pending_moderation').length)}
                </span>
              </div>
            </div>

            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex items-baseline justify-between border-b border-gray-200 pb-3">
                <div>
                  <h2 className="font-display text-xl font-bold">{translations[locale].admin.funnelTitle}</h2>
                  <p className="text-xs text-muted">{translations[locale].admin.funnelSubtitle}</p>
                </div>
              </div>
              <div className="space-y-3 pt-2 text-xs">
                <p className="text-xs text-muted">{translations[locale].admin.dataBelumCukup}</p>
                {funnelSteps.map((step, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold">{step.label}</span>
                      <span className="text-muted">{fmt(translations[locale].admin.funnelStepCount, step.count, step.pct)}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full w-full origin-left bg-bar transition-transform duration-400"
                        style={{ transform: `scaleX(${step.pct / 100})` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
              <p className="text-xs text-muted">{translations[locale].admin.dataBelumCukup}</p>
            </div>

            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex items-center justify-between gap-3 border-b border-gray-200 pb-3">
                <div>
                  <h2 className="font-display text-xl font-bold">{translations[locale].admin.clicksTitle}</h2>
                  <p className="text-xs text-muted">{translations[locale].admin.clicksSubtitle}</p>
                </div>
                <button
                  onClick={onRefreshClicks}
                  className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium transition hover:bg-gray-100"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{translations[locale].admin.refresh}</span>
                </button>
              </div>
              {adminClicks.clicks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center text-xs text-muted">
                  {translations[locale].admin.clicksEmpty}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-secondary">
                      <tr>
                        <th className="p-3">{translations[locale].admin.thClickId}</th>
                        <th className="p-3">{translations[locale].admin.thPerfume}</th>
                        <th className="p-3">Platform</th>
                        <th className="p-3">{translations[locale].admin.thSource}</th>
                        <th className="p-3">{translations[locale].admin.thTime}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-xs">
                      {adminClicks.clicks.slice(-15).reverse().map((clk, idx) => {
                        const p = perfumes.find(item => item.id === clk.perfume_id);
                        return (
                          <tr key={idx} className="transition hover:bg-gray-100">
                            <td className="p-3 text-secondary">{clk.click_id}</td>
                            <td className="p-3 font-medium text-ink">{p ? `${p.brand} ${p.name}` : clk.perfume_id}</td>
                            <td className="p-3 font-bold uppercase text-ink">{clk.platform}</td>
                            <td className="p-3 text-secondary">{clk.src}</td>
                            <td className="p-3 text-secondary">{new Date(clk.timestamp).toLocaleTimeString(translations[locale].app.idId)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'catalog' && (
          <div className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4">
              <div>
                <h2 className="font-display text-2xl font-bold">{translations[locale].admin.catalogTitle}</h2>
                <p className="text-xs text-muted">{translations[locale].admin.catalogSubtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-secondary" />
                  <input
                    type="text"
                    value={catalogQuery}
                    aria-label={translations[locale].admin.catalogSearch}
                    name="catalog-search"
                    autoComplete="off"
                    spellCheck={false}
                    onChange={e => setCatalogQuery(e.target.value)}
                    placeholder={translations[locale].admin.catalogSearch}
                    className="rounded-lg border border-gray-200 bg-white py-2 pl-8 pr-3 text-xs focus:border-ink focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus"
                  />
                </div>
                <button
                  onClick={handleOpenAdd}
                  className="flex items-center gap-1.5 rounded-lg bg-bar px-4 py-2 text-xs font-semibold text-paper transition hover:bg-ink"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{translations[locale].admin.formAddTitle}</span>
                </button>
              </div>
            </div>

            <div className={`rounded-xl border bg-white p-3 text-xs leading-relaxed ${
              catalogSource === 'firestore' ? 'border-gray-200 text-secondary' : 'border-warning text-ink'
            }`}>
              {catalogSource === 'loading' && <span>Memuat katalog dari Firestore /perfumes…</span>}
              {catalogSource === 'firestore' && (
                <span>
                  <strong>Sumber katalog: Firestore /perfumes (live).</strong>
                  {' '}Seed tidak lagi dipakai.
                  {typeof catalogDeletedCount === 'number' && catalogDeletedCount > 0 && (
                    <> {catalogDeletedCount} parfum diarsip (soft-delete) — tidak tampil di tabel; pulihkan lewat Firestore Console.</>
                  )}
                </span>
              )}
              {catalogSource === 'seed-pre-migration' && (
                <span>
                  <strong>Sumber katalog: seed pra-migrasi.</strong>
                  {' '}Koleksi /perfumes masih kosong atau belum lengkap
                  {typeof catalogMigratedCount === 'number' && typeof catalogSeedTotal === 'number' && (
                    <> ({catalogMigratedCount}/{catalogSeedTotal} baris sudah termigrasi)</>
                  )}
                  {' '}— tabel di bawah ini memakai file seed, BUKAN Firestore. Jalankan migrasi
                  (docs/admin-catalog-migration-runbook.md) agar publish/admin menulis ke sumber yang benar.
                </span>
              )}
              {catalogSource === 'error' && (
                <span>
                  <strong>Gagal memuat /perfumes.</strong>
                  {' '}Tabel di bawah ini memakai seed sebagai cadangan. Periksa koneksi/claim admin lalu muat ulang halaman.
                </span>
              )}
            </div>

            {catalogActionError && (
              <div className="rounded-xl border border-error bg-white p-3 text-xs leading-relaxed text-error" role="alert">
                {catalogActionError}
              </div>
            )}
            {publishErrors && (
              <div className="rounded-xl border border-warning bg-white p-3 text-xs leading-relaxed" role="alert">
                <strong>Parfum belum bisa diterbitkan — lengkapi dulu:</strong>
                <ul className="list-disc space-y-0.5 pl-5 pt-1">
                  {publishErrors.reasons.map(r => <li key={r.field}>{r.message}</li>)}
                </ul>
                <button type="button" onClick={() => setPublishErrors(null)} className="mt-2 underline">Tutup</button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {([
                { id: 'all', label: `Semua (${perfumes.length})` },
                { id: 'draft', label: `Draft (${perfumes.filter(p => p.data_status === 'draft').length})` },
                { id: 'review', label: `Review (${perfumes.filter(p => p.data_status === 'review').length})` },
                { id: 'published', label: `Published (${perfumes.filter(p => p.data_status === 'published').length})` },
              ] as const).map(f => (
                <button
                  key={f.id}
                  onClick={() => setCatalogStatusFilter(f.id)}
                  className={`rounded-full border px-3 py-1.5 transition ${
                    catalogStatusFilter === f.id ? 'border-bar bg-bar font-bold text-paper' : 'border-gray-200 bg-white hover:bg-gray-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-secondary">
                  <tr>
                    <th className="p-3">{translations[locale].admin.thPerfumeBrand}</th>
                    <th className="p-3">{translations[locale].catalogView.familyHeading}</th>
                    <th className="p-3">Konsentrasi</th>
                    <th className="p-3">Asal</th>
                    <th className="p-3">{translations[locale].admin.thOfficialPrice}</th>
                    <th className="p-3">{translations[locale].admin.thHeatFit}</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Foto</th>
                    <th className="p-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredPerfumes.length === 0 && (
                    <tr><td colSpan={9} className="p-8 text-center text-xs text-secondary">Tidak ada parfum dengan filter ini.</td></tr>
                  )}
                  {filteredPerfumes.map(p => (
                    <tr key={p.id} className="transition hover:bg-gray-100">
                      <td className="p-3">
                        <span className="block text-xs font-bold uppercase text-secondary">{p.brand}</span>
                        <strong className="font-sans text-sm">{p.name}</strong>
                      </td>
                      <td className="p-3 text-secondary">{p.primary_family || '–'}</td>
                      <td className="p-3">{p.concentration}</td>
                      <td className="p-3">
                        <span className="rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs font-semibold uppercase text-ink">
                          {p.origin === 'ID' ? 'Lokal ID' : 'Global INT'}
                        </span>
                      </td>
                      <td className="p-3 font-medium">{formatCurrency(p.reference_price_idr, locale)}</td>
                      <td className="p-3">{formatScoreOutOfFive(p.heat_suitability, '–')}</td>
                      <td className="p-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-bold uppercase ${
                          p.data_status === 'published' ? 'bg-success text-paper'
                          : p.data_status === 'review' ? 'bg-warning text-paper'
                          : 'border border-gray-200 bg-gray-100 text-ink'
                        }`}>
                          {p.data_status === 'published' ? 'Published' : p.data_status === 'review' ? 'Review' : 'Draft'}
                        </span>
                        {p.data_status === 'published' && p.verified_by && (
                          <span className="block pt-0.5 text-[11px] text-secondary">oleh {p.verified_by}</span>
                        )}
                      </td>
                      <td className="p-3">
                        {(p.photo_url || p.image_url) ? (
                          <span className="font-medium text-ink">Foto ✓{p.photo_verified ? ' terverifikasi' : ''}</span>
                        ) : <span className="text-secondary">Foto belum ada</span>}
                      </td>
                      <td className="space-x-2 whitespace-nowrap p-3 text-right">
                        {p.data_status !== 'published' && (
                          <button
                            onClick={() => handlePublishClick(p)}
                            disabled={busyPerfumeId === p.id}
                            className="inline-block rounded-lg bg-bar px-2 py-1 text-[11px] font-semibold text-paper transition hover:bg-ink disabled:opacity-50"
                            title="Terbitkan ke katalog publik (validasi dulu)"
                          >
                            {busyPerfumeId === p.id ? '…' : 'Publish'}
                          </button>
                        )}
                        {p.data_status === 'published' && (
                          <button
                            onClick={() => handleUnpublishClick(p)}
                            disabled={busyPerfumeId === p.id}
                            className="inline-block rounded-lg border border-gray-200 bg-white px-2 py-1 text-[11px] font-medium text-ink transition hover:bg-gray-100 disabled:opacity-50"
                            title="Tarik dari katalog publik (kembali ke draft)"
                          >
                            {busyPerfumeId === p.id ? '…' : 'Unpublish'}
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="inline-block rounded-lg border border-gray-200 bg-white p-1.5 text-secondary transition hover:bg-gray-100 hover:text-ink"
                          title={translations[locale].admin.editPerfumeTitle}
                          aria-label={translations[locale].admin.editPerfumeTitle}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setPendingDelete({ kind: 'perfume', id: p.id, label: `${p.brand} — ${p.name}` })}
                          className="inline-block rounded-lg border border-gray-200 bg-white p-1.5 text-error transition hover:bg-gray-100"
                          title={translations[locale].admin.deletePerfumeTitle}
                          aria-label={translations[locale].admin.deletePerfumeTitle}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <section className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="font-sans text-xl font-bold text-ink">{admin.productsTitle}</h2>
              <p className="mt-1 text-sm text-muted">{admin.productsSubtitle}</p>
            </div>
            <div className="rounded-xl border border-warning bg-white p-4 text-sm text-ink">
              {admin.productsDummyNotice}
            </div>
            {resolvedDecants.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-sm text-muted">{admin.productsEmpty}</div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-secondary">
                    <tr>
                      <th className="p-3">{admin.productsThProduct}</th>
                      <th className="p-3">{admin.productsThSize}</th>
                      <th className="p-3">{admin.productsThStatus}</th>
                      <th className="p-3">{admin.productsThPreview}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {resolvedDecants.map(({ decant, perfume }) => {
                      const photo = perfume.image_url;
                      const preview = decant.status === 'inStock' ? 'In stock (dummy)'
                        : decant.status === 'upcoming' ? 'Upcoming (dummy)' : 'Waitlist (dummy)';
                      return (
                        <tr key={decant.id} className="transition hover:bg-gray-100">
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              {photo ? (
                                <img src={photo} alt="" className="h-9 w-9 rounded-lg object-cover" />
                              ) : (
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-secondary">
                                  <Package className="h-4 w-4" />
                                </span>
                              )}
                              <span><span className="block text-secondary">{perfume.brand}</span><strong>{perfume.name}</strong></span>
                            </div>
                          </td>
                          <td className="p-3">{decant.sizeMl} ml</td>
                          <td className="p-3"><span className="rounded-full bg-warning px-2 py-1 font-bold text-paper">{admin.productsRealStatus}</span></td>
                          <td className="p-3 text-secondary">{preview}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4">
              <div>
                <h2 className="font-display text-2xl font-bold">{translations[locale].admin.reviewsTitle}</h2>
                <p className="text-xs text-muted">{translations[locale].admin.reviewsSubtitle}</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                {[
                  { id: 'pending', label: translations[locale].admin.filterPending },
                  { id: 'approved', label: translations[locale].admin.reviewApproved },
                  { id: 'all', label: translations[locale].admin.filterAll }
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => setReviewFilter(f.id as any)}
                    className={`rounded-full border px-3 py-1.5 transition ${
                      reviewFilter === f.id ? 'border-bar bg-bar font-bold text-paper' : 'border-gray-200 bg-white hover:bg-gray-100'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredReviews.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center text-xs text-muted">
                {translations[locale].admin.reviewsEmpty}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReviews.map(r => {
                  const targetPerfume = perfumes.find(p => p.id === r.perfume_id);
                  return (
                    <div key={r.id} className="space-y-3 rounded-xl border border-gray-200 bg-white p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`rounded-full px-2 py-0.5 text-xs font-bold uppercase ${
                              r.status === 'approved' ? 'bg-success text-paper' : 'bg-warning text-paper'
                            }`}>
                              {r.status === 'approved' ? translations[locale].admin.reviewApproved : translations[locale].admin.reviewPendingBadge}
                            </span>
                            <span className="font-sans text-sm font-bold">
                              {targetPerfume ? `${targetPerfume.brand} - ${targetPerfume.name}` : r.perfume_id}
                            </span>
                          </div>
                          <p className="pt-0.5 text-xs text-muted">
                            {translations[locale].admin.reviewBy} <strong>{r.user_name}</strong> · Rating: <strong>{r.rating}/5</strong> · {translations[locale].admin.reviewLongevity} <strong>{r.longevity_band || '–'}</strong> · Sillage: <strong>{r.sillage || '–'}</strong>
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {r.status !== 'approved' && (
                            <button
                              onClick={() => onApproveReview(r.id)}
                              className="flex items-center gap-1 rounded-lg bg-success px-3 py-1.5 text-xs font-semibold text-paper transition hover:opacity-90"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>{translations[locale].admin.approve}</span>
                            </button>
                          )}
                          {r.status === 'approved' && (
                            <button
                              onClick={() => onRejectReview(r.id)}
                              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-gray-100"
                            >
                              {translations[locale].admin.suspend}
                            </button>
                          )}
                          <button
                            onClick={() => setPendingDelete({
                              kind: 'review',
                              id: r.id,
                              label: targetPerfume
                                ? `${translations[locale].admin.confirmDeleteReviewLabel} ${targetPerfume.brand} — ${targetPerfume.name} (${r.user_name})`
                                : `${translations[locale].admin.confirmDeleteReviewLabel} ${r.perfume_id} (${r.user_name})`,
                            })}
                            className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-error transition hover:bg-gray-100"
                            title={translations[locale].admin.deletePermanentTitle}
                            aria-label={translations[locale].admin.deletePermanentTitle}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1 rounded-xl border border-gray-200 bg-gray-100 p-3 text-xs">
                        {r.title && <h5 className="font-sans text-sm font-bold">"{r.title}"</h5>}
                        <p className="italic leading-relaxed text-ink">"{r.review_text}"</p>
                        {((r.pros && r.pros.length > 0) || (r.cons && r.cons.length > 0)) && (
                          <div className="flex flex-wrap gap-2 pt-2 text-xs">
                            {r.pros?.map((pro, i) => (
                              <span key={i} className="rounded-full border border-gray-200 bg-white px-2 py-0.5 text-ink">+ {pro}</span>
                            ))}
                            {r.cons?.map((con, i) => (
                              <span key={i} className="rounded-full border border-gray-200 bg-white px-2 py-0.5 text-ink">- {con}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'waitlist' && (
          <div className="space-y-6">
            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-3">
                <div>
                  <h2 className="font-display text-xl font-bold">{translations[locale].admin.waitlistTitle}</h2>
                  <p className="text-xs text-muted">{translations[locale].admin.waitlistSubtitle}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-ink">{fmt(translations[locale].admin.registeredCount, waitlistEntries.length)}</span>
                  {waitlistEntries.length > 0 && (
                    <button
                      onClick={handleExportWaitlistCsv}
                      className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium transition hover:bg-gray-100"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{translations[locale].admin.exportCsv}</span>
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-4 text-xs">
                <span className="font-medium text-secondary">{fmt(translations[locale].admin.waitlistConfirmed, confirmedWaitlistCount)}</span>
                <span className="font-medium text-secondary">{fmt(translations[locale].admin.waitlistPending, pendingWaitlistCount)}</span>
              </div>
              {!waitlistLoaded ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{translations[locale].admin.waitlistLoading}</div>
              ) : waitlistError ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-error">{translations[locale].admin.waitlistLoadError}</div>
              ) : waitlistEntries.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{translations[locale].admin.waitlistEmpty}</div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-secondary">
                      <tr>
                        <th className="p-3">{translations[locale].admin.thPerfume}</th>
                        <th className="p-3">{translations[locale].admin.thSize}</th>
                        <th className="p-3">{translations[locale].admin.thContact}</th>
                        <th className="p-3">{translations[locale].admin.thStatus}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-xs">
                      {waitlistEntries.map(w => {
                        const perfume = perfumes.find(p => p.id === w.perfume_id);
                        const confirmed = w.status === 'active' || w.status === 'notified';
                        return (
                          <tr key={w.id} className="transition hover:bg-gray-100">
                            <td className="p-3 font-medium">{perfume ? `${perfume.brand} - ${perfume.name}` : w.perfume_id}</td>
                            <td className="p-3 font-bold">{w.size_ml} ml</td>
                            <td className="p-3 text-secondary">{w.email}{w.whatsapp_number ? ` (${w.whatsapp_number})` : ''}</td>
                            <td className="p-3">
                              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${confirmed ? 'bg-success text-paper' : w.status === 'pending_confirm' ? 'bg-warning text-paper' : 'border border-gray-200 bg-gray-100 text-ink'}`}>
                                {w.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
              <div className="border-b border-gray-200 pb-3">
                <h2 className="font-sans text-xl font-bold">{translations[locale].admin.ordersTitle}</h2>
                <p className="text-xs text-muted">{translations[locale].admin.ordersSubtitle}</p>
              </div>
              {!salesOrdersLoaded ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{translations[locale].admin.ordersLoading}</div>
              ) : salesOrdersError ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-error">{translations[locale].admin.ordersLoadError}</div>
              ) : salesOrders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{translations[locale].admin.ordersEmpty}</div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-secondary">
                      <tr>
                        <th className="p-3">{translations[locale].admin.thOrder}</th>
                        <th className="p-3">{translations[locale].admin.thBuyer}</th>
                        <th className="p-3">{translations[locale].admin.thItems}</th>
                        <th className="p-3">{translations[locale].admin.thTotal}</th>
                        <th className="p-3">{translations[locale].admin.thOrderStatus}</th>
                        <th className="p-3">{translations[locale].admin.thDate}</th>
                        <th className="p-3">{translations[locale].admin.trackingPlaceholder}</th>
                        <th className="p-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-xs">
                      {salesOrders.map(order => {
                        const next = nextAdminStatuses(order.status);
                        return (
                          <tr key={order.id} className="align-top transition hover:bg-gray-100">
                            <td className="p-3 font-bold">{order.order_number}</td>
                            <td className="p-3 text-secondary">{order.buyer_email}</td>
                            <td className="p-3">
                              {order.items.map(item => <span key={item.perfume_id} className="block">{item.brand} {item.name} × {item.quantity}</span>)}
                              <span className="block text-secondary">{order.shipping.courier.toUpperCase()} · {order.shipping.method}</span>
                            </td>
                            <td className="p-3">{formatCurrency(order.total_idr, locale)}</td>
                            <td className="p-3">
                              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${order.status === 'batal' ? 'bg-error text-paper' : order.status === 'selesai' ? 'bg-success text-paper' : 'border border-gray-200 bg-gray-100 text-ink'}`}>
                                {orderStatusLabel(order.status)}
                              </span>
                            </td>
                            <td className="p-3 text-secondary">{order.created_at.slice(0, 10)}</td>
                            <td className="p-3">
                              <input
                                type="text"
                                value={trackingDrafts[order.id] ?? order.tracking_number ?? ''}
                                onChange={e => {
                                  setTrackingDrafts(d => ({ ...d, [order.id]: e.target.value }));
                                  setTrackingSavedId(null);
                                }}
                                onBlur={() => handleSaveTracking(order)}
                                placeholder={translations[locale].admin.trackingPlaceholder}
                                aria-label={`${translations[locale].admin.trackingPlaceholder} ${order.order_number}`}
                                className="min-h-[44px] w-32 rounded-lg border border-gray-200 bg-white px-2 text-xs text-ink focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus"
                              />
                              {trackingSavedId === order.id && <span className="mt-1 block text-[11px] text-secondary">{translations[locale].admin.trackingSaved}</span>}
                            </td>
                            <td className="p-3">
                              <div className="flex flex-col gap-1.5">
                                {next.map(s => (
                                  <button
                                    key={s}
                                    type="button"
                                    disabled={updatingOrderId === order.id}
                                    onClick={() => handleAdvanceOrder(order, s)}
                                    className="min-h-[36px] cursor-pointer whitespace-nowrap rounded-lg bg-bar px-3 text-xs font-bold text-paper transition hover:bg-ink disabled:opacity-50"
                                  >
                                    {fmt(translations[locale].admin.advanceButton, orderStatusLabel(s))}
                                  </button>
                                ))}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'shared' && (
          <div className="space-y-6">
            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
              <div className="border-b border-gray-200 pb-3">
                <h2 className="font-sans text-xl font-bold">{translations[locale].admin.sharedTitle}</h2>
                <p className="text-xs text-muted">{translations[locale].admin.sharedSubtitle}</p>
              </div>
              {!sharedLoaded ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{translations[locale].admin.sharedLoading}</div>
              ) : sharedError ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-error">{translations[locale].admin.sharedLoadError}</div>
              ) : sharedStories.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{translations[locale].admin.sharedEmpty}</div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-secondary">
                      <tr>
                        <th className="p-3">{translations[locale].admin.thStory}</th>
                        <th className="p-3">{translations[locale].admin.thAuthor}</th>
                        <th className="p-3">{translations[locale].admin.thSharedStatus}</th>
                        <th className="p-3">{translations[locale].admin.thReports}</th>
                        <th className="p-3">{translations[locale].admin.thSharedDate}</th>
                        <th className="p-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-xs">
                      {sharedStories.map(story => (
                        <tr key={story.token} className="align-top transition hover:bg-gray-100">
                          <td className="p-3">
                            <span className="block font-bold">{story.title || '—'}</span>
                            <span className="block text-secondary">{story.perfume_brand} · {story.perfume_name}</span>
                            <span className="block text-secondary">{story.body.length > 120 ? `${story.body.slice(0, 120)}…` : story.body}</span>
                          </td>
                          <td className="p-3 text-secondary">{story.display_name ?? '—'}</td>
                          <td className="p-3">
                            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${story.revoked ? 'bg-error text-paper' : 'bg-success text-paper'}`}>
                              {story.revoked ? translations[locale].admin.sharedRevoked : translations[locale].admin.sharedActive}
                            </span>
                          </td>
                          <td className="p-3">{story.report_count}</td>
                          <td className="p-3 text-secondary">{story.created_at.slice(0, 10)}</td>
                          <td className="p-3">
                            <button
                              type="button"
                              disabled={story.revoked || revokingToken === story.token}
                              onClick={() => void handleRevokeSharedStory(story)}
                              className="min-h-[44px] cursor-pointer whitespace-nowrap rounded-lg bg-bar px-3 text-xs font-bold text-paper transition hover:bg-ink disabled:opacity-50"
                            >
                              {translations[locale].admin.revokeSharedButton}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'flags' && (
          <div className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="font-display text-2xl font-bold">{translations[locale].admin.flagsTitle}</h2>
              <p className="text-xs text-muted">{translations[locale].admin.flagsSubtitle}</p>
              <p className="text-xs text-muted">{translations[locale].admin.flagsReadOnlyNote}</p>
            </div>
            <div className="space-y-3 text-xs">
              {[
                {
                  key: 'affiliate_buttons',
                  title: 'Tombol Pembelian Afiliasi Marketplace (Shopee / Tokopedia)',
                  desc: 'Menampilkan tombol beli resmi dengan pelacakan parameter click_id 302.',
                  status: featureFlags['affiliate_buttons'] ?? true
                },
                {
                  key: 'community_reviews',
                  title: 'Sistem Ulasan & Rating Komunitas',
                  desc: 'Mengizinkan pengguna menulis ulasan multi-kriteria untuk katalog wewangian.',
                  status: featureFlags['community_reviews'] ?? true
                }
              ].map(flag => (
                <div key={flag.key} className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 p-4 transition hover:bg-gray-100">
                  <div className="space-y-0.5 pr-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-ink">{flag.title}</span>
                      <code className="rounded border border-gray-200 bg-white px-1.5 py-0.5 text-xs">{flag.key}</code>
                    </div>
                    <p className="text-xs text-secondary">{flag.desc}</p>
                  </div>
                  <span className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
                    flag.status ? 'bg-success text-paper' : 'border border-gray-200 bg-gray-100 text-ink'
                  }`}>
                    {flag.status ? (
                      <><ToggleRight className="h-4 w-4" /><span>AKTIF (ON)</span></>
                    ) : (
                      <><ToggleLeft className="h-4 w-4" /><span>NONAKTIF (OFF)</span></>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {isAddPerfumeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-xs">
          <div className="relative my-8 w-full max-w-lg space-y-4 rounded-2xl border border-gray-200 bg-white p-6 text-xs">
            <button
              onClick={() => setIsAddPerfumeOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-secondary transition hover:bg-gray-100 hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="border-b border-gray-200 pb-3">
              <span className="text-xs font-bold uppercase text-secondary">{translations[locale].admin.crudKicker}</span>
              <h4 className="font-sans text-2xl font-bold">
                {editingPerfume ? fmt(translations[locale].admin.formEditTitle, editingPerfume.name) : translations[locale].admin.formAddTitle}
              </h4>
            </div>
            <form onSubmit={handleSavePerfumeSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-name" className="block font-semibold">{translations[locale].admin.formName} *</label>
                  <input type="text" required value={formName} id="admin-perfume-name" name="perfume-name" autoComplete="off" spellCheck={false} onChange={e => setFormName(e.target.value)} placeholder={translations[locale].admin.formNameExample} className="w-full rounded-lg border border-gray-200 bg-white p-2 focus:border-ink focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus" />
                  {formErrors.name && <p className="text-[11px] text-error">{formErrors.name}</p>}
                </div>
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-brand" className="block font-semibold">{translations[locale].admin.formBrand} *</label>
                  <input type="text" required value={formBrand} id="admin-perfume-brand" name="perfume-brand" autoComplete="off" spellCheck={false} onChange={e => setFormBrand(e.target.value)} placeholder={translations[locale].admin.formBrandExample} className="w-full rounded-lg border border-gray-200 bg-white p-2 focus:border-ink focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus" />
                  {formErrors.brand && <p className="text-[11px] text-error">{formErrors.brand}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-family" className="block font-semibold">{translations[locale].admin.formFamily}</label>
                  <input type="text" value={formFamily} id="admin-perfume-family" name="perfume-family" autoComplete="off" spellCheck={false} onChange={e => setFormFamily(e.target.value)} placeholder="mis. Woody" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-family-secondary" className="block font-semibold">Family sekunder</label>
                  <input type="text" value={formSecondaryFamily} id="admin-perfume-family-secondary" name="perfume-family-secondary" autoComplete="off" spellCheck={false} onChange={e => setFormSecondaryFamily(e.target.value)} placeholder="mis. Fruity — kosong bila belum ada" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-gender" className="block font-semibold">Gender</label>
                  <select value={formGender} id="admin-perfume-gender" name="perfume-gender" onChange={e => setFormGender(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white p-2">
                    <option value="">— belum ada data —</option>
                    <option value="feminine">Feminine</option>
                    <option value="masculine">Masculine</option>
                    <option value="unisex">Unisex</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-season" className="block font-semibold">Musim</label>
                  <select value={formSeason} id="admin-perfume-season" name="perfume-season" onChange={e => setFormSeason(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white p-2">
                    <option value="">— belum ada data —</option>
                    <option value="all-season">Sepanjang tahun</option>
                    <option value="spring">Semi</option>
                    <option value="summer">Panas</option>
                    <option value="autumn">Gugur</option>
                    <option value="winter">Dingin</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-concentration" className="block font-semibold">{translations[locale].admin.formConcentration} *</label>
                  <select value={formConcentration} id="admin-perfume-concentration" name="perfume-concentration" onChange={e => setFormConcentration(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white p-2">
                    <option value="">— pilih —</option>
                    {['EDC', 'EDT', 'EDP', 'Parfum', 'Extrait'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {formErrors.concentration && <p className="text-[11px] text-error">{formErrors.concentration}</p>}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-origin" className="block font-semibold">{translations[locale].admin.formOrigin}</label>
                  <select value={formOrigin} id="admin-perfume-origin" name="perfume-origin" onChange={e => setFormOrigin(e.target.value as any)} className="w-full rounded-lg border border-gray-200 bg-white p-2">
                    <option value="ID">{translations[locale].admin.formOriginLocal}</option>
                    <option value="INT">{translations[locale].admin.formOriginIntl}</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-tier" className="block font-semibold">Market tier *</label>
                  <select value={formMarketTier} id="admin-perfume-tier" name="perfume-tier" onChange={e => setFormMarketTier(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white p-2">
                    <option value="">— pilih —</option>
                    {['mass', 'designer', 'niche', 'indie'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {formErrors.market_tier && <p className="text-[11px] text-error">{formErrors.market_tier}</p>}
                </div>
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-year" className="block font-semibold">Tahun rilis</label>
                  <input type="number" value={formReleaseYear} id="admin-perfume-year" name="perfume-year" onChange={e => setFormReleaseYear(e.target.value)} placeholder="kosong bila belum tahu" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-price" className="block font-semibold">{translations[locale].admin.formPrice}</label>
                  <input type="number" value={formPrice} id="admin-perfume-price" name="perfume-price" onChange={e => setFormPrice(e.target.value)} placeholder="kosong = Rp0 (harga belum terverifikasi)" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-size" className="block font-semibold">{translations[locale].admin.formSize}</label>
                  <input type="number" value={formSize} id="admin-perfume-size" name="perfume-size" onChange={e => setFormSize(e.target.value)} placeholder="ml — kosong bila belum ada" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                </div>
              </div>
              <div className="space-y-1">
                <label htmlFor="admin-perfume-perfumer" className="block font-semibold">Perfumer</label>
                <input type="text" value={formPerfumer} id="admin-perfume-perfumer" name="perfume-perfumer" autoComplete="off" spellCheck={false} onChange={e => setFormPerfumer(e.target.value)} placeholder="kosong bila belum terverifikasi dari sumber resmi" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
              </div>
              <div className="space-y-2 border-t border-gray-200 pt-1">
                <label className="block font-semibold">{translations[locale].admin.formNotes}</label>
                <input type="text" value={formTopNotes} aria-label={translations[locale].admin.formNotesTopExample} name="notes-top" autoComplete="off" spellCheck={false} onChange={e => setFormTopNotes(e.target.value)} placeholder={translations[locale].admin.formNotesTopExample} className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                <input type="text" value={formHeartNotes} aria-label={translations[locale].admin.formNotesHeartExample} name="notes-heart" autoComplete="off" spellCheck={false} onChange={e => setFormHeartNotes(e.target.value)} placeholder={translations[locale].admin.formNotesHeartExample} className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                <input type="text" value={formBaseNotes} aria-label={translations[locale].admin.formNotesBaseExample} name="notes-base" autoComplete="off" spellCheck={false} onChange={e => setFormBaseNotes(e.target.value)} placeholder={translations[locale].admin.formNotesBaseExample} className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                <p className="text-[11px] text-muted">Notes + family + sumber resmi wajib terisi sebelum Publish.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-heat" className="block font-semibold">Kecocokan iklim panas (1–5)</label>
                  <select value={formHeatSuitability} id="admin-perfume-heat" name="perfume-heat" onChange={e => setFormHeatSuitability(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white p-2">
                    <option value="">— belum ada data —</option>
                    {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-projection" className="block font-semibold">Projection / Sillage (1–4)</label>
                  <select value={formProjection} id="admin-perfume-projection" name="perfume-projection" onChange={e => setFormProjection(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white p-2">
                    <option value="">— belum ada data —</option>
                    {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-2 border-t border-gray-200 pt-1">
                <span className="block font-semibold">Occasion</span>
                <div className="flex flex-wrap gap-2">
                  {OCCASION_OPTIONS.map(o => (
                    <label key={o.id} className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 px-2 py-1">
                      <input type="checkbox" checked={formOccasionTags.includes(o.id)} onChange={e => setFormOccasionTags(prev => e.target.checked ? [...prev, o.id] : prev.filter(t => t !== o.id))} />
                      {o.label}
                    </label>
                  ))}
                </div>
              </div>
              <div className="space-y-2 border-t border-gray-200 pt-1">
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-desc-id" className="block font-semibold">Deskripsi (ID) — asli, bukan template</label>
                  <textarea value={formDescriptionId} id="admin-perfume-desc-id" name="perfume-desc-id" rows={2} onChange={e => setFormDescriptionId(e.target.value)} placeholder="Tulis deskripsi sendiri, atau kosongkan bila belum ada." className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-desc-en" className="block font-semibold">Deskripsi (EN) — asli, bukan template</label>
                  <textarea value={formDescriptionEn} id="admin-perfume-desc-en" name="perfume-desc-en" rows={2} onChange={e => setFormDescriptionEn(e.target.value)} placeholder="Write the description yourself, or leave empty." className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-claims" className="block font-semibold">Klaim brand (hanya bila terverifikasi)</label>
                  <input type="text" value={formBrandClaims} id="admin-perfume-claims" name="perfume-claims" autoComplete="off" onChange={e => setFormBrandClaims(e.target.value)} placeholder="kosong bila tidak ada klaim terverifikasi" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                </div>
              </div>
              <div className="space-y-2 border-t border-gray-200 pt-1">
                <span className="block font-semibold">Sumber resmi &amp; verifikasi</span>
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-source-url" className="block font-semibold">URL sumber resmi * (wajib sebelum Publish)</label>
                  <input type="url" value={formSourceUrl} id="admin-perfume-source-url" name="perfume-source-url" autoComplete="off" spellCheck={false} onChange={e => setFormSourceUrl(e.target.value)} placeholder="https://situs-resmi-brand.com/produk" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="admin-perfume-source-date" className="block font-semibold">Tanggal cek sumber</label>
                    <input type="date" value={formSourceDate} id="admin-perfume-source-date" name="perfume-source-date" onChange={e => setFormSourceDate(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                  </div>
                  <div className="space-y-1">
                    <span className="block font-semibold">Diverifikasi oleh</span>
                    <p className="rounded-lg border border-gray-200 bg-gray-100 p-2 text-secondary">
                      {editingPerfume?.verified_by ? `${editingPerfume.verified_by} (diperbarui saat Publish berikutnya)` : 'Belum diverifikasi — dicatat saat Publish.'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 border-t border-gray-200 pt-1">
                <span className="block font-semibold">Foto produk</span>
                {(formPhotoUrl.trim() || editingPerfume?.image_url) ? (
                  <div className="flex items-start gap-3">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[22px] border border-gray-200 bg-white">
                      <img src={formPhotoUrl.trim() || editingPerfume?.image_url || ''} alt={`Foto ${formName || editingPerfume?.name || 'parfum'}`} className="h-full w-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    </div>
                    <p className="text-[11px] leading-relaxed text-muted">Pratinjau panel 1:1, latar putih, rounded 22px, object-cover — sama seperti katalog publik.</p>
                  </div>
                ) : <p className="text-[11px] text-muted">Foto belum ada — katalog menampilkan ilustrasi Botol, bukan foto.</p>}
                <div className="space-y-1">
                  <label htmlFor="admin-perfume-photo-url" className="block font-semibold">URL foto (bukan hasil pencarian/marketplace)</label>
                  <input type="url" value={formPhotoUrl} id="admin-perfume-photo-url" name="perfume-photo-url" autoComplete="off" spellCheck={false} onChange={e => setFormPhotoUrl(e.target.value)} placeholder="https://situs-resmi-brand.com/foto-produk.jpg" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                  <p className="text-[11px] text-muted">Upload file ditunda sampai keputusan Blaze — v1 hanya foto via URL + checklist verifikasi.</p>
                </div>
                <div className="space-y-1">
                  <span className="block font-semibold">Checklist verifikasi foto (semua wajib dicentang agar foto ditandai terverifikasi)</span>
                  {([
                    { key: 'ratio', label: 'Rasio 1:1' },
                    { key: 'background', label: 'Latar putih penuh' },
                    { key: 'rounded', label: 'Sudut rounded 22px' },
                    { key: 'cover', label: 'Foto mengisi panel (object-cover)' },
                  ] as const).map(item => (
                    <label key={item.key} className="flex cursor-pointer items-center gap-2">
                      <input type="checkbox" checked={formPhotoChecklist[item.key]} onChange={e => setFormPhotoChecklist(prev => ({ ...prev, [item.key]: e.target.checked }))} />
                      {item.label}
                    </label>
                  ))}
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2 border-t border-gray-200 pt-1">
                <input type="checkbox" checked={formSampleCandidate} onChange={e => setFormSampleCandidate(e.target.checked)} />
                Kandidat sample (Try It First)
              </label>
              {formSaveError && (
                <div className="rounded-xl border border-error bg-white p-3 text-xs leading-relaxed text-error" role="alert">{formSaveError}</div>
              )}
              <div className="flex justify-end gap-2 border-t border-gray-200 pt-2">
                <button type="button" onClick={() => setIsAddPerfumeOpen(false)} className="rounded-lg border border-gray-200 bg-white px-4 py-2 transition hover:bg-gray-100">
                  {translations[locale].review.batal}
                </button>
                <button type="submit" disabled={savingPerfume} className="rounded-lg bg-bar px-6 py-2 font-semibold text-paper transition hover:bg-ink disabled:opacity-50">
                  {savingPerfume ? 'Menyimpan…' : editingPerfume ? translations[locale].admin.formSave : translations[locale].admin.formAdd}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <BottomSheetOrModal
        isOpen={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        locale={locale}
        title={pendingDelete ? fmt(translations[locale].admin.confirmDeleteTitle, pendingDelete.label) : ''}
        subtitle={pendingDelete
          ? pendingDelete.kind === 'perfume'
            ? fmt(translations[locale].admin.confirmDeleteBodyPerfume, pendingDelete.label)
            : translations[locale].admin.confirmDeleteBodyReview
          : ''}
        maxWidth="max-w-md"
      >
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPendingDelete(null)}
            className="min-h-[44px] flex-1 border border-bar py-2 text-sm font-medium"
          >
            {translations[locale].admin.confirmDeleteCancel}
          </button>
          <button
            type="button"
            data-testid="admin-confirm-delete"
            onClick={async () => {
              if (!pendingDelete) return;
              if (pendingDelete.kind === 'perfume') {
                const id = pendingDelete.id;
                setPendingDelete(null);
                try {
                  await onDeletePerfume(id);
                } catch (err) {
                  setCatalogActionError(err instanceof Error ? err.message : 'Gagal menghapus parfum. Coba lagi.');
                }
                return;
              }
              onDeleteReview(pendingDelete.id);
              setPendingDelete(null);
            }}
            className="min-h-[44px] flex-1 bg-error py-2 text-sm font-medium text-paper"
          >
            {translations[locale].admin.confirmDeleteButton}
          </button>
        </div>
      </BottomSheetOrModal>
    </div>
  );
}
