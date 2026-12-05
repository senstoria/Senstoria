import React, { useState, useEffect, useRef } from 'react';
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
  Upload,
  FolderOpen,
  ClipboardList,
  Share2,
  Menu,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Settings,
  Store,
  Boxes,
  Tags,
  Percent,
  ChartLine,
} from 'lucide-react';
import { type PerfumeDoc, type CatalogSource, validatePerfumeForSave, PublishValidationError, normalizeVariants, variantLegacyFields } from '../lib/catalog.ts';
import { SFP_MAIN_FAMILIES, getSubfamilies } from '../lib/sfpFamilies.ts';
import { type BrandDoc, loadBrands, createBrand, updateBrand, validateBrandForSave } from '../lib/brands.ts';
import { PUBLISHED_PERFUMES, type CanonicalOccasionTag } from '../data/seedPerfumes.ts';
import { DUMMY_DECANTS } from '../data/dummyDecants.ts';
import { BottomSheetOrModal } from './BottomSheetOrModal.tsx';
import { ReviewState, WaitlistState } from '../lib/derivedCalculations.ts';
import { db, fetchAllWaitlistEntriesForAdmin, fetchAllSalesOrdersForAdmin, updateSalesOrderStatus, updateSalesOrderTracking, fetchAllSharedStoriesForAdmin, revokeSharedStory, fetchAllUsersForAdmin, fetchAllPromoCodesForAdmin, type AdminUserRow } from '../lib/firebase.ts';
import { nextAdminStatuses, type SalesOrder, type SalesOrderStatus, type PromoCode } from '../lib/salesN12.ts';
import type { SharedStoryDoc } from '../lib/storySharingN13.ts';
import { Locale, formatCurrency, formatPriceOrNoData, formatScoreOutOfFive, translations, fmt } from '../lib/i18n.ts';
import { getDriveClientId, getDriveApiKey, requestDriveAccessToken, uploadImageToDrive, pickImageFromDrive, isDriveUploadError } from '../lib/googleDrive.ts';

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

type AdminTab = 'analytics' | 'catalog' | 'brands' | 'products' | 'inventory' | 'customers' | 'categories' | 'promotions' | 'reviews' | 'waitlist' | 'orders' | 'shared' | 'flags' | 'settings';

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
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [menuOpen, setMenuOpen] = useState(false);

  // Surge full: state sidebar/header/dashboard.
  // Sidebar ciutkan disimpan sebagai preferensi admin lokal (bukan data bisnis).
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try { return localStorage.getItem('senstoria_admin_sidebar_collapsed') === '1'; } catch { return false; }
  });
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({});
  const [storeMenuOpen, setStoreMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [dateRange, setDateRange] = useState<'7' | '30' | '90' | 'all'>('30');
  const [rangeMenuOpen, setRangeMenuOpen] = useState(false);
  const [catalogPage, setCatalogPage] = useState(1);
  const [catalogRowsPerPage, setCatalogRowsPerPage] = useState(10);
  const [productsSizeFilter, setProductsSizeFilter] = useState<'all' | 5 | 10>('all');
  const [productsPage, setProductsPage] = useState(1);
  const [ordersStatusFilter, setOrdersStatusFilter] = useState<'all' | SalesOrderStatus>('all');
  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersRowsPerPage, setOrdersRowsPerPage] = useState(10);
  const [stocksFilter, setStocksFilter] = useState<'all' | 'draft' | 'review' | 'published'>('all');
  const [stocksPage, setStocksPage] = useState(1);
  const [inventorySection, setInventorySection] = useState<'ledger' | 'reorder' | 'purchase'>('ledger');
  const [customersSection, setCustomersSection] = useState<'all' | 'groups'>('all');
  const [settingsSection, setSettingsSection] = useState<'general' | 'team' | 'payments' | 'notifications' | 'billing' | 'locations' | 'suppliers'>('general');
  const [customersPage, setCustomersPage] = useState(1);

  useEffect(() => {
    try { localStorage.setItem('senstoria_admin_sidebar_collapsed', sidebarCollapsed ? '1' : '0'); } catch { /* abaikan */ }
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  // ⌘K / Ctrl+K membuka palette pencarian global; Esc menutup overlay admin.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen(open => !open);
        return;
      }
      if (event.key === 'Escape') {
        setPaletteOpen(false);
        setNotifOpen(false);
        setStoreMenuOpen(false);
        setRangeMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Unduh CSV (dipakai waitlist, katalog, dan ringkasan dashboard).
  const downloadCsv = (filename: string, header: string[], rows: (string | number)[][]) => {
    const escapeCell = (value: string | number) => {
      const text = String(value);
      return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const csv = [header, ...rows].map(r => r.map(escapeCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const todayStamp = () => new Date().toISOString().slice(0, 10);

  const handleExportWaitlistCsv = () => {
    if (waitlistEntries.length === 0) return;
    downloadCsv(`senstoria_waitlist_${todayStamp()}.csv`,
      ['ID', 'Perfume ID', 'Size (ml)', 'Email', 'WhatsApp', 'Notification', 'Status', 'Timestamp'],
      waitlistEntries.map(w => [w.id, w.perfume_id, w.size_ml, w.email, w.whatsapp_number || '', w.notification_pref || '', w.status, w.created_at]));
  };

  const handleExportCatalogCsv = (rows: PerfumeDoc[] = filteredPerfumes) => {
    if (rows.length === 0) return;
    downloadCsv(`senstoria_katalog_${todayStamp()}.csv`,
      ['ID', 'Brand', 'Nama', 'Family', 'Konsentrasi', 'Asal', 'Harga resmi (Rp)', 'Status', 'Foto terverifikasi'],
      rows.map(p => [p.id, p.brand, p.name, p.primary_family || '', p.concentration ?? '', p.origin ?? '', p.reference_price_idr ?? '', p.data_status, p.photo_verified ? 'ya' : 'tidak']));
  };

  const handleExportDashboardCsv = () => {
    downloadCsv(`senstoria_dashboard_${todayStamp()}.csv`,
      ['Metrik', 'Nilai', 'Periode'],
      [
        ['Klik afiliasi (counted)', adminClicks.totalCounted, dateRangeLabel()],
        ['Waitlist (total)', totalWaitlistCount, dateRangeLabel()],
        ['Ulasan (total)', reviews.length, dateRangeLabel()],
        ['Pesanan (total)', salesOrders.length, dateRangeLabel()],
        ['Katalog (total)', perfumes.length, 'semua waktu'],
        ['Katalog published', perfumes.filter(p => p.data_status === 'published').length, 'semua waktu'],
        ['Katalog draft', perfumes.filter(p => p.data_status === 'draft').length, 'semua waktu'],
      ]);
  };

  // Rentang tanggal dashboard: KPI dihitung dari timestamp nyata dalam
  // jendela ini; periode sebelumnya = jendela sama panjang tepat sebelumnya.
  // Chart family dan tabel TIDAK difilter waktu — baris seed pra-migrasi
  // tidak punya created_at, jadi filter waktu akan mengosongkannya secara
  // menyesatkan; chart menampilkan keadaan katalog saat ini (jujur).
  const rangeDays = dateRange === 'all' ? null : Number(dateRange);
  const nowMs = Date.now();
  const rangeStartMs = rangeDays === null ? null : nowMs - rangeDays * 86400000;
  const prevStartMs = rangeDays === null ? null : nowMs - rangeDays * 2 * 86400000;
  const inWindow = (iso: string | undefined | null, fromMs: number | null, toMs: number | null) => {
    if (!iso) return false;
    const t = new Date(iso).getTime();
    if (Number.isNaN(t)) return false;
    if (fromMs !== null && t < fromMs) return false;
    if (toMs !== null && t >= toMs) return false;
    return true;
  };
  const countInWindow = (items: { created_at?: string }[], fromMs: number | null, toMs: number | null) =>
    items.filter(item => inWindow(item.created_at, fromMs, toMs)).length;
  const dateRangeLabel = () => {
    if (dateRange === 'all') return translations[locale].admin.dashRangeAll;
    const fmtDate = (ms: number) => new Date(ms).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', { day: 'numeric', month: 'short' });
    return `${fmtDate(rangeStartMs ?? nowMs)} – ${fmtDate(nowMs)}`;
  };
  const trendFor = (current: number, previous: number): { kind: 'up' | 'down' | 'flat' | 'new' | 'none'; pct: number | null } => {
    if (previous === 0) return current > 0 ? { kind: 'new', pct: null } : { kind: 'none', pct: null };
    const pct = ((current - previous) / previous) * 100;
    return { kind: pct > 0.0001 ? 'up' : pct < -0.0001 ? 'down' : 'flat', pct };
  };

  // Pagination dipakai ulang katalog, stocks, products, dan orders.
  const renderPagination = (page: number, totalPages: number, total: number, rowsPerPage: number, onPageChange: (page: number) => void, onRowsPerPageChange?: (n: number) => void) => {
    if (total === 0) return null;
    const start = (page - 1) * rowsPerPage + 1;
    const end = Math.min(page * rowsPerPage, total);
    const pages: number[] = [];
    for (let p = 1; p <= totalPages; p++) pages.push(p);
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
        <div className="flex items-center gap-2">
          {onRowsPerPageChange && (
            <label className="flex items-center gap-2 text-secondary">
              {translations[locale].admin.paginationRowsPerPage}
              <select value={rowsPerPage} onChange={e => onRowsPerPageChange(Number(e.target.value))} className="min-h-[36px] rounded-lg border border-gray-200 bg-white px-2 text-xs text-ink" aria-label={translations[locale].admin.paginationRowsPerPage}>
                {[5, 10, 25].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          )}
          <span className="text-secondary">{fmt(translations[locale].admin.paginationOf, start, end, total)}</span>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} aria-label={translations[locale].admin.paginationPrev} className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-gray-200 bg-white text-ink transition hover:bg-gray-100 disabled:opacity-40">
            <ChevronLeft className="h-4 w-4" />
          </button>
          {pages.map(p => (
            <button key={p} type="button" onClick={() => onPageChange(p)} aria-current={p === page ? 'page' : undefined} className={`flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border px-2 text-xs font-semibold transition ${p === page ? 'border-bar bg-bar text-paper' : 'border-gray-200 bg-white text-ink hover:bg-gray-100'}`}>
              {p}
            </button>
          ))}
          <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} aria-label={translations[locale].admin.paginationNext} className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-gray-200 bg-white text-ink transition hover:bg-gray-100 disabled:opacity-40">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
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

  // Reset pagination saat filter/pencarian berubah supaya tidak tertahan di halaman kosong.
  useEffect(() => { setCatalogPage(1); }, [catalogStatusFilter, catalogQuery]);
  useEffect(() => { setProductsPage(1); }, [productsSizeFilter]);
  useEffect(() => { setOrdersPage(1); }, [ordersStatusFilter]);
  useEffect(() => { setStocksPage(1); }, [stocksFilter]);
  useEffect(() => { setCustomersPage(1); }, [customersSection]);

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

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [usersError, setUsersError] = useState(false);
  useEffect(() => {
    fetchAllUsersForAdmin()
      .then(entries => { setUsers(entries); setUsersLoaded(true); })
      .catch(() => { setUsersError(true); setUsersLoaded(true); });
  }, []);

  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [promosLoaded, setPromosLoaded] = useState(false);
  const [promosError, setPromosError] = useState(false);
  useEffect(() => {
    fetchAllPromoCodesForAdmin()
      .then(entries => { setPromoCodes(entries); setPromosLoaded(true); })
      .catch(() => { setPromosError(true); setPromosLoaded(true); });
  }, []);

  // Brands (rombak form parfum, perintah founder 29 Nov 2026): daftar brand
  // untuk dropdown Brand di form parfum. Koleksi dimulai KOSONG — asal
  // brand untuk brand katalog yang sudah ada tidak diketahui, jadi tidak
  // di-seed (seeding akan mengarang data). Tanpa rules yang ter-publish,
  // pemuatan/penulisan gagal dan halaman menampilkan keadaan error yang jujur.
  const [brands, setBrands] = useState<BrandDoc[]>([]);
  const [brandsLoaded, setBrandsLoaded] = useState(false);
  const [brandsError, setBrandsError] = useState(false);
  useEffect(() => {
    loadBrands(db)
      .then(list => { setBrands(list); setBrandsLoaded(true); })
      .catch(() => { setBrandsError(true); setBrandsLoaded(true); });
  }, []);
  const [editingBrand, setEditingBrand] = useState<BrandDoc | null>(null);
  const [isAddBrandOpen, setIsAddBrandOpen] = useState(false);
  const [brandFormName, setBrandFormName] = useState('');
  const [brandFormOrigin, setBrandFormOrigin] = useState<'ID' | 'INT'>('ID');
  const [brandFormError, setBrandFormError] = useState<string | null>(null);
  const [savingBrand, setSavingBrand] = useState(false);

  const handleOpenAddBrand = () => {
    setEditingBrand(null);
    setBrandFormName('');
    setBrandFormOrigin('ID');
    setBrandFormError(null);
    setIsAddBrandOpen(true);
  };

  const handleOpenEditBrand = (b: BrandDoc) => {
    setEditingBrand(b);
    setBrandFormName(b.name);
    setBrandFormOrigin(b.origin);
    setBrandFormError(null);
    setIsAddBrandOpen(true);
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingBrand) return;
    const reasons = validateBrandForSave({ name: brandFormName.trim(), origin: brandFormOrigin });
    if (reasons.length > 0) {
      setBrandFormError(reasons[0].message);
      return;
    }
    if (!db) {
      setBrandFormError(admin.brandsLoadError);
      return;
    }
    setBrandFormError(null);
    setSavingBrand(true);
    try {
      if (editingBrand) await updateBrand(db, { ...editingBrand, name: brandFormName.trim(), origin: brandFormOrigin });
      else await createBrand(db, { name: brandFormName.trim(), origin: brandFormOrigin });
      setBrands(await loadBrands(db));
      setIsAddBrandOpen(false);
      setEditingBrand(null);
    } catch {
      setBrandFormError(admin.brandsLoadError);
    } finally {
      setSavingBrand(false);
    }
  };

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
  const [formOccasionTags, setFormOccasionTags] = useState<CanonicalOccasionTag[]>([]);
  // Varian 1–3 baris (rombak form, perintah founder 29 Nov 2026). Harga dan
  // ukuran disimpan sebagai array di PerfumeDoc.variants; field harga/ukuran
  // lama disinkronkan dari varian pertama agar Catalog/Detail/Compare jalan.
  const [formVariants, setFormVariants] = useState<{ price: string; size: string }[]>([{ price: '', size: '' }]);
  const [formReleaseYear, setFormReleaseYear] = useState('');
  const [formPerfumer, setFormPerfumer] = useState('');
  const [formTopNotes, setFormTopNotes] = useState('');
  const [formHeartNotes, setFormHeartNotes] = useState('');
  const [formBaseNotes, setFormBaseNotes] = useState('');
  const [formDescriptionId, setFormDescriptionId] = useState('');
  const [formDescriptionEn, setFormDescriptionEn] = useState('');
  const [formShopeeUrl, setFormShopeeUrl] = useState('');
  const [formTokopediaUrl, setFormTokopediaUrl] = useState('');
  const [formSourceUrl, setFormSourceUrl] = useState('');
  const [formSourceDate, setFormSourceDate] = useState('');
  const [formPhotoUrl, setFormPhotoUrl] = useState('');
  // Upload via Drive (perintah founder 29 Nov 2026): status upload sesi ini
  // + URL hasil upload, untuk mencatat image_source saat simpan. Token
  // Drive tidak disimpan di state — hanya hidup di memori saat upload.
  const [driveUploadStatus, setDriveUploadStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [driveUploadError, setDriveUploadError] = useState<string | null>(null);
  const [driveUploadedUrl, setDriveUploadedUrl] = useState('');
  // Pilih dari Drive (perintah founder 29 Nov 2026): status pilihan sesi
  // ini + URL hasil pilihan, untuk mencatat image_source saat simpan.
  // Terpisah dari status upload — admin bisa memakai salah satu alur.
  const [drivePickStatus, setDrivePickStatus] = useState<'idle' | 'picking' | 'done' | 'error'>('idle');
  const [drivePickError, setDrivePickError] = useState<string | null>(null);
  const [drivePickedUrl, setDrivePickedUrl] = useState('');
  const driveFileInputRef = useRef<HTMLInputElement | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formSaveError, setFormSaveError] = useState<string | null>(null);
  const [savingPerfume, setSavingPerfume] = useState(false);

  const resetFormState = () => {
    setFormName('');
    setFormBrand('');
    setFormFamily('');
    setFormSecondaryFamily('');
    setFormGender('');
    setFormOccasionTags([]);
    setFormVariants([{ price: '', size: '' }]);
    setFormReleaseYear('');
    setFormPerfumer('');
    setFormTopNotes('');
    setFormHeartNotes('');
    setFormBaseNotes('');
    setFormDescriptionId('');
    setFormDescriptionEn('');
    setFormShopeeUrl('');
    setFormTokopediaUrl('');
    setFormSourceUrl('');
    setFormSourceDate('');
    setFormPhotoUrl('');
    setDriveUploadStatus('idle');
    setDriveUploadError(null);
    setDriveUploadedUrl('');
    setDrivePickStatus('idle');
    setDrivePickError(null);
    setDrivePickedUrl('');
    setFormErrors({});
    setFormSaveError(null);
  };

  const handleOpenAdd = () => {
    setEditingPerfume(null);
    resetFormState();
    setIsAddPerfumeOpen(true);
  };

  // Normalisasi nilai family lama ke label kanonik SFP bila cocok tanpa
  // memperhatikan huruf besar/kecil (mis. 'woody' → 'Woody'). Nilai lama
  // yang tidak cocok dipertahankan apa adanya dan tampil sebagai opsi
  // tambahan di dropdown supaya edit tidak menghilangkan data.
  const normalizeFamilyValue = (value: string | undefined, options: string[]): string => {
    if (!value) return '';
    const match = options.find(o => o.toLowerCase() === value.toLowerCase());
    return match ?? value;
  };

  const handleOpenEdit = (p: PerfumeDoc) => {
    setEditingPerfume(p);
    setFormName(p.name);
    setFormBrand(p.brand);
    const primary = normalizeFamilyValue(
      p.primary_family,
      SFP_MAIN_FAMILIES.map(f => f.label),
    );
    setFormFamily(primary);
    setFormSecondaryFamily(normalizeFamilyValue(p.secondary_family, getSubfamilies(primary)));
    setFormGender(p.gender_label === 'unknown' ? '' : p.gender_label);
    setFormOccasionTags(p.occasion_tags ?? []);
    setFormVariants(
      p.variants && p.variants.length > 0
        ? p.variants.map(v => ({ price: v.price_idr ? String(v.price_idr) : '', size: v.size_ml ? String(v.size_ml) : '' }))
        : [{ price: p.reference_price_idr ? String(p.reference_price_idr) : '', size: p.reference_price_size_ml ? String(p.reference_price_size_ml) : '' }],
    );
    setFormReleaseYear(p.release_year ? String(p.release_year) : '');
    setFormPerfumer(p.perfumer ?? '');
    setFormTopNotes(p.top_notes);
    setFormHeartNotes(p.heart_notes);
    setFormBaseNotes(p.base_notes);
    setFormDescriptionId(p.description_id);
    setFormDescriptionEn(p.description_en);
    setFormShopeeUrl(p.affiliate_shopee_url ?? '');
    setFormTokopediaUrl(p.affiliate_tokopedia_url ?? '');
    setFormSourceUrl(p.source_official_url ?? '');
    setFormSourceDate(p.source_checked_date ?? '');
    setFormPhotoUrl(p.photo_url ?? p.image_url ?? '');
    // Upload sesi sebelumnya tidak terbawa ke edit berikutnya: URL yang
    // dimuat bukan hasil upload sesi ini, jadi image_source lama dipertahankan.
    setDriveUploadStatus('idle');
    setDriveUploadError(null);
    setDriveUploadedUrl('');
    setDrivePickStatus('idle');
    setDrivePickError(null);
    setDrivePickedUrl('');
    setFormErrors({});
    setFormSaveError(null);
    setIsAddPerfumeOpen(true);
  };

  const FORM_ERROR_FIELD_LABELS: Record<'name' | 'brand' | 'source_official_url', string> = {
    name: translations[locale].admin.formName.replace(/:$/, ''),
    brand: translations[locale].admin.formBrand.replace(/:$/, ''),
    source_official_url: translations[locale].admin.formSourceUrlLabel,
  };

  const handleSavePerfumeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingPerfume) return;
    // Checklist verifikasi foto DIBUANG (perintah founder 29 Nov 2026):
    // photo_verified dipertahankan HANYA bila URL foto tidak berubah saat
    // edit; foto baru atau URL yang diganti selalu belum terverifikasi.
    const existingPhotoUrl = editingPerfume?.photo_url ?? editingPerfume?.image_url ?? '';
    const photoVerified =
      formPhotoUrl.trim() !== '' && formPhotoUrl.trim() === existingPhotoUrl
        ? Boolean(editingPerfume?.photo_verified)
        : false;
    // Asal brand melekat pada brand (bukan lagi di tiap parfum): bila brand
    // yang dipilih ada di daftar Brands, origin disinkronkan dari sana;
    // bila tidak ada (brand lama), nilai lama dipertahankan.
    const matchedBrand = brands.find(b => b.name === formBrand.trim());
    const variants = normalizeVariants(
      formVariants.map(v => ({ price_idr: Number(v.price) || 0, size_ml: Number(v.size) || 0 })),
    );
    const doc: PerfumeDoc = {
      ...(editingPerfume ?? {}),
      id: editingPerfume ? editingPerfume.id : 'prf_' + Math.random().toString(36).substring(2, 8),
      slug: editingPerfume
        ? editingPerfume.slug
        : `${formBrand}-${formName}`.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      name: formName.trim(),
      brand: formBrand.trim(),
      origin: matchedBrand?.origin ?? editingPerfume?.origin,
      ...(formReleaseYear.trim() ? { release_year: Number(formReleaseYear) } : { release_year: undefined }),
      gender_label: (formGender || 'unknown') as PerfumeDoc['gender_label'],
      primary_family: formFamily.trim() || undefined,
      secondary_family: formSecondaryFamily.trim() || undefined,
      ...(variants.length > 0 ? { variants } : { variants: undefined }),
      ...variantLegacyFields(variants),
      price_is_sample: false,
      top_notes: formTopNotes.trim(),
      heart_notes: formHeartNotes.trim(),
      base_notes: formBaseNotes.trim(),
      longevity_expected_band: editingPerfume ? editingPerfume.longevity_expected_band : 'unknown',
      projection_expected: editingPerfume?.projection_expected ?? 0,
      description_id: formDescriptionId.trim(),
      description_en: formDescriptionEn.trim(),
      sample_candidate: editingPerfume ? editingPerfume.sample_candidate : false,
      shopee_url: '',
      tokopedia_url: '',
      affiliate_shopee_url: formShopeeUrl.trim() || undefined,
      affiliate_tokopedia_url: formTokopediaUrl.trim() || undefined,
      data_status: editingPerfume ? editingPerfume.data_status : 'draft',
      source_official_url: formSourceUrl.trim() || undefined,
      source_checked_date: formSourceDate || undefined,
      verified_by: editingPerfume?.verified_by,
      ...(formPhotoUrl.trim()
        ? { photo_url: formPhotoUrl.trim(), photo_verified: photoVerified }
        : { photo_url: undefined, photo_verified: false }),
      // Bila URL foto saat ini adalah hasil upload Drive sesi ini, catat
      // sumbernya di field image_source yang sudah ada di skema (bukan
      // field baru). Bila admin menempel URL lain sesudah upload, kondisi
      // ini tidak terpenuhi dan image_source lama dipertahankan.
      ...(formPhotoUrl.trim() !== '' && driveUploadedUrl !== '' && formPhotoUrl.trim() === driveUploadedUrl
        ? { image_source: 'Google Drive (upload admin)' }
        : {}),
      // Sama untuk hasil "Pilih dari Drive" sesi ini — dicek sesudah
      // upload supaya pilihan yang lebih baru menang bila keduanya cocok
      // (tidak mungkin terjadi; URL hasil pilih dan upload selalu beda).
      ...(formPhotoUrl.trim() !== '' && drivePickedUrl !== '' && formPhotoUrl.trim() === drivePickedUrl
        ? { image_source: 'Google Drive (pilih dari Drive)' }
        : {}),
      ...(formOccasionTags.length > 0 ? { occasion_tags: formOccasionTags } : { occasion_tags: undefined }),
      ...(formPerfumer.trim() ? { perfumer: formPerfumer.trim() } : { perfumer: undefined }),
    } as PerfumeDoc;

    const reasons = validatePerfumeForSave(doc);
    const errors: Record<string, string> = {};
    const FORM_ERROR_MESSAGE_KEYS: Record<string, string> = {
      name: 'formErrorNameRequired',
      brand: 'formErrorBrandRequired',
    };
    for (const r of reasons) {
      const key = FORM_ERROR_MESSAGE_KEYS[r.field];
      // Field tanpa kunci i18n (mis. format URL sumber, link affiliate)
      // memakai pesan dari validatePerfumeForSave supaya tetap tampil.
      errors[r.field] = key ? (admin as Record<string, string>)[key] : r.message;
    }
    if (!doc.source_official_url || !doc.source_official_url.trim()) {
      errors.source_official_url = admin.formErrorSourceUrlRequired;
    }
    if (Object.keys(errors).length > 0) {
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
  // Client ID + API key Drive dibaca sekali per render; null = setup belum
  // dilakukan (tombol tampil nonaktif, form tetap berfungsi penuh via URL).
  const driveClientId = getDriveClientId();
  const driveApiKey = getDriveApiKey();

  /** Petakan kode error "Pilih dari Drive" (googleDrive.ts) ke teks i18n. */
  const drivePickErrorMessage = (err: unknown): string => {
    if (!isDriveUploadError(err)) return admin.photoPickDriveErrorFailed;
    switch (err.code) {
      case 'no_api_key': return admin.photoPickDriveErrorNoApiKey;
      case 'no_client_id': return admin.photoUploadDriveSetupMissing;
      case 'picker_load_failed': return admin.photoPickDriveErrorPickerLoad;
      case 'picker_cancelled': return admin.photoPickDriveCancelled;
      case 'token_failed': return admin.photoPickDriveErrorToken;
      case 'permission_failed': return admin.photoPickDriveErrorPermission;
      case 'gis_load_failed': return admin.photoUploadDriveErrorGis;
      case 'popup_blocked': return admin.photoUploadDriveErrorPopupBlocked;
      case 'popup_closed': return admin.photoUploadDriveErrorPopupClosed;
      case 'access_denied': return admin.photoUploadDriveErrorAccessDenied;
      default: return admin.photoPickDriveErrorFailed;
    }
  };

  /**
   * Tombol "Pilih dari Drive": buka Google Picker (jendela browser Drive
   * asli) → admin memilih satu foto yang sudah ada di Drive → file
   * dibagikan publik → URL foto terisi + preview tampil. Dibatalkan →
   * kembali idle tanpa pesan error. Checklist verifikasi foto TIDAK
   * dicentang otomatis — admin tetap memeriksa manual.
   */
  const handleDrivePickClick = async () => {
    if (!driveClientId || !driveApiKey || drivePickStatus === 'picking') return;
    setDrivePickError(null);
    setDrivePickStatus('picking');
    try {
      const { thumbnailUrl } = await pickImageFromDrive(driveClientId, driveApiKey);
      setFormPhotoUrl(thumbnailUrl);
      setDrivePickedUrl(thumbnailUrl);
      setDrivePickStatus('done');
    } catch (err) {
      if (isDriveUploadError(err) && err.code === 'picker_cancelled') {
        setDrivePickStatus('idle');
        return;
      }
      setDrivePickStatus('error');
      setDrivePickError(drivePickErrorMessage(err));
    }
  };

  /** Petakan kode error upload Drive (googleDrive.ts) ke teks i18n. */
  const driveErrorMessage = (err: unknown): string => {
    if (!isDriveUploadError(err)) return admin.photoUploadDriveErrorUpload;
    switch (err.code) {
      case 'not_image': return admin.photoUploadDriveErrorNotImage;
      case 'popup_blocked': return admin.photoUploadDriveErrorPopupBlocked;
      case 'popup_closed': return admin.photoUploadDriveErrorPopupClosed;
      case 'access_denied': return admin.photoUploadDriveErrorAccessDenied;
      case 'permission_failed': return admin.photoUploadDriveErrorPermission;
      case 'gis_load_failed': return admin.photoUploadDriveErrorGis;
      case 'no_client_id': return admin.photoUploadDriveSetupMissing;
      case 'token_failed': return admin.photoUploadDriveErrorToken;
      case 'upload_failed':
      default: return admin.photoUploadDriveErrorUpload;
    }
  };

  /** Tombol "Upload via Drive": buka file picker; upload sendiri jalan di onChange. */
  const handleDriveUploadClick = () => {
    if (!driveClientId || driveUploadStatus === 'uploading') return;
    setDriveUploadError(null);
    driveFileInputRef.current?.click();
  };

  /**
   * Alur upload Drive (client-side, tanpa backend): pilih file gambar →
   * minta access token GIS (scope drive.file) → upload multipart →
   * bagikan publik → isi URL foto + tandai sumber. Checklist verifikasi
   * foto TIDAK dicentang otomatis — admin tetap memeriksa manual.
   */
  const handleDriveFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Kosongkan value agar file yang sama bisa dipilih ulang.
    e.target.value = '';
    if (!file) return;
    if (!driveClientId) {
      setDriveUploadStatus('error');
      setDriveUploadError(admin.photoUploadDriveSetupMissing);
      return;
    }
    setDriveUploadStatus('uploading');
    setDriveUploadError(null);
    try {
      const token = await requestDriveAccessToken(driveClientId);
      const { thumbnailUrl } = await uploadImageToDrive(file, token);
      setFormPhotoUrl(thumbnailUrl);
      setDriveUploadedUrl(thumbnailUrl);
      setDriveUploadStatus('done');
    } catch (err) {
      setDriveUploadStatus('error');
      setDriveUploadError(driveErrorMessage(err));
    }
  };
  const navItems: { id: AdminTab; label: string; icon: typeof BarChart3; count?: number }[] = [
    { id: 'analytics', label: admin.navDashboard, icon: BarChart3 },
    { id: 'catalog', label: admin.navCatalog, icon: Package, count: perfumes.length },
    { id: 'brands', label: admin.navBrands, icon: Store, count: brands.length },
    { id: 'products', label: admin.navProducts, icon: ShoppingBag },
    { id: 'inventory', label: admin.navInventory, icon: Boxes },
    { id: 'customers', label: admin.navCustomers, icon: Users, count: users.length },
    { id: 'categories', label: admin.navCategories, icon: Tags },
    { id: 'promotions', label: admin.navPromotions, icon: Percent, count: promoCodes.filter(p => p.active).length },
    { id: 'reviews', label: admin.navReviews, icon: MessageSquare, count: reviews.filter(r => r.status === 'pending_moderation').length },
    { id: 'waitlist', label: admin.navWaitlist, icon: Users, count: waitlistEntries.length },
    { id: 'orders', label: admin.navOrders, icon: ClipboardList, count: salesOrders.length },
    { id: 'shared', label: admin.navShared, icon: Share2, count: sharedStories.filter(s => !s.revoked).length },
    { id: 'flags', label: admin.navFlags, icon: Sliders },
    { id: 'settings', label: admin.navSettings, icon: Settings },
  ];
  const currentSection = navItems.find(item => item.id === activeTab)?.label;
  const resolvedDecants = DUMMY_DECANTS.flatMap(decant => {
    const perfume = PUBLISHED_PERFUMES.find(p => p.id === decant.basePerfumeId);
    return perfume ? [{ decant, perfume }] : [];
  });

  // Submenu Surge (bisa dibuka-tutup): Catalog dan Products memfilter tab-nya
  // secara nyata; Settings tinggal di bawah divider "System".
  const navChildren: Record<string, { id: string; label: string; active: boolean; onSelect: () => void }[]> = {
    catalog: [
      { id: 'all', label: admin.catalogSubAll, active: activeTab === 'catalog' && catalogStatusFilter === 'all', onSelect: () => { setCatalogStatusFilter('all'); setActiveTab('catalog'); setMenuOpen(false); } },
      { id: 'published', label: admin.catalogSubPublished, active: activeTab === 'catalog' && catalogStatusFilter === 'published', onSelect: () => { setCatalogStatusFilter('published'); setActiveTab('catalog'); setMenuOpen(false); } },
      { id: 'draft', label: admin.catalogSubDraft, active: activeTab === 'catalog' && catalogStatusFilter === 'draft', onSelect: () => { setCatalogStatusFilter('draft'); setActiveTab('catalog'); setMenuOpen(false); } },
    ],
    products: [
      { id: 'all', label: admin.productsSubAll, active: activeTab === 'products' && productsSizeFilter === 'all', onSelect: () => { setProductsSizeFilter('all'); setActiveTab('products'); setMenuOpen(false); } },
      { id: '5', label: admin.productsSub5, active: activeTab === 'products' && productsSizeFilter === 5, onSelect: () => { setProductsSizeFilter(5); setActiveTab('products'); setMenuOpen(false); } },
      { id: '10', label: admin.productsSub10, active: activeTab === 'products' && productsSizeFilter === 10, onSelect: () => { setProductsSizeFilter(10); setActiveTab('products'); setMenuOpen(false); } },
    ],
    inventory: [
      { id: 'ledger', label: admin.navInventoryLedger, active: activeTab === 'inventory' && inventorySection === 'ledger', onSelect: () => { setInventorySection('ledger'); setActiveTab('inventory'); setMenuOpen(false); } },
      { id: 'reorder', label: admin.navInventoryReorder, active: activeTab === 'inventory' && inventorySection === 'reorder', onSelect: () => { setInventorySection('reorder'); setActiveTab('inventory'); setMenuOpen(false); } },
      { id: 'purchase', label: admin.navInventoryPurchase, active: activeTab === 'inventory' && inventorySection === 'purchase', onSelect: () => { setInventorySection('purchase'); setActiveTab('inventory'); setMenuOpen(false); } },
    ],
    customers: [
      { id: 'all', label: admin.navCustomersAll, active: activeTab === 'customers' && customersSection === 'all', onSelect: () => { setCustomersSection('all'); setActiveTab('customers'); setMenuOpen(false); } },
      { id: 'groups', label: admin.navCustomersGroups, active: activeTab === 'customers' && customersSection === 'groups', onSelect: () => { setCustomersSection('groups'); setActiveTab('customers'); setMenuOpen(false); } },
    ],
    settings: [
      { id: 'general', label: admin.settingsGeneralTab, active: activeTab === 'settings' && settingsSection === 'general', onSelect: () => { setSettingsSection('general'); setActiveTab('settings'); setMenuOpen(false); } },
      { id: 'team', label: admin.settingsTeamTab, active: activeTab === 'settings' && settingsSection === 'team', onSelect: () => { setSettingsSection('team'); setActiveTab('settings'); setMenuOpen(false); } },
      { id: 'payments', label: admin.settingsPaymentsTab, active: activeTab === 'settings' && settingsSection === 'payments', onSelect: () => { setSettingsSection('payments'); setActiveTab('settings'); setMenuOpen(false); } },
      { id: 'notifications', label: admin.settingsNotificationsTab, active: activeTab === 'settings' && settingsSection === 'notifications', onSelect: () => { setSettingsSection('notifications'); setActiveTab('settings'); setMenuOpen(false); } },
      { id: 'billing', label: admin.settingsBillingTab, active: activeTab === 'settings' && settingsSection === 'billing', onSelect: () => { setSettingsSection('billing'); setActiveTab('settings'); setMenuOpen(false); } },
      { id: 'locations', label: admin.settingsLocationsTab, active: activeTab === 'settings' && settingsSection === 'locations', onSelect: () => { setSettingsSection('locations'); setActiveTab('settings'); setMenuOpen(false); } },
      { id: 'suppliers', label: admin.settingsSuppliersTab, active: activeTab === 'settings' && settingsSection === 'suppliers', onSelect: () => { setSettingsSection('suppliers'); setActiveTab('settings'); setMenuOpen(false); } },
    ],
  };
  const sidebarQ = sidebarQuery.trim().toLowerCase();
  const matchesSidebarQuery = (text: string) => sidebarQ === '' || text.toLowerCase().includes(sidebarQ);
  const mainNavItems = navItems.filter(item => item.id !== 'settings');
  const settingsNavItem = navItems.find(item => item.id === 'settings');
  const visibleNavItems = mainNavItems.filter(item =>
    matchesSidebarQuery(item.label) || (navChildren[item.id] ?? []).some(child => matchesSidebarQuery(child.label)));
  const analyticsVisible = matchesSidebarQuery(admin.navAnalytics);
  const settingsChildrenFiltered = (navChildren['settings'] ?? []).filter(child => matchesSidebarQuery(child.label));
  const settingsVisible = Boolean(settingsNavItem && (matchesSidebarQuery(settingsNavItem.label) || settingsChildrenFiltered.length > 0));
  const showSystem = sidebarQ === '' || analyticsVisible || settingsVisible;

  // Jumlah yang butuh perhatian (pill "Attention" di header).
  const attentionCount = reviews.filter(r => r.status === 'pending_moderation').length;

  // KPI dashboard: nilai = hitungan dalam rentang tanggal; periode
  // sebelumnya = jendela sama panjang sebelumnya. Semua dari timestamp nyata.
  const clicksCurrent = rangeDays === null ? adminClicks.totalCounted : adminClicks.clicks.filter(c => inWindow(c.timestamp, rangeStartMs, nowMs)).length;
  const clicksPrevious = rangeDays === null ? 0 : adminClicks.clicks.filter(c => inWindow(c.timestamp, prevStartMs, rangeStartMs)).length;
  const waitlistCurrent = rangeDays === null ? totalWaitlistCount : countInWindow(waitlistEntries, rangeStartMs, nowMs);
  const waitlistPrevious = rangeDays === null ? 0 : countInWindow(waitlistEntries, prevStartMs, rangeStartMs);
  const reviewsCurrent = rangeDays === null ? reviews.length : countInWindow(reviews, rangeStartMs, nowMs);
  const reviewsPrevious = rangeDays === null ? 0 : countInWindow(reviews, prevStartMs, rangeStartMs);
  const ordersCurrent = rangeDays === null ? salesOrders.length : countInWindow(salesOrders, rangeStartMs, nowMs);
  const ordersPrevious = rangeDays === null ? 0 : countInWindow(salesOrders, prevStartMs, rangeStartMs);
  const ordersCompleted = salesOrders.filter(o => o.status === 'selesai').length;

  const renderKpiCard = (label: string, current: number, previous: number, contextLine: string) => {
    const trend = rangeDays === null ? { kind: 'none' as const, pct: null } : trendFor(current, previous);
    const pillStyle: React.CSSProperties | undefined =
      trend.kind === 'up' || trend.kind === 'new' ? { backgroundColor: '#dcfce7', color: '#15803d' }
      : trend.kind === 'down' ? { backgroundColor: '#fee2e2', color: '#b91c1c' }
      : trend.kind === 'flat' || trend.kind === 'none' ? { backgroundColor: '#f3f4f6', color: '#4b5563' }
      : undefined;
    return (
      <div className="space-y-1 rounded-xl border border-gray-200 bg-white p-5">
        <span className="block text-xs font-semibold uppercase tracking-wide text-secondary">{label}</span>
        <div className="flex flex-wrap items-baseline gap-2">
          <p className="font-sans text-3xl font-bold text-ink">{current}</p>
          {rangeDays !== null && pillStyle && (
            <span className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold" style={pillStyle}>
              {trend.kind === 'up' && <><ArrowUpRight className="h-3 w-3" />{trend.pct?.toFixed(1)}%</>}
              {trend.kind === 'down' && <><ArrowDownRight className="h-3 w-3" />{Math.abs(trend.pct ?? 0).toFixed(1)}%</>}
              {trend.kind === 'flat' && <>0%</>}
              {trend.kind === 'new' && <>{admin.dashTrendNew}</>}
              {trend.kind === 'none' && <>—</>}
            </span>
          )}
        </div>
        <span className="block border-t border-gray-200 pt-2 text-xs text-muted">
          {rangeDays === null ? contextLine : fmt(admin.dashVsPrevious, String(previous))}
        </span>
      </div>
    );
  };

  // Chart: parfum published per family (keadaan katalog saat ini).
  const publishedPerfumes = perfumes.filter(p => p.data_status === 'published');
  const familyCounts = new Map<string, number>();
  for (const p of publishedPerfumes) {
    const family = (p.primary_family || '').trim();
    if (!family) continue;
    familyCounts.set(family, (familyCounts.get(family) ?? 0) + 1);
  }
  const topFamilies = [...familyCounts.entries()].map(([family, count]) => ({ family, count })).sort((a, b) => b.count - a.count).slice(0, 7);
  const familyTotal = topFamilies.reduce((sum, f) => sum + f.count, 0);
  const maxFamilyCount = topFamilies.length > 0 ? topFamilies[0].count : 0;
  const FAMILY_COLORS = ['#ec4899', '#8b5cf6', '#3b82f6', '#f59e0b', '#14b8a6', '#22c55e', '#ef4444'];

  // Irisan halaman untuk pagination (katalog, stocks, products, orders).
  const stocksFiltered = perfumes.filter(p => stocksFilter === 'all' || p.data_status === stocksFilter);
  const stocksTotalPages = Math.max(1, Math.ceil(stocksFiltered.length / 5));
  const stocksPageSafe = Math.min(stocksPage, stocksTotalPages);
  const stocksRows = stocksFiltered.slice((stocksPageSafe - 1) * 5, stocksPageSafe * 5);

  const catalogTotalPages = Math.max(1, Math.ceil(filteredPerfumes.length / catalogRowsPerPage));
  const catalogPageSafe = Math.min(catalogPage, catalogTotalPages);
  const catalogRows = filteredPerfumes.slice((catalogPageSafe - 1) * catalogRowsPerPage, catalogPageSafe * catalogRowsPerPage);

  const productsFiltered = productsSizeFilter === 'all' ? resolvedDecants : resolvedDecants.filter(({ decant }) => decant.sizeMl === productsSizeFilter);
  const productsTotalPages = Math.max(1, Math.ceil(productsFiltered.length / 5));
  const productsPageSafe = Math.min(productsPage, productsTotalPages);
  const productsRows = productsFiltered.slice((productsPageSafe - 1) * 5, productsPageSafe * 5);

  const ordersFiltered = ordersStatusFilter === 'all' ? salesOrders : salesOrders.filter(o => o.status === ordersStatusFilter);
  const ordersTotalPages = Math.max(1, Math.ceil(ordersFiltered.length / ordersRowsPerPage));
  const ordersPageSafe = Math.min(ordersPage, ordersTotalPages);
  const ordersRows = ordersFiltered.slice((ordersPageSafe - 1) * ordersRowsPerPage, ordersPageSafe * ordersRowsPerPage);
  const customersTotalPages = Math.max(1, Math.ceil(users.length / 10));
  const customersPageSafe = Math.min(customersPage, customersTotalPages);
  const customersRows = users.slice((customersPageSafe - 1) * 10, customersPageSafe * 10);

  // Palette pencarian global (⌘K): halaman admin + katalog (nyata).
  type PaletteItem = { kind: 'page' | 'perfume'; key: string; label: string; sub?: string; run: () => void };
  const palettePages: PaletteItem[] = [
    ...navItems.map((item): PaletteItem => ({
      kind: 'page',
      key: `page-${item.id}`,
      label: item.label,
      run: () => { setActiveTab(item.id); setPaletteOpen(false); setMenuOpen(false); },
    })),
    { kind: 'page', key: 'page-analytics-link', label: admin.navAnalytics, run: () => { setActiveTab('analytics'); setPaletteOpen(false); setMenuOpen(false); } },
  ];
  const paletteQ = paletteQuery.trim().toLowerCase();
  const palettePageResults = paletteQ === '' ? palettePages : palettePages.filter(p => p.label.toLowerCase().includes(paletteQ));
  const palettePerfumeResults: PaletteItem[] = (paletteQ === '' ? perfumes.slice(0, 5) : perfumes.filter(p => `${p.brand} ${p.name} ${(p.primary_family || '')}`.toLowerCase().includes(paletteQ))).slice(0, 8).map(p => ({
    kind: 'perfume',
    key: `perfume-${p.id}`,
    label: `${p.brand} — ${p.name}`,
    sub: p.data_status,
    run: () => { setActiveTab('catalog'); setCatalogQuery(p.name); setCatalogStatusFilter('all'); setPaletteOpen(false); setMenuOpen(false); },
  }));
  const paletteResults = [...palettePageResults, ...palettePerfumeResults];
  const handlePaletteKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setPaletteIndex(i => Math.min(i + 1, paletteResults.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setPaletteIndex(i => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); paletteResults[paletteIndex]?.run(); }
  };
  const paletteRow = (item: PaletteItem, index: number) => (
    <button
      key={item.key}
      type="button"
      onClick={() => item.run()}
      onMouseEnter={() => setPaletteIndex(index)}
      className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition ${index === paletteIndex ? 'bg-gray-100 font-bold text-ink' : 'font-medium text-secondary'}`}
    >
      {item.kind === 'page' ? <BarChart3 className="h-4 w-4 shrink-0" /> : <Package className="h-4 w-4 shrink-0" />}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.sub && <span className="shrink-0 rounded-full border border-gray-200 bg-white px-2 py-0.5 text-[11px] font-semibold uppercase text-ink">{item.sub}</span>}
    </button>
  );

  const renderSidebar = (narrow: boolean) => (
    <aside className={`flex h-full flex-col border-r border-gray-200 bg-white font-sans ${narrow ? 'w-[72px]' : 'w-[248px]'}`}>
      <div className="relative border-b border-gray-200 px-3 py-4">
        <button
          type="button"
          onClick={() => {
            if (narrow) { setSidebarCollapsed(false); return; }
            setStoreMenuOpen(open => !open);
          }}
          aria-expanded={storeMenuOpen}
          aria-label={admin.storeSwitcherCurrent}
          className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-2 text-left transition hover:bg-gray-100 ${narrow ? 'justify-center px-0' : ''}`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white" style={{ backgroundColor: '#7c3aed' }}>S</span>
          {!narrow && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-ink">Senstoria</span>
                <span className="block text-[11px] text-muted">{admin.storeSwitcherCurrent}</span>
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 text-secondary transition-transform ${storeMenuOpen ? 'rotate-180' : ''}`} />
            </>
          )}
        </button>
        {storeMenuOpen && !narrow && (
          <div className="absolute left-3 right-3 top-full z-40 mt-1 rounded-xl border border-gray-200 bg-white p-1 shadow-lg">
            <div className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: '#7c3aed' }} />
              <span className="flex-1 font-bold text-ink">Senstoria</span>
              <Check className="h-4 w-4 text-ink" />
            </div>
            <p className="px-3 pb-1 pt-2 text-[11px] text-muted">{admin.storeSwitcherCurrent}</p>
          </div>
        )}
      </div>
      {!narrow && (
        <div className="px-3 pt-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-secondary" />
            <input
              type="text"
              value={sidebarQuery}
              onChange={e => setSidebarQuery(e.target.value)}
              placeholder={admin.sidebarSearch}
              aria-label={admin.sidebarSearch}
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-8 pr-3 text-xs focus:border-ink focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus"
            />
          </div>
        </div>
      )}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {visibleNavItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const children = (navChildren[item.id] ?? []).filter(child => matchesSidebarQuery(child.label));
          const submenuOpen = sidebarQ !== '' || Boolean(openSubmenus[item.id]);
          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMenuOpen(false);
                  if (children.length > 0) setOpenSubmenus(prev => ({ ...prev, [item.id]: !prev[item.id] }));
                }}
                aria-current={isActive ? 'page' : undefined}
                aria-expanded={children.length > 0 ? submenuOpen : undefined}
                title={narrow ? item.label : undefined}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition ${
                  isActive ? 'bg-gray-100 font-bold text-ink' : 'font-medium text-secondary hover:bg-gray-100'
                } ${narrow ? 'justify-center px-0' : ''}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!narrow && (
                  <>
                    <span className="min-w-0 flex-1">{item.label}</span>
                    {item.count !== undefined && (
                      <span className="rounded-full border border-gray-200 bg-white px-2 py-0.5 text-xs font-semibold text-ink">
                        {item.count}
                      </span>
                    )}
                    {children.length > 0 && (
                      <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-secondary transition-transform ${submenuOpen ? 'rotate-180' : ''}`} />
                    )}
                  </>
                )}
              </button>
              {!narrow && submenuOpen && children.length > 0 && (
                <div className="ml-5 space-y-0.5 border-l border-gray-200 py-1 pl-3">
                  {children.map(child => (
                    <button
                      key={child.id}
                      type="button"
                      onClick={child.onSelect}
                      aria-current={child.active ? 'page' : undefined}
                      className={`flex min-h-[36px] w-full items-center rounded-lg px-3 text-left text-xs transition ${
                        child.active ? 'bg-gray-100 font-bold text-ink' : 'font-medium text-secondary hover:bg-gray-100'
                      }`}
                    >
                      {child.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {visibleNavItems.length === 0 && !showSystem && (
          <p className="px-3 py-4 text-center text-xs text-muted">{admin.sidebarSearchNoResult}</p>
        )}
        {settingsNavItem && showSystem && (
          <>
            <div className="flex items-center gap-3 px-3 pb-1 pt-4">
              {!narrow && <span className="text-[10px] font-bold uppercase tracking-wider text-muted">{admin.navSystem}</span>}
              <span className="h-px flex-1 bg-gray-200" />
            </div>
            {analyticsVisible && (
              <button
                type="button"
                onClick={() => { setActiveTab('analytics'); setMenuOpen(false); }}
                aria-current={activeTab === 'analytics' ? 'page' : undefined}
                title={narrow ? admin.navAnalytics : undefined}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition ${
                  activeTab === 'analytics' ? 'bg-gray-100 font-bold text-ink' : 'font-medium text-secondary hover:bg-gray-100'
                } ${narrow ? 'justify-center px-0' : ''}`}
              >
                <ChartLine className="h-4 w-4 shrink-0" />
                {!narrow && <span className="min-w-0 flex-1">{admin.navAnalytics}</span>}
              </button>
            )}
            {settingsVisible && (
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('settings');
                    setMenuOpen(false);
                    setOpenSubmenus(prev => ({ ...prev, settings: !prev.settings }));
                  }}
                  aria-current={activeTab === 'settings' ? 'page' : undefined}
                  aria-expanded={sidebarQ !== '' || Boolean(openSubmenus['settings'])}
                  title={narrow ? settingsNavItem.label : undefined}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition ${
                    activeTab === 'settings' ? 'bg-gray-100 font-bold text-ink' : 'font-medium text-secondary hover:bg-gray-100'
                  } ${narrow ? 'justify-center px-0' : ''}`}
                >
                  <Settings className="h-4 w-4 shrink-0" />
                  {!narrow && (
                    <>
                      <span className="min-w-0 flex-1">{settingsNavItem.label}</span>
                      <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-secondary transition-transform ${sidebarQ !== '' || openSubmenus['settings'] ? 'rotate-180' : ''}`} />
                    </>
                  )}
                </button>
                {!narrow && (sidebarQ !== '' || openSubmenus['settings']) && settingsChildrenFiltered.length > 0 && (
                  <div className="ml-5 space-y-0.5 border-l border-gray-200 py-1 pl-3">
                    {settingsChildrenFiltered.map(child => (
                      <button
                        key={child.id}
                        type="button"
                        onClick={child.onSelect}
                        aria-current={child.active ? 'page' : undefined}
                        className={`flex min-h-[36px] w-full items-center rounded-lg px-3 text-left text-xs transition ${
                          child.active ? 'bg-gray-100 font-bold text-ink' : 'font-medium text-secondary hover:bg-gray-100'
                        }`}
                      >
                        {child.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </nav>
      <div className="space-y-3 border-t border-gray-200 p-3">
        <div className={`flex min-w-0 items-center gap-3 ${narrow ? 'justify-center' : ''}`}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 font-bold text-ink">
            {(adminEmail?.charAt(0) || 'A').toUpperCase()}
          </span>
          {!narrow && (
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-ink">{adminEmail || 'Admin'}</div>
              <div className="text-xs text-muted">{admin.sidebarRole}</div>
            </div>
          )}
        </div>
        {!narrow && (
          <button
            type="button"
            onClick={onCloseAdmin}
            className="min-h-[44px] w-full rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-ink transition hover:bg-gray-100"
          >
            {admin.exitShop}
          </button>
        )}
        <button
          type="button"
          onClick={() => setSidebarCollapsed(collapsed => !collapsed)}
          aria-label={narrow ? admin.expandSidebar : admin.collapseSidebar}
          className={`hidden min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-secondary transition hover:bg-gray-100 lg:flex ${narrow ? 'justify-center px-0' : ''}`}
        >
          {narrow ? (
            <ChevronsRight className="h-4 w-4 shrink-0" />
          ) : (
            <>
              <ChevronsLeft className="h-4 w-4 shrink-0" />
              <span>{admin.collapseSidebar}</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );

  return (
    <div className={`min-h-screen bg-gray-100 font-sans text-ink ${sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[248px]'}`}>
      <div className="fixed inset-y-0 left-0 z-30 hidden lg:block">{renderSidebar(sidebarCollapsed)}</div>
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={admin.navMenuClose}
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-ink/60"
          />
          <div className="absolute inset-y-0 left-0">{renderSidebar(false)}</div>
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
            <div className="truncate text-xs text-muted">Senstoria / {currentSection}</div>
            <h1 className="truncate font-sans text-lg font-bold text-ink">{currentSection}</h1>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onCloseAdmin}
            className="hidden min-h-[44px] items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-ink transition hover:bg-gray-100 sm:flex"
          >
            <Store className="h-4 w-4" />
            <span>{admin.headerStore}</span>
          </button>
          {attentionCount > 0 ? (
            <span className="rounded-full px-3 py-1.5 text-xs font-bold text-paper" style={{ backgroundColor: '#d97706' }}>
              {admin.headerAttention} · {attentionCount}
            </span>
          ) : (
            <span className="rounded-full bg-success px-3 py-1.5 text-xs font-bold text-paper">{admin.headerAllGood}</span>
          )}
          <button
            type="button"
            onClick={() => { setPaletteOpen(true); setPaletteQuery(''); setPaletteIndex(0); }}
            className="flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-secondary transition hover:bg-gray-100"
            aria-label={admin.headerSearchButton}
          >
            <Search className="h-4 w-4" />
            <span className="hidden md:inline">{admin.headerSearchButton}</span>
            <kbd className="hidden rounded border border-gray-200 bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-secondary md:inline">⌘K</kbd>
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen(open => !open)}
              aria-label={admin.headerNotifications}
              aria-expanded={notifOpen}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-gray-200 bg-white text-ink transition hover:bg-gray-100"
            >
              <Bell className="h-4 w-4" />
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-full z-40 mt-2 w-72 rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
                <p className="text-sm font-bold text-ink">{admin.headerNotifications}</p>
                <p className="pt-2 text-xs text-muted">{admin.notificationsEmpty}</p>
              </div>
            )}
          </div>
        </div>
      </header>

      {paletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/60 p-4 pt-[12vh] backdrop-blur-xs" onClick={() => setPaletteOpen(false)}>
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg" role="dialog" aria-modal="true" aria-label={admin.paletteTitle} onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 border-b border-gray-200 px-4">
              <Search className="h-4 w-4 shrink-0 text-secondary" />
              <input
                autoFocus
                type="text"
                value={paletteQuery}
                onChange={e => { setPaletteQuery(e.target.value); setPaletteIndex(0); }}
                onKeyDown={handlePaletteKeyDown}
                placeholder={admin.palettePlaceholder}
                aria-label={admin.palettePlaceholder}
                autoComplete="off"
                spellCheck={false}
                className="min-h-[48px] w-full bg-white text-sm text-ink focus:outline-hidden"
              />
              <button type="button" onClick={() => setPaletteOpen(false)} aria-label={admin.navMenuClose} className="rounded-lg p-1 text-secondary transition hover:bg-gray-100 hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[50vh] overflow-y-auto p-2">
              {paletteResults.length === 0 ? (
                <p className="p-4 text-center text-xs text-muted">{fmt(admin.paletteEmpty, paletteQuery)}</p>
              ) : (
                <>
                  {palettePageResults.length > 0 && (
                    <div>
                      <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-muted">{admin.palettePages}</p>
                      {palettePageResults.map((item, i) => paletteRow(item, i))}
                    </div>
                  )}
                  {palettePerfumeResults.length > 0 && (
                    <div>
                      <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-muted">{admin.palettePerfumes}</p>
                      {palettePerfumeResults.map((item, i) => paletteRow(item, palettePageResults.length + i))}
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="border-t border-gray-200 bg-gray-100 px-4 py-2 text-[11px] text-muted">{admin.paletteHint}</div>
          </div>
        </div>
      )}

      <div className="p-4 sm:p-6 lg:p-8">
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-sans text-2xl font-bold text-ink sm:text-3xl">{admin.dashWelcome}</h2>
                <p className="pt-1 text-sm text-muted">{admin.dashWelcomeSub}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setRangeMenuOpen(open => !open)}
                    aria-expanded={rangeMenuOpen}
                    aria-label={admin.dashRangeLabel}
                    className="flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-ink transition hover:bg-gray-100"
                  >
                    <CalendarDays className="h-4 w-4 text-secondary" />
                    <span>{dateRangeLabel()}</span>
                    <ChevronDown className={`h-3.5 w-3.5 text-secondary transition-transform ${rangeMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {rangeMenuOpen && (
                    <div className="absolute right-0 top-full z-40 mt-1 w-48 rounded-xl border border-gray-200 bg-white p-1 shadow-lg">
                      {([
                        { id: '7', label: admin.dashRange7 },
                        { id: '30', label: admin.dashRange30 },
                        { id: '90', label: admin.dashRange90 },
                        { id: 'all', label: admin.dashRangeAll },
                      ] as const).map(option => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => { setDateRange(option.id); setRangeMenuOpen(false); }}
                          className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 text-left text-xs transition ${dateRange === option.id ? 'bg-gray-100 font-bold text-ink' : 'font-medium text-secondary hover:bg-gray-100'}`}
                        >
                          <span>{option.label}</span>
                          {dateRange === option.id && <Check className="h-4 w-4 text-ink" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleExportDashboardCsv}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-ink transition hover:bg-gray-100"
                >
                  <Download className="h-4 w-4" />
                  <span>{admin.dashExport}</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenAdd}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-bar px-4 text-xs font-semibold text-paper transition hover:bg-ink"
                >
                  <Plus className="h-4 w-4" />
                  <span>{admin.dashNewProduct}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {renderKpiCard(admin.statClicks, clicksCurrent, clicksPrevious, adminClicksError ? translations[locale].app.gagalMenyimpanPerubahanCobaLagi : adminClicksLoaded ? admin.clicksFromServer : translations[locale].common.loading)}
              {renderKpiCard(admin.statWaitlistDemand, waitlistCurrent, waitlistPrevious, fmt(admin.waitlistConfirmed, confirmedWaitlistCount))}
              {renderKpiCard(admin.statReviews, reviewsCurrent, reviewsPrevious, fmt(admin.statPendingReviews, attentionCount))}
              {renderKpiCard(admin.statOrders, ordersCurrent, ordersPrevious, fmt(admin.statOrdersSub, ordersCompleted))}
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 lg:col-span-2">
                <div className="flex items-baseline justify-between gap-3 border-b border-gray-200 pb-3">
                  <div>
                    <h2 className="font-display text-xl font-bold">{admin.chartVelocityTitle}</h2>
                    <p className="text-xs text-muted">{admin.chartVelocitySubtitle}</p>
                  </div>
                </div>
                {topFamilies.length === 0 ? (
                  <p className="text-xs text-muted">{admin.dataBelumCukup}</p>
                ) : (
                  <div className="flex items-end gap-2 pt-2" role="img" aria-label={`${admin.chartVelocityTitle}: ${topFamilies.map(f => `${f.family} ${f.count}`).join(', ')}`}>
                    {topFamilies.map((f, i) => (
                      <div key={f.family} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                        <span className="text-xs font-bold text-ink">{f.count}</span>
                        <div
                          className="w-full max-w-[48px] rounded-t-lg"
                          style={{ height: `${Math.max(8, Math.round((f.count / maxFamilyCount) * 140))}px`, backgroundColor: FAMILY_COLORS[i % FAMILY_COLORS.length] }}
                        />
                        <span className="w-full truncate text-center text-[11px] text-secondary" title={f.family}>{f.family}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
                <div className="flex items-baseline justify-between gap-3 border-b border-gray-200 pb-3">
                  <div>
                    <h2 className="font-display text-xl font-bold">{admin.chartTopCategories}</h2>
                    <p className="text-xs text-muted">{admin.chartTopCategoriesSub}</p>
                  </div>
                  <button type="button" onClick={() => setActiveTab('catalog')} className="shrink-0 text-xs font-semibold text-ink underline">{admin.chartViewAll}</button>
                </div>
                {topFamilies.length === 0 ? (
                  <p className="text-xs text-muted">{admin.dataBelumCukup}</p>
                ) : (
                  <ul className="space-y-3">
                    {topFamilies.map((f, i) => (
                      <li key={f.family} className="flex items-center gap-3 text-xs">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: FAMILY_COLORS[i % FAMILY_COLORS.length] }} />
                        <span className="min-w-0 flex-1 truncate font-semibold text-ink">{f.family}</span>
                        <span className="text-secondary">{f.count}</span>
                        <span className="w-12 text-right font-bold text-ink">{familyTotal > 0 ? `${Math.round((f.count / familyTotal) * 100)}%` : '—'}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
                <div>
                  <h2 className="font-display text-xl font-bold">{admin.stocksTitle}</h2>
                  <p className="text-xs text-muted">{admin.stocksSubtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportCatalogCsv(stocksFiltered)}
                  disabled={stocksFiltered.length === 0}
                  className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium transition hover:bg-gray-100 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{admin.exportCsv}</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {([
                  { id: 'all', label: fmt(admin.stocksAll, perfumes.length) },
                  { id: 'published', label: fmt(admin.stocksPublished, perfumes.filter(p => p.data_status === 'published').length) },
                  { id: 'draft', label: fmt(admin.stocksDraft, perfumes.filter(p => p.data_status === 'draft').length) },
                  { id: 'review', label: fmt(admin.stocksReview, perfumes.filter(p => p.data_status === 'review').length) },
                ] as const).map(f => (
                  <button
                    key={f.id}
                    onClick={() => setStocksFilter(f.id)}
                    className={`rounded-full border px-3 py-1.5 transition ${stocksFilter === f.id ? 'border-bar bg-bar font-bold text-paper' : 'border-gray-200 bg-white hover:bg-gray-100'}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-secondary">
                    <tr>
                      <th className="p-3">{admin.thPerfumeBrand}</th>
                      <th className="p-3">{translations[locale].catalogView.familyHeading}</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {stocksRows.length === 0 && (
                      <tr><td colSpan={3} className="p-8 text-center text-xs text-secondary">{admin.filterEmpty}</td></tr>
                    )}
                    {stocksRows.map(p => (
                      <tr key={p.id} className="transition hover:bg-gray-100">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            {(p.photo_url || p.image_url) ? (
                              <img src={p.photo_url || p.image_url} alt="" className="h-9 w-9 shrink-0 rounded-lg border border-gray-200 bg-white object-cover" />
                            ) : (
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-100 text-secondary"><Package className="h-4 w-4" /></span>
                            )}
                            <span className="min-w-0">
                              <span className="block text-xs font-bold uppercase text-secondary">{p.brand}</span>
                              <strong className="font-sans text-sm">{p.name}</strong>
                            </span>
                          </div>
                        </td>
                        <td className="p-3 text-secondary">{p.primary_family || '–'}</td>
                        <td className="p-3">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-bold uppercase ${p.data_status === 'published' ? 'bg-success text-paper' : p.data_status === 'review' ? 'bg-warning text-paper' : 'border border-gray-200 bg-gray-100 text-ink'}`}>
                            {p.data_status === 'published' ? 'Published' : p.data_status === 'review' ? 'Review' : 'Draft'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {renderPagination(stocksPageSafe, stocksTotalPages, stocksFiltered.length, 5, setStocksPage)}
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
                  onClick={() => handleExportCatalogCsv()}
                  disabled={filteredPerfumes.length === 0}
                  className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-medium transition hover:bg-gray-100 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{translations[locale].admin.exportCsv}</span>
                </button>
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
                    <th className="p-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredPerfumes.length === 0 && (
                    <tr><td colSpan={8} className="p-8 text-center text-xs text-secondary">Tidak ada parfum dengan filter ini.</td></tr>
                  )}
                  {catalogRows.map(p => (
                    <tr key={p.id} className="transition hover:bg-gray-100">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          {(p.photo_url || p.image_url) ? (
                            <img src={p.photo_url || p.image_url} alt="" className="h-9 w-9 shrink-0 rounded-lg border border-gray-200 bg-white object-cover" />
                          ) : (
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-100 text-secondary" aria-hidden="true">
                              <Package className="h-4 w-4" />
                            </span>
                          )}
                          <span className="min-w-0">
                            <span className="block text-xs font-bold uppercase text-secondary">{p.brand}</span>
                            <strong className="font-sans text-sm">{p.name}</strong>
                            <span className="block text-[11px] text-secondary">
                              {(p.photo_url || p.image_url) ? (p.photo_verified ? admin.catalogPhotoVerified : '') : admin.catalogPhotoMissing}
                            </span>
                          </span>
                        </div>
                      </td>
                      <td className="p-3 text-secondary">{p.primary_family || '–'}</td>
                      <td className="p-3">{p.concentration}</td>
                      <td className="p-3">
                        <span className="rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs font-semibold uppercase text-ink">
                          {p.origin === 'ID' ? 'Lokal ID' : 'Global INT'}
                        </span>
                      </td>
                      <td className="p-3 font-medium">{formatPriceOrNoData(p.reference_price_idr, translations[locale].productDetail.hargaBelumTersedia, locale)}</td>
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
            {renderPagination(catalogPageSafe, catalogTotalPages, filteredPerfumes.length, catalogRowsPerPage, setCatalogPage, setCatalogRowsPerPage)}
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
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {([
                { id: 'all', label: fmt(admin.productsTabAll, resolvedDecants.length) },
                { id: 5, label: fmt(admin.productsTab5, resolvedDecants.filter(d => d.decant.sizeMl === 5).length) },
                { id: 10, label: fmt(admin.productsTab10, resolvedDecants.filter(d => d.decant.sizeMl === 10).length) },
              ] as const).map(f => (
                <button
                  key={String(f.id)}
                  onClick={() => setProductsSizeFilter(f.id as 'all' | 5 | 10)}
                  className={`rounded-full border px-3 py-1.5 transition ${productsSizeFilter === f.id ? 'border-bar bg-bar font-bold text-paper' : 'border-gray-200 bg-white hover:bg-gray-100'}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            {productsFiltered.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-sm text-muted">{resolvedDecants.length === 0 ? admin.productsEmpty : admin.filterEmpty}</div>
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
                    {productsRows.map(({ decant, perfume }) => {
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
            {renderPagination(productsPageSafe, productsTotalPages, productsFiltered.length, 5, setProductsPage)}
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
                            {translations[locale].admin.reviewBy} <strong>{r.user_name}</strong>, Rating: <strong>{r.rating}/5</strong>, {translations[locale].admin.reviewLongevity} <strong>{r.longevity_band || '–'}</strong>, Sillage: <strong>{r.sillage || '–'}</strong>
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
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {([
                      { id: 'all', label: fmt(admin.ordersTabAll, salesOrders.length) },
                      { id: 'baru', label: fmt(admin.ordersTabBaru, salesOrders.filter(o => o.status === 'baru').length) },
                      { id: 'dibayar', label: fmt(admin.ordersTabDibayar, salesOrders.filter(o => o.status === 'dibayar').length) },
                      { id: 'dikirim', label: fmt(admin.ordersTabDikirim, salesOrders.filter(o => o.status === 'dikirim').length) },
                      { id: 'selesai', label: fmt(admin.ordersTabSelesai, salesOrders.filter(o => o.status === 'selesai').length) },
                      { id: 'batal', label: fmt(admin.ordersTabBatal, salesOrders.filter(o => o.status === 'batal').length) },
                    ] as const).map(f => (
                      <button
                        key={f.id}
                        onClick={() => setOrdersStatusFilter(f.id as 'all' | SalesOrderStatus)}
                        className={`rounded-full border px-3 py-1.5 transition ${ordersStatusFilter === f.id ? 'border-bar bg-bar font-bold text-paper' : 'border-gray-200 bg-white hover:bg-gray-100'}`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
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
                      {ordersRows.length === 0 && (
                        <tr><td colSpan={8} className="p-8 text-center text-xs text-secondary">{admin.filterEmpty}</td></tr>
                      )}
                      {ordersRows.map(order => {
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
                  {renderPagination(ordersPageSafe, ordersTotalPages, ordersFiltered.length, ordersRowsPerPage, setOrdersPage, setOrdersRowsPerPage)}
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

        {activeTab === 'settings' && (
          <div className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="font-display text-2xl font-bold">{admin.settingsTitle}</h2>
              <p className="text-xs text-muted">{admin.settingsSubtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {([
                { id: 'general', label: admin.settingsGeneralTab },
                { id: 'team', label: admin.settingsTeamTab },
                { id: 'payments', label: admin.settingsPaymentsTab },
                { id: 'notifications', label: admin.settingsNotificationsTab },
                { id: 'billing', label: admin.settingsBillingTab },
                { id: 'locations', label: admin.settingsLocationsTab },
                { id: 'suppliers', label: admin.settingsSuppliersTab },
              ] as const).map(tab => (
                <button key={tab.id} type="button" onClick={() => setSettingsSection(tab.id)} className={`rounded-full border px-3 py-1.5 transition ${settingsSection === tab.id ? 'border-bar bg-bar font-bold text-paper' : 'border-gray-200 bg-white hover:bg-gray-100'}`}>
                  {tab.label}
                </button>
              ))}
            </div>
            {settingsSection === 'general' && (
              <>
                <p className="rounded-xl border border-gray-200 bg-gray-100 p-3 text-xs leading-relaxed text-secondary">{admin.settingsReadOnlyNote}</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    { label: admin.settingsStoreName, value: 'Senstoria' },
                    { label: admin.settingsContactEmail, value: adminEmail || '—' },
                    { label: admin.settingsTimezone, value: 'Asia/Jakarta (WIB)' },
                    { label: admin.settingsCurrency, value: 'IDR — Indonesian Rupiah' },
                    { label: admin.settingsLanguage, value: locale === 'id' ? 'Bahasa Indonesia' : 'English' },
                  ].map(field => (
                    <div key={field.label} className="space-y-1">
                      <label className="block text-xs font-semibold text-ink">{field.label}</label>
                      <p className="rounded-lg border border-gray-200 bg-gray-100 p-2 text-sm text-secondary">{field.value}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
            {settingsSection === 'team' && (
              <div className="space-y-3">
                <h3 className="font-bold">{admin.settingsTeamTitle}</h3>
                <p className="text-xs text-secondary">{admin.settingsTeamBody}</p>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 font-bold text-ink">{adminEmail?.charAt(0).toUpperCase()}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-muted">{admin.settingsTeamAdmin}</div>
                    <div className="truncate text-sm font-bold">{adminEmail || '—'}</div>
                  </div>
                  <span className="rounded-full border border-gray-200 bg-gray-100 px-3 py-1 text-xs font-semibold">{admin.settingsTeamRole}</span>
                </div>
                <p className="rounded-xl border border-gray-200 bg-gray-100 p-3 text-xs leading-relaxed text-secondary">{admin.settingsTeamNote}</p>
              </div>
            )}
            {settingsSection === 'payments' && (
              <div className="space-y-3">
                <h3 className="font-bold">{admin.settingsPaymentsTitle}</h3>
                <p className="text-xs text-secondary">{admin.settingsPaymentsBody}</p>
                <p className="rounded-xl border border-gray-200 bg-gray-100 p-3 text-xs leading-relaxed text-secondary">{admin.settingsPaymentsNote}</p>
              </div>
            )}
            {settingsSection === 'notifications' && (
              <div className="space-y-3">
                <h3 className="font-bold">{admin.settingsNotificationsTitle}</h3>
                <p className="text-xs text-secondary">{admin.settingsNotificationsBody}</p>
              </div>
            )}
            {settingsSection === 'billing' && (
              <div className="space-y-3">
                <h3 className="font-bold">{admin.settingsBillingTitle}</h3>
                <p className="text-xs text-secondary">{admin.settingsBillingBody}</p>
              </div>
            )}
            {settingsSection === 'locations' && (
              <div className="space-y-3">
                <h3 className="font-bold">{admin.settingsLocationsTitle}</h3>
                <p className="text-xs text-secondary">{admin.settingsLocationsBody}</p>
              </div>
            )}
            {settingsSection === 'suppliers' && (
              <div className="space-y-3">
                <h3 className="font-bold">{admin.settingsSuppliersTitle}</h3>
                <p className="text-xs text-secondary">{admin.settingsSuppliersBody}</p>
              </div>
            )}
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

        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
              <div className="border-b border-gray-200 pb-3">
                <h2 className="font-sans text-xl font-bold">{admin.inventoryTitle}</h2>
                <p className="text-xs text-muted">{admin.inventorySubtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {([
                  { id: 'ledger', label: admin.navInventoryLedger },
                  { id: 'reorder', label: admin.navInventoryReorder },
                  { id: 'purchase', label: admin.navInventoryPurchase },
                ] as const).map(tab => (
                  <button key={tab.id} type="button" onClick={() => setInventorySection(tab.id)} className={`rounded-full border px-3 py-1.5 transition ${inventorySection === tab.id ? 'border-bar bg-bar font-bold text-paper' : 'border-gray-200 bg-white hover:bg-gray-100'}`}>
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="rounded-xl border border-gray-200 bg-gray-100 p-4 text-xs leading-relaxed text-secondary">
                {inventorySection === 'ledger' ? admin.inventoryLedgerBody : inventorySection === 'reorder' ? admin.inventoryReorderBody : admin.inventoryPurchaseBody}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
              <div className="border-b border-gray-200 pb-3">
                <h2 className="font-sans text-xl font-bold">{admin.customersTitle}</h2>
                <p className="text-xs text-muted">{admin.customersSubtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {([
                  { id: 'all', label: fmt(admin.customersTabAll, users.length) },
                  { id: 'groups', label: fmt(admin.customersTabGroups, 0) },
                ] as const).map(tab => (
                  <button key={tab.id} type="button" onClick={() => setCustomersSection(tab.id)} className={`rounded-full border px-3 py-1.5 transition ${customersSection === tab.id ? 'border-bar bg-bar font-bold text-paper' : 'border-gray-200 bg-white hover:bg-gray-100'}`}>
                    {tab.label}
                  </button>
                ))}
              </div>
              {customersSection === 'groups' ? (
                <div className="space-y-3">
                  <h3 className="font-bold">{admin.customersGroupsTitle}</h3>
                  <div className="rounded-xl border border-gray-200 bg-gray-100 p-4 text-xs leading-relaxed text-secondary">{admin.customersGroupsBody}</div>
                </div>
              ) : !usersLoaded ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{admin.customersLoading}</div>
              ) : usersError ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-error">{admin.customersLoadError}</div>
              ) : users.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{admin.customersEmpty}</div>
              ) : (
                <div className="space-y-4">
                  <div className="overflow-x-auto rounded-xl border border-gray-200">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-secondary">
                        <tr>
                          <th className="p-3">{admin.customersThEmail}</th>
                          <th className="p-3">{admin.customersThName}</th>
                          <th className="p-3">{admin.customersThJoined}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customersRows.map(user => (
                          <tr key={user.id} className="border-b border-gray-200">
                            <td className="p-3 font-bold">{user.email}</td>
                            <td className="p-3">{user.displayName || '—'}</td>
                            <td className="p-3">{user.joinedAt ? user.joinedAt.slice(0, 10) : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {renderPagination(customersPageSafe, customersTotalPages, users.length, 10, setCustomersPage)}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
              <div className="border-b border-gray-200 pb-3">
                <h2 className="font-sans text-xl font-bold">{admin.categoriesTitle}</h2>
                <p className="text-xs text-muted">{admin.categoriesSubtitle}</p>
              </div>
              {topFamilies.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{admin.categoriesEmpty}</div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-secondary">
                      <tr>
                        <th className="p-3">{admin.categoriesThCategory}</th>
                        <th className="p-3">{admin.categoriesThCount}</th>
                        <th className="p-3">{admin.categoriesThShare}</th>
                        <th className="p-3"><span className="sr-only">{admin.categoriesViewCatalog}</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {topFamilies.map((f, index) => (
                        <tr key={f.family} className="border-b border-gray-200">
                          <td className="p-3">
                            <span className="flex items-center gap-2">
                              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: FAMILY_COLORS[index % FAMILY_COLORS.length] }} />
                              {f.family}
                            </span>
                          </td>
                          <td className="p-3">{f.count}</td>
                          <td className="p-3">{`${((f.count / familyTotal) * 100).toFixed(1)}%`}</td>
                          <td className="p-3">
                            <button type="button" onClick={() => { setCatalogQuery(f.family); setCatalogStatusFilter('all'); setActiveTab('catalog'); setMenuOpen(false); }} className="rounded-lg border border-gray-200 px-3 py-1.5 font-semibold hover:bg-gray-100">
                              {admin.categoriesViewCatalog}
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

        {activeTab === 'brands' && (
          <div className="space-y-6">
            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
                <div>
                  <h2 className="font-sans text-xl font-bold">{admin.brandsTitle}</h2>
                  <p className="text-xs text-muted">{admin.brandsSubtitle}</p>
                </div>
                <button type="button" onClick={handleOpenAddBrand} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-bar px-4 py-2 text-xs font-semibold text-paper transition hover:bg-ink">
                  <Plus className="h-4 w-4" />
                  {admin.brandsAdd}
                </button>
              </div>
              {isAddBrandOpen && (
                <form noValidate onSubmit={handleSaveBrand} className="space-y-3 rounded-xl border border-gray-200 p-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label htmlFor="admin-brand-name" className="block font-semibold">{admin.brandsFormName} *</label>
                      <input type="text" required value={brandFormName} id="admin-brand-name" name="brand-name" autoComplete="off" spellCheck={false} onChange={e => setBrandFormName(e.target.value)} placeholder="Contoh: HMNS" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="admin-brand-origin" className="block font-semibold">{admin.formOrigin} *</label>
                      <select value={brandFormOrigin} id="admin-brand-origin" name="brand-origin" onChange={e => setBrandFormOrigin(e.target.value as 'ID' | 'INT')} className="w-full rounded-lg border border-gray-200 bg-white p-2">
                        <option value="ID">{admin.formOriginLocal}</option>
                        <option value="INT">{admin.formOriginIntl}</option>
                      </select>
                    </div>
                  </div>
                  {brandFormError && <p role="alert" className="text-[11px] text-error">{brandFormError}</p>}
                  <div className="flex gap-2">
                    <button type="submit" disabled={savingBrand} className="min-h-[44px] rounded-lg bg-bar px-4 py-2 text-xs font-semibold text-paper transition hover:bg-ink disabled:opacity-50">
                      {savingBrand ? 'Menyimpan…' : admin.brandsFormSave}
                    </button>
                    <button type="button" onClick={() => { setIsAddBrandOpen(false); setEditingBrand(null); }} className="min-h-[44px] rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs transition hover:bg-gray-100">
                      {admin.brandsFormCancel}
                    </button>
                  </div>
                </form>
              )}
              {!brandsLoaded ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{admin.brandsLoading}</div>
              ) : brandsError ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-error">{admin.brandsLoadError}</div>
              ) : brands.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{admin.brandsEmpty}</div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-secondary">
                      <tr>
                        <th className="p-3">{admin.brandsThName}</th>
                        <th className="p-3">{admin.brandsThOrigin}</th>
                        <th className="p-3"><span className="sr-only">{admin.brandsThActions}</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {brands.map(b => (
                        <tr key={b.id} className="border-b border-gray-200">
                          <td className="p-3 font-bold">{b.name}</td>
                          <td className="p-3">{b.origin === 'ID' ? admin.formOriginLocal : admin.formOriginIntl}</td>
                          <td className="p-3">
                            <button type="button" onClick={() => handleOpenEditBrand(b)} className="rounded-lg border border-gray-200 px-3 py-1.5 font-semibold hover:bg-gray-100">
                              {admin.brandsFormEdit}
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

        {activeTab === 'promotions' && (
          <div className="space-y-6">
            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
              <div className="border-b border-gray-200 pb-3">
                <h2 className="font-sans text-xl font-bold">{admin.promotionsTitle}</h2>
                <p className="text-xs text-muted">{admin.promotionsSubtitle}</p>
              </div>
              {!promosLoaded ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{admin.promotionsLoading}</div>
              ) : promosError ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-error">{admin.promotionsLoadError}</div>
              ) : promoCodes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-xs text-muted">{admin.promotionsEmpty}</div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-secondary">
                      <tr>
                        <th className="p-3">{admin.promotionsThCode}</th>
                        <th className="p-3">{admin.promotionsThDiscount}</th>
                        <th className="p-3">{admin.promotionsThMin}</th>
                        <th className="p-3">{admin.promotionsThStatus}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {promoCodes.map(p => (
                        <tr key={p.code} className="border-b border-gray-200">
                          <td className="p-3 font-bold">{p.code}</td>
                          <td className="p-3">{p.discountType === 'percent' ? `${p.discountValue}%` : formatCurrency(p.discountValue, locale)}</td>
                          <td className="p-3">{p.minSubtotalIdr ? formatCurrency(p.minSubtotalIdr, locale) : admin.promotionsNoMin}</td>
                          <td className="p-3">
                            <span className={`inline-flex rounded-full px-4 py-2 text-xs font-semibold ${p.active ? 'bg-success text-paper' : 'border border-gray-200 bg-gray-100 text-ink'}`}>
                              {p.active ? admin.promotionsActive : admin.promotionsInactive}
                            </span>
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
      </div>

      {isAddPerfumeOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/60 backdrop-blur-xs">
          {/* Dialog full-screen (rombak form, perintah founder 29 Nov 2026):
              kartu modal lama (max-w-4xl, flex-center) terpotong di kanan pada
              lebar desktop. Dialog kini selebar + setinggi viewport dengan
              scroll internal, jadi tidak ada field yang terpotong di 390px
              maupun 1280px. */}
          <div className="relative min-h-full w-full space-y-4 bg-white p-4 text-xs sm:p-6">
            <button
              onClick={() => setIsAddPerfumeOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-secondary transition hover:bg-gray-100 hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
              <div>
                <span className="text-xs font-bold uppercase text-secondary">{translations[locale].admin.crudKicker}</span>
                <h4 className="font-sans text-2xl font-bold">
                  {editingPerfume ? fmt(translations[locale].admin.formEditTitle, editingPerfume.name) : translations[locale].admin.formAddTitle}
                </h4>
              </div>
              <button type="button" onClick={() => setIsAddPerfumeOpen(false)} className="text-xs font-semibold text-ink underline">
                {admin.formBackToCatalog}
              </button>
            </div>
            {/* noValidate: validasi kustom (validatePerfumeForSave) yang
                menampilkan pesan inline — tanpa ini, validasi native
                browser memblokir submit sebelum handler jalan sehingga
                pesan inline tidak pernah tampil. */}
            <form onSubmit={handleSavePerfumeSubmit} noValidate className="grid gap-4 lg:grid-cols-[1fr_300px]">
              {Object.keys(formErrors).length > 0 && (
                <div className="rounded-xl border border-error bg-white p-3 text-xs leading-relaxed text-error lg:col-span-2" role="alert">
                  <p className="font-semibold">{admin.formErrorSummary}</p>
                  <ul className="mt-1 list-disc pl-5">
                    {(['name', 'brand', 'source_official_url'] as const)
                      .filter((f) => formErrors[f])
                      .map((f) => (
                        <li key={f}>{FORM_ERROR_FIELD_LABELS[f]}</li>
                      ))}
                  </ul>
                </div>
              )}
              <div className="space-y-4">
                <section className="space-y-3 rounded-xl border border-gray-200 p-4">
                  <h5 className="font-sans text-sm font-bold text-ink">{admin.formSectionGeneral}</h5>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label htmlFor="admin-perfume-name" className="block font-semibold">{translations[locale].admin.formName} *</label>
                      <input type="text" required value={formName} id="admin-perfume-name" name="perfume-name" autoComplete="off" spellCheck={false} onChange={e => { setFormName(e.target.value); if (formErrors.name) setFormErrors(prev => { const next = { ...prev }; delete next.name; return next; }); }} placeholder={translations[locale].admin.formNameExample} className="w-full rounded-lg border border-gray-200 bg-white p-2 focus:border-ink focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus" />
                      {formErrors.name && <p className="text-[11px] text-error">{formErrors.name}</p>}
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="admin-perfume-brand" className="block font-semibold">{translations[locale].admin.formBrand} *</label>
                      <select
                        required
                        value={formBrand}
                        id="admin-perfume-brand"
                        name="perfume-brand"
                        disabled={brands.length === 0 && !(editingPerfume && formBrand)}
                        onChange={e => { setFormBrand(e.target.value); if (formErrors.brand) setFormErrors(prev => { const next = { ...prev }; delete next.brand; return next; }); }}
                        className="w-full rounded-lg border border-gray-200 bg-white p-2 focus:border-ink focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <option value="">— pilih —</option>
                        {brands.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
                        {editingPerfume && formBrand && !brands.some(b => b.name === formBrand) && (
                          <option value={formBrand}>{formBrand}</option>
                        )}
                      </select>
                      {brands.length === 0 && !(editingPerfume && formBrand) && (
                        <p className="text-[11px] text-muted">{admin.formBrandEmptyNote}</p>
                      )}
                      {editingPerfume && formBrand && !brands.some(b => b.name === formBrand) && (
                        <p className="text-[11px] text-muted">{admin.formBrandLegacyNote}</p>
                      )}
                      {formErrors.brand && <p className="text-[11px] text-error">{formErrors.brand}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label htmlFor="admin-perfume-family" className="block font-semibold">{translations[locale].admin.formFamily}</label>
                      <select value={formFamily} id="admin-perfume-family" name="perfume-family" onChange={e => { setFormFamily(e.target.value); setFormSecondaryFamily(''); }} className="w-full rounded-lg border border-gray-200 bg-white p-2">
                        <option value="">— pilih —</option>
                        {SFP_MAIN_FAMILIES.map(f => <option key={f.id} value={f.label}>{f.label}</option>)}
                        {formFamily && !SFP_MAIN_FAMILIES.some(f => f.label.toLowerCase() === formFamily.toLowerCase()) && (
                          <option value={formFamily}>{formFamily}</option>
                        )}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="admin-perfume-family-secondary" className="block font-semibold">Family sekunder</label>
                      <select value={formSecondaryFamily} id="admin-perfume-family-secondary" name="perfume-family-secondary" disabled={formFamily === ''} onChange={e => setFormSecondaryFamily(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white p-2 disabled:cursor-not-allowed disabled:opacity-40">
                        <option value="">— pilih —</option>
                        {getSubfamilies(formFamily).map(s => <option key={s} value={s}>{s}</option>)}
                        {formSecondaryFamily && !getSubfamilies(formFamily).some(s => s.toLowerCase() === formSecondaryFamily.toLowerCase()) && (
                          <option value={formSecondaryFamily}>{formSecondaryFamily}</option>
                        )}
                      </select>
                      {formFamily === '' && <p className="text-[11px] text-muted">{admin.formFamilySecondaryHint}</p>}
                    </div>
                  </div>
                  <div className="space-y-2 border-t border-gray-200 pt-1">
                    <label className="block font-semibold">{translations[locale].admin.formNotes}</label>
                    <input type="text" value={formTopNotes} aria-label={translations[locale].admin.formNotesTopExample} name="notes-top" autoComplete="off" spellCheck={false} onChange={e => setFormTopNotes(e.target.value)} placeholder={translations[locale].admin.formNotesTopExample} className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                    <input type="text" value={formHeartNotes} aria-label={translations[locale].admin.formNotesHeartExample} name="notes-heart" autoComplete="off" spellCheck={false} onChange={e => setFormHeartNotes(e.target.value)} placeholder={translations[locale].admin.formNotesHeartExample} className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                    <input type="text" value={formBaseNotes} aria-label={translations[locale].admin.formNotesBaseExample} name="notes-base" autoComplete="off" spellCheck={false} onChange={e => setFormBaseNotes(e.target.value)} placeholder={translations[locale].admin.formNotesBaseExample} className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                    <p className="text-[11px] text-muted">Notes + family + sumber resmi wajib terisi sebelum Publish.</p>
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
                      <label htmlFor="admin-perfume-desc-id" className="block font-semibold">Deskripsi (ID)</label>
                      <textarea value={formDescriptionId} id="admin-perfume-desc-id" name="perfume-desc-id" rows={2} onChange={e => setFormDescriptionId(e.target.value)} placeholder="Tulis deskripsi sendiri, atau kosongkan bila belum ada." className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="admin-perfume-desc-en" className="block font-semibold">Deskripsi (EN)</label>
                      <textarea value={formDescriptionEn} id="admin-perfume-desc-en" name="perfume-desc-en" rows={2} onChange={e => setFormDescriptionEn(e.target.value)} placeholder="Write the description yourself, or leave empty." className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                    </div>
                  </div>
                </section>
                <section className="space-y-3 rounded-xl border border-gray-200 p-4">
                  <h5 className="font-sans text-sm font-bold text-ink">{admin.formSectionMedia}</h5>
                  <div className="space-y-2">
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
                      <label htmlFor="admin-perfume-photo-url" className="block font-semibold">URL foto</label>
                      <input type="url" value={formPhotoUrl} id="admin-perfume-photo-url" name="perfume-photo-url" autoComplete="off" spellCheck={false} onChange={e => setFormPhotoUrl(e.target.value)} placeholder="https://situs-resmi-brand.com/foto-produk.jpg" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                      <p className="text-[11px] text-muted">{admin.photoUploadDriveNote}</p>
                    </div>
                    {/* Upload via Drive (perintah founder 29 Nov 2026): file
                        dipilih → token GIS (scope gabungan) → upload
                        multipart → dibagikan publik → URL terisi. Tanpa
                        Client ID, tombol nonaktif dan form tetap jalan via URL.
                        Pilih dari Drive (perintah founder 29 Nov 2026):
                        buka Google Picker → pilih foto yang sudah ada di
                        Drive → dibagikan publik → URL terisi. Tanpa Client ID
                        atau API key, tombol nonaktif. */}
                    <div className="space-y-1">
                      <input ref={driveFileInputRef} type="file" accept="image/*" className="hidden" tabIndex={-1} aria-hidden="true" onChange={handleDriveFileChange} />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={!driveClientId || driveUploadStatus === 'uploading'}
                          onClick={handleDriveUploadClick}
                          className="flex min-h-[44px] items-center gap-2 rounded-full border border-ink bg-white px-4 py-2 text-xs font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Upload className="h-4 w-4" />
                          {driveUploadStatus === 'uploading' ? admin.photoUploadDriveUploading : admin.photoUploadDrive}
                        </button>
                        <button
                          type="button"
                          disabled={!driveClientId || !driveApiKey || drivePickStatus === 'picking'}
                          onClick={handleDrivePickClick}
                          className="flex min-h-[44px] items-center gap-2 rounded-full border border-ink bg-white px-4 py-2 text-xs font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <FolderOpen className="h-4 w-4" />
                          {drivePickStatus === 'picking' ? admin.photoPickDrivePicking : admin.photoPickDrive}
                        </button>
                      </div>
                      {!driveClientId && <p className="text-[11px] text-muted">{admin.photoUploadDriveSetupMissing}</p>}
                      {driveUploadStatus === 'done' && <p className="text-[11px] text-muted">{admin.photoUploadDriveSuccess}</p>}
                      {driveUploadStatus === 'error' && driveUploadError && <p role="alert" className="text-[11px] text-error">{driveUploadError}</p>}
                      {(!driveClientId || !driveApiKey) && <p className="text-[11px] text-muted">{admin.photoPickDriveSetupMissing}</p>}
                      {drivePickStatus === 'done' && <p className="text-[11px] text-muted">{admin.photoPickDriveSuccess}</p>}
                      {drivePickStatus === 'error' && drivePickError && <p role="alert" className="text-[11px] text-error">{drivePickError}</p>}
                    </div>
                  </div>
                </section>
                <section className="space-y-3 rounded-xl border border-gray-200 p-4">
                  <h5 className="font-sans text-sm font-bold text-ink">{admin.formSectionVariants}</h5>
                  <div className="overflow-x-auto rounded-xl border border-gray-200">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-secondary">
                        <tr>
                          <th className="p-3">Variant</th>
                          <th className="p-3">{translations[locale].admin.formPrice}</th>
                          <th className="p-3">{translations[locale].admin.formSize}</th>
                          <th className="p-3">Status</th>
                          <th className="p-3"><span className="sr-only">{admin.formVariantsRemove}</span></th>
                        </tr>
                      </thead>
                      <tbody>
                        {formVariants.map((v, i) => (
                          <tr key={i} className="border-b border-gray-200">
                            <td className="p-3 font-bold">Varian {i + 1}</td>
                            <td className="p-3">
                              <input
                                type="number"
                                value={v.price}
                                id={`admin-variant-price-${i}`}
                                name={`variant-price-${i}`}
                                aria-label={`${translations[locale].admin.formPrice} (Varian ${i + 1})`}
                                onChange={e => setFormVariants(prev => prev.map((row, j) => j === i ? { ...row, price: e.target.value } : row))}
                                placeholder="Rp0"
                                className="w-full rounded-lg border border-gray-200 bg-white p-2"
                              />
                            </td>
                            <td className="p-3">
                              <input
                                type="number"
                                value={v.size}
                                id={`admin-variant-size-${i}`}
                                name={`variant-size-${i}`}
                                aria-label={`${translations[locale].admin.formSize} (Varian ${i + 1})`}
                                onChange={e => setFormVariants(prev => prev.map((row, j) => j === i ? { ...row, size: e.target.value } : row))}
                                placeholder="ml"
                                className="w-full rounded-lg border border-gray-200 bg-white p-2"
                              />
                            </td>
                            <td className="p-3">
                              <span className="rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs font-bold uppercase text-ink">
                                {editingPerfume ? editingPerfume.data_status : 'draft'}
                              </span>
                            </td>
                            <td className="p-3">
                              <button
                                type="button"
                                aria-label={`${admin.formVariantsRemove} ${i + 1}`}
                                disabled={formVariants.length <= 1}
                                onClick={() => setFormVariants(prev => prev.filter((_, j) => j !== i))}
                                className="rounded-lg p-1 text-secondary transition hover:bg-gray-100 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={formVariants.length >= 3}
                      onClick={() => setFormVariants(prev => [...prev, { price: '', size: '' }])}
                      className="flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                      {admin.formVariantsAdd}
                    </button>
                    {formVariants.length >= 3 && <p className="text-[11px] text-muted">{admin.formVariantsMaxNote}</p>}
                  </div>
                </section>
                <section className="space-y-3 rounded-xl border border-gray-200 p-4">
                  <h5 className="font-sans text-sm font-bold text-ink">{admin.formSectionAffiliate}</h5>
                  <p className="text-[11px] text-muted">{admin.formAffiliateHint}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label htmlFor="admin-perfume-affiliate-shopee" className="block font-semibold">{admin.formAffiliateShopee}</label>
                      <input type="url" value={formShopeeUrl} id="admin-perfume-affiliate-shopee" name="perfume-affiliate-shopee" autoComplete="off" spellCheck={false} onChange={e => setFormShopeeUrl(e.target.value)} placeholder="https://shopee.co.id/..." className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                      {formErrors.affiliate_shopee_url && <p className="text-[11px] text-error">{formErrors.affiliate_shopee_url}</p>}
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="admin-perfume-affiliate-tokopedia" className="block font-semibold">{admin.formAffiliateTokopedia}</label>
                      <input type="url" value={formTokopediaUrl} id="admin-perfume-affiliate-tokopedia" name="perfume-affiliate-tokopedia" autoComplete="off" spellCheck={false} onChange={e => setFormTokopediaUrl(e.target.value)} placeholder="https://tokopedia.com/..." className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                      {formErrors.affiliate_tokopedia_url && <p className="text-[11px] text-error">{formErrors.affiliate_tokopedia_url}</p>}
                    </div>
                  </div>
                </section>
              </div>
              <div className="space-y-4">
                <section className="space-y-3 rounded-xl border border-gray-200 p-4">
                  <h5 className="font-sans text-sm font-bold text-ink">{admin.formSectionStatus}</h5>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold uppercase ${editingPerfume?.data_status === 'published' ? 'bg-success text-paper' : 'border border-gray-200 bg-gray-100 text-ink'}`}>
                      {editingPerfume ? editingPerfume.data_status : 'draft'}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="block font-semibold">Diverifikasi oleh</span>
                    <p className="rounded-lg border border-gray-200 bg-gray-100 p-2 text-secondary">
                      {editingPerfume?.verified_by ? `${editingPerfume.verified_by} (diperbarui saat Publish berikutnya)` : 'Belum diverifikasi — dicatat saat Publish.'}
                    </p>
                  </div>
                  {formSaveError && (
                    <div className="rounded-xl border border-error bg-white p-3 text-xs leading-relaxed text-error" role="alert">{formSaveError}</div>
                  )}
                  <div className="flex flex-col gap-2 border-t border-gray-200 pt-3">
                    <button type="submit" disabled={savingPerfume} className="min-h-[44px] rounded-lg bg-bar px-6 py-2 font-semibold text-paper transition hover:bg-ink disabled:opacity-50">
                      {savingPerfume ? 'Menyimpan…' : editingPerfume ? translations[locale].admin.formSave : translations[locale].admin.formAdd}
                    </button>
                    <button type="button" onClick={() => setIsAddPerfumeOpen(false)} className="min-h-[44px] rounded-lg border border-gray-200 bg-white px-4 py-2 transition hover:bg-gray-100">
                      {translations[locale].review.batal}
                    </button>
                  </div>
                </section>
                <section className="space-y-3 rounded-xl border border-gray-200 p-4">
                  <h5 className="font-sans text-sm font-bold text-ink">{admin.formSectionOrganization}</h5>
                  <div className="space-y-1">
                    <label htmlFor="admin-perfume-year" className="block font-semibold">Tahun rilis</label>
                    <input type="number" value={formReleaseYear} id="admin-perfume-year" name="perfume-year" onChange={e => setFormReleaseYear(e.target.value)} placeholder="kosong bila belum tahu" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="admin-perfume-perfumer" className="block font-semibold">Perfumer</label>
                    <input type="text" value={formPerfumer} id="admin-perfume-perfumer" name="perfume-perfumer" autoComplete="off" spellCheck={false} onChange={e => setFormPerfumer(e.target.value)} placeholder="kosong bila belum terverifikasi dari sumber resmi" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                  </div>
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
                    <label htmlFor="admin-perfume-source-url" className="block font-semibold">URL sumber resmi * (wajib sebelum Publish)</label>
                    <input type="url" value={formSourceUrl} id="admin-perfume-source-url" name="perfume-source-url" autoComplete="off" spellCheck={false} onChange={e => { setFormSourceUrl(e.target.value); if (formErrors.source_official_url) setFormErrors(prev => { const next = { ...prev }; delete next.source_official_url; return next; }); }} placeholder="https://situs-resmi-brand.com/produk" className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                    {formErrors.source_official_url && <p className="text-[11px] text-error">{formErrors.source_official_url}</p>}
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="admin-perfume-source-date" className="block font-semibold">Tanggal cek sumber</label>
                    <input type="date" value={formSourceDate} id="admin-perfume-source-date" name="perfume-source-date" onChange={e => setFormSourceDate(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white p-2" />
                  </div>
                </section>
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
