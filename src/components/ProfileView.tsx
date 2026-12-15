import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Copy, Share2, User as UserIcon, UserPlus } from 'lucide-react';
import { translations, fmt, type Locale } from '../lib/i18n.ts';
import { initialFromName, memberSinceYear, type ProfileVisibility } from '../lib/profileN6.ts';
import { computeStreak, type WearLogState } from '../lib/derivedCalculations.ts';
import {
  buildInviteLink,
  buildInviteShareText,
  buildStreakShareText,
  formatStreakDays,
  streakStatVisibility,
} from '../lib/streakInvite.ts';
import { BottomSheetOrModal } from './BottomSheetOrModal.tsx';
import type { UserProfile } from '../context/AuthContext.tsx';

interface ProfileViewProps {
  user: UserProfile | null;
  isDemoMode: boolean;
  username?: string;
  /** Real wear logs for the streak card. Demo seed logs are never shown
   *  as a streak: the card keys on `user`, and demo mode has no user. */
  wearLogs: WearLogState[];
  visibility: ProfileVisibility;
  onNavigateToEditProfile: () => void;
  onNavigateToOrders: () => void;
  onNavigateToScentDna: () => void;
  onNavigateToSettings: () => void;
  onNavigateToInbox: () => void;
  onNavigateToMembership: () => void;
  onNavigateToVisibility: () => void;
  onNavigateToAbout: () => void;
  // Des 2026 (footer → Profil): isi footer aplikasi pindah ke sini.
  // Destinasi SAMA PERSIS seperti footer lama (App.tsx): About dan
  // Terms sama-sama membuka tab 'terms' di halaman Legal — itu perilaku
  // footer yang dipertahankan, bukan kekeliruan baru.
  onOpenAboutSenstoria: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onOpenAffiliate: () => void;
  onOpenDataRights: () => void;
  onOpenContact: () => void;
  onSignIn: () => void;
  locale: Locale;
}

/**
 * Fase N6 (G1 + P1): layar Profil — rumah bagi akun pengguna.
 * Mockup 02-profil: avatar inisial 64px + nama + email (+ "Member sejak
 * {tahun}" HANYA bila creationTime asli tersedia — memberSinceYear
 * mengembalikan null bila tidak ada, dan baris itu tidak ditampilkan,
 * jangan ditebak). 3 shortcut (Pesanan — empty state jujur sampai S3;
 * Scent DNA; Pengaturan) + baris Inbox, Keanggotaan,
 * Visibilitas, Tentang Versi Ini. Layar utama: tab bar TAMPIL (D-4).
 * Des 2026 (Discover): shortcut Coba Dulu dihapus dari sini — Try it
 * First kini dibuka dari kartu Discover. Tamu (belum masuk) melihat
 * keadaan tamu yang jujur + tombol Masuk.
 * Des 2026 (footer → Profil): seksi "Informasi & Legal" di bawah
 * adalah isi footer aplikasi yang dipindah ke sini (perintah founder
 * 5 Des 2026) — 6 tautan dengan destinasi yang sama persis seperti
 * footer lama, plus integrity statement verbatim di bawahnya.
 * "Tentang Versi Ini" di atas BUKAN duplikat "Tentang Senstoria" di
 * bawah: yang atas membuka layar versi aplikasi (view 'about'),
 * yang bawah membuka tab 'terms' halaman Legal.
 */
export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  isDemoMode,
  username,
  wearLogs,
  visibility,
  onNavigateToEditProfile,
  onNavigateToOrders,
  onNavigateToScentDna,
  onNavigateToSettings,
  onNavigateToInbox,
  onNavigateToMembership,
  onNavigateToVisibility,
  onNavigateToAbout,
  onOpenAboutSenstoria,
  onOpenPrivacy,
  onOpenTerms,
  onOpenAffiliate,
  onOpenDataRights,
  onOpenContact,
  onSignIn,
  locale,
}) => {
  const t = translations[locale];
  const memberYear = memberSinceYear(user?.memberSinceIso);
  const initial = user ? initialFromName(user.nickname) : '';
  const visibilityLabel =
    visibility === 'everyone' ? t.visibilityView.optionEveryone
    : visibility === 'members' ? t.visibilityView.optionMembers
    : t.visibilityView.optionPrivate;

  // Streak + Invite friends, Stage 1 (14 Dec 2026). Streak lives here on
  // Profile; Journal stats stay Most worn. Guests (and demo mode, which
  // has no user) see a sign-in invitation — never a number, and sample
  // data never counts as a streak.
  const si = t.streakInvite;
  const streak = useMemo(() => computeStreak(wearLogs), [wearLogs]);
  // Stage 2 (Option B): quiet stat cards under the black card. Hidden
  // for guests and for signed-in users who never counted a day; the
  // share icon is a second entry to the same share sheet, only while
  // a streak is running. Rules live in streakInvite.ts, unit-tested.
  const statVisibility = streakStatVisibility(
    Boolean(user),
    streak.currentStreak,
    streak.longestStreak,
  );
  const [shareSheetOpen, setShareSheetOpen] = useState(false);
  const [inviteSheetOpen, setInviteSheetOpen] = useState(false);
  const [copied, setCopied] = useState<'streak' | 'invite' | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
  }, []);

  const inviteLink = username ? buildInviteLink(username) : null;

  useEffect(() => {
    if (!inviteSheetOpen || !inviteLink) return;
    let cancelled = false;
    import('qrcode')
      .then(QRCode => QRCode.toDataURL(inviteLink, {
        width: 264,
        margin: 1,
        color: { dark: '#070404', light: '#FFFFFF' },
      }))
      .then(url => { if (!cancelled) setQrDataUrl(url); })
      .catch(() => { if (!cancelled) setQrDataUrl(null); });
    return () => { cancelled = true; };
  }, [inviteSheetOpen, inviteLink]);

  const markCopied = (which: 'streak' | 'invite') => {
    setCopied(which);
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(null), 2000);
  };

  const copyText = async (text: string, which: 'streak' | 'invite') => {
    try {
      await navigator.clipboard.writeText(text);
      markCopied(which);
    } catch {
      // Clipboard unavailable: the text stays visible in the sheet to
      // copy manually; never fake a "copied" state.
    }
  };

  // Opt-in per tap, system share sheet first, copy as fallback. The
  // payload is built by streakInvite.ts and contains only what the
  // founder-delegated decisions allow.
  const shareText = async (text: string, which: 'streak' | 'invite') => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ text });
        return;
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      }
    }
    await copyText(text, which);
  };

  const weekdayNarrow = (dateKey: string) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', { weekday: 'narrow' })
      .format(new Date(y, m - 1, d));
  };
  const countedLast7 = streak.last7Days.filter(day => day.counted).length;

  const shortcuts = [
    { label: t.profileView.orders, onClick: onNavigateToOrders },
    { label: t.profileView.scentDna, onClick: onNavigateToScentDna },
    { label: t.profileView.settings, onClick: onNavigateToSettings },
  ];

  const rows = [
    { label: t.profileView.inbox, sub: t.profileView.inboxSub, onClick: onNavigateToInbox },
    { label: t.profileView.membership, sub: t.profileView.membershipSub, onClick: onNavigateToMembership },
    { label: t.profileView.visibility, sub: visibilityLabel, onClick: onNavigateToVisibility },
    { label: t.profileView.about, sub: t.profileView.aboutSub, onClick: onNavigateToAbout },
  ];

  // Isi footer aplikasi (dulu App.tsx, dihapus Des 2026) — label dipakai
  // ulang dari kunci footer yang sama, jadi teksnya identik di kedua
  // locale; destinasi dipertahankan persis seperti footer lama.
  const legalRows: { label: string; sub?: string; onClick: () => void }[] = [
    { label: t.footer.about, onClick: onOpenAboutSenstoria },
    { label: t.footer.privacy, onClick: onOpenPrivacy },
    { label: t.footer.terms, onClick: onOpenTerms },
    { label: t.footer.affiliateDisclosure, onClick: onOpenAffiliate },
    { label: t.app.dataRightsButton, onClick: onOpenDataRights },
    { label: t.footer.contact, onClick: onOpenContact },
  ];

  return (
    <div data-testid="profile-screen" className="space-y-6">
      {/* Header: avatar 64px + nama + email (mockup 02). */}
      <div className="flex items-center gap-4">
        <span
          className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-2xl font-extrabold text-ink flex-none"
          aria-label={t.profileView.title}
        >
          {initial ? initial : <UserIcon className="w-7 h-7 text-secondary" aria-hidden="true" />}
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl leading-7 font-extrabold tracking-[-0.02em] text-ink truncate">
            {user ? user.nickname : t.profileView.guestName}
          </h1>
          {username ? (
            <p className="text-base font-bold text-ink break-all">@{username}</p>
          ) : (user || isDemoMode) && (
            <button
              type="button"
              onClick={onNavigateToEditProfile}
              className="min-h-11 text-sm font-bold text-ink underline focus-visible:ring-2 focus-visible:ring-focus"
            >
              {t.username.set}
            </button>
          )}
          {user ? (
            <p className="text-[13px] leading-[18px] text-muted truncate">
              {user.email}
              {memberYear !== null ? ` · ${fmt(t.profileView.memberSince, String(memberYear))}` : ''}
            </p>
          ) : (
            <p className="text-[13px] leading-[18px] text-muted">
              {t.profileView.guestSubtitle}
            </p>
          )}
        </div>
      </div>

      {/* Edit Profil / Masuk (tamu). */}
      <div className="flex flex-wrap gap-2">
        {(user || (isDemoMode && username)) && (
          <button
            type="button"
            onClick={onNavigateToEditProfile}
            className="inline-flex items-center justify-center min-h-12 rounded-full px-6 text-sm font-bold border border-border bg-paper text-ink hover:bg-surface transition active:scale-[0.97] cursor-pointer"
          >
            {t.profileView.editProfile}
          </button>
        )}
        {!user && (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center justify-center min-h-12 rounded-full px-6 text-sm font-bold bg-bar hover:bg-ink text-paper transition active:scale-[0.97] cursor-pointer"
          >
            {t.profileView.signIn}
          </button>
        )}
      </div>

      {/* Kartu streak hitam (Opsi A, Tahap 1). Tamu: undangan masuk
          tanpa angka. Streak 0: empty state tenang, bukan "0 hari".
          Berjalan: angka besar + strip 7 hari + Bagikan streak. */}
      <section
        data-testid="streak-card"
        aria-label={si.guestTitle}
        className="rounded-banner bg-ink text-paper p-5"
      >
        {!user ? (
          <>
            <h2 className="text-xl leading-6 font-extrabold tracking-tight">{si.guestTitle}</h2>
            <p className="mt-2 text-sm leading-5 text-white/70">{si.guestBody}</p>
            <button
              type="button"
              onClick={onSignIn}
              className="mt-4 inline-flex min-h-12 items-center justify-center rounded-full bg-paper px-6 text-sm font-bold text-ink transition active:scale-[0.97] cursor-pointer"
            >
              {t.profileView.signIn}
            </button>
          </>
        ) : streak.currentStreak === 0 ? (
          <>
            <h2 className="text-xl leading-6 font-extrabold tracking-tight">{si.emptyTitle}</h2>
            <p className="mt-2 text-sm leading-5 text-white/70">{si.emptyBody}</p>
          </>
        ) : (
          <>
            <p className="flex items-baseline gap-3">
              <span data-testid="streak-number" className="text-[52px] leading-[52px] font-extrabold tracking-tight">
                {streak.currentStreak}
              </span>
              <span className="text-sm leading-5 font-bold text-white/70">
                {streak.currentStreak === 1 ? si.cardLabelSingular : si.cardLabel}
              </span>
            </p>
            <div
              className="mt-4 flex items-start gap-4"
              role="img"
              aria-label={fmt(si.weekStripSummary, String(countedLast7))}
            >
              {streak.last7Days.map(day => (
                <span key={day.dateKey} className="flex flex-col items-center gap-1.5" aria-hidden="true">
                  <span
                    className={
                      day.isToday
                        ? day.counted
                          ? 'size-3 rounded-full bg-brick'
                          : 'size-3 rounded-full border-2 border-brick'
                        : day.counted
                          ? 'size-3 rounded-full bg-paper'
                          : 'size-3 rounded-full bg-white/25'
                    }
                  />
                  <span className="text-[11px] leading-3.5 font-bold text-white/50">
                    {weekdayNarrow(day.dateKey)}
                  </span>
                </span>
              ))}
            </div>
            <p className="mt-3 text-sm leading-5 text-white/70">
              {streak.todayLogged ? si.todayDone : si.todayPending}
            </p>
            <button
              type="button"
              onClick={() => setShareSheetOpen(true)}
              className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-paper px-6 text-sm font-bold text-ink transition active:scale-[0.97] cursor-pointer"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              {si.shareButton}
            </button>
          </>
        )}
      </section>

      {/* Stat streak tenang (Opsi B, Tahap 2): saat ini / terpanjang,
          nilai tebal di atas label muted, permukaan gray-100 yang sama
          dengan panel shortcut, radius banner menyamai kartu hitam.
          Ikon bagikan di baris judul adalah pintu kedua ke sheet
          bagikan yang sama — hanya saat streak berjalan. Tamu dan
          pengguna yang belum pernah terhitung tidak melihat baris ini. */}
      {statVisibility.showStats && (
        <section data-testid="streak-stats" aria-label={si.statHeading}>
          <div className="flex min-h-11 items-center justify-between">
            <h2 className="text-sm leading-5 font-bold text-ink">{si.statHeading}</h2>
            {statVisibility.showShare && (
              <button
                type="button"
                data-testid="streak-stat-share"
                aria-label={si.shareButton}
                onClick={() => setShareSheetOpen(true)}
                className="flex size-11 items-center justify-center rounded-full text-ink transition active:scale-[0.97] cursor-pointer focus-visible:ring-2 focus-visible:ring-focus"
              >
                <Share2 className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div className="rounded-banner bg-gray-100 p-5">
              <p
                data-testid="streak-stat-current"
                className="text-2xl leading-7 font-extrabold tracking-tight text-ink"
              >
                {formatStreakDays(streak.currentStreak, locale)}
              </p>
              <p className="mt-1 text-sm leading-5 text-muted">{si.statCurrentLabel}</p>
            </div>
            <div className="rounded-banner bg-gray-100 p-5">
              <p
                data-testid="streak-stat-longest"
                className="text-2xl leading-7 font-extrabold tracking-tight text-ink"
              >
                {formatStreakDays(streak.longestStreak, locale)}
              </p>
              <p className="mt-1 text-sm leading-5 text-muted">{si.statLongestLabel}</p>
            </div>
          </div>
        </section>
      )}

      {/* 4 shortcut (mockup 02: grid 4 kolom, panel gray-100). */}
      <div className="grid grid-cols-4 gap-2" aria-label={t.profileView.shortcutsLabel}>
        {shortcuts.map(s => (
          <button
            key={s.label}
            type="button"
            onClick={s.onClick}
            className="bg-gray-100 rounded-lg min-h-14 text-[13px] leading-[16px] font-bold text-ink cursor-pointer px-1 py-2 hover:bg-gray-200 transition active:scale-[0.97]"
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Baris: Inbox, Keanggotaan, Visibilitas, Tentang Versi Ini. */}
      <nav aria-label={t.profileView.title}>
        {rows.map(row => (
          <button
            key={row.label}
            type="button"
            onClick={row.onClick}
            className="flex w-full items-center justify-between gap-3 bg-paper border-b border-hairline py-4 text-left min-h-12 cursor-pointer"
          >
            <span className="min-w-0">
              <span className="block text-sm leading-5 font-bold text-ink">{row.label}</span>
              {row.sub ? (
                <span className="block text-[13px] leading-[18px] text-muted">{row.sub}</span>
              ) : null}
            </span>
            <ChevronRight className="w-5 h-5 text-secondary flex-none" aria-hidden="true" />
          </button>
        ))}
      </nav>

      {/* Ajak teman (Tahap 1): baris permanen yang tenang, sistem baris
          yang sama dengan Informasi & Legal. Hanya untuk pengguna masuk —
          tautan undangan butuh akun + @handle. Tanpa hadiah/peringkat;
          jumlah teman bergabung tidak ditampilkan karena rules
          Firestore tidak mengizinkan pengundang membacanya (list users
          hanya admin) dan angka tidak boleh dikarang. */}
      {user && (
        <section aria-label={si.inviteHeading}>
          <h2 className="text-sm leading-5 font-bold text-ink pt-2 pb-1">
            {si.inviteHeading}
          </h2>
          <button
            type="button"
            data-testid="invite-row"
            onClick={() => setInviteSheetOpen(true)}
            className="flex w-full items-center justify-between gap-3 bg-paper border-b border-hairline py-4 text-left min-h-12 cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-3">
              <UserPlus className="w-5 h-5 text-ink flex-none" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-sm leading-5 font-bold text-ink">{si.inviteHeading}</span>
                <span className="block text-[13px] leading-[18px] text-muted">{si.inviteRowSub}</span>
              </span>
            </span>
            <ChevronRight className="w-5 h-5 text-secondary flex-none" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Seksi Informasi & Legal — pindahan footer aplikasi (Des 2026).
          Gaya baris sama dengan nav di atas; tanpa sub-label, seperti
          tautan footer aslinya. Integrity statement dipertahankan
          verbatim di bawah daftar, dengan gaya yang sama seperti di
          footer (12px, secondary). */}
      <section aria-label={t.profileView.legalHeading}>
        <h2 className="text-sm leading-5 font-bold text-ink pt-2 pb-1">
          {t.profileView.legalHeading}
        </h2>
        <nav aria-label={t.profileView.legalHeading}>
          {legalRows.map(row => (
            <button
              key={row.label}
              type="button"
              onClick={row.onClick}
              className="flex w-full items-center justify-between gap-3 bg-paper border-b border-hairline py-4 text-left min-h-12 cursor-pointer"
            >
              <span className="min-w-0">
                <span className="block text-sm leading-5 font-bold text-ink">{row.label}</span>
              </span>
              <ChevronRight className="w-5 h-5 text-secondary flex-none" aria-hidden="true" />
            </button>
          ))}
        </nav>
        <p className="text-[12px] text-secondary leading-relaxed pt-4">
          {t.footer.integrityStatement}
        </p>
      </section>

      {/* Pratinjau kartu bagikan streak: angka + wordmark + tautan saja,
          persis payload yang dibagikan. Opt-in per ketuk. */}
      <BottomSheetOrModal
        isOpen={shareSheetOpen}
        onClose={() => setShareSheetOpen(false)}
        locale={locale}
        title={si.shareSheetTitle}
      >
        <div data-testid="streak-share-card" className="rounded-banner bg-ink text-paper p-6 text-center">
          <p className="text-6xl leading-none font-extrabold tracking-tight">
            {streak.currentStreak}
          </p>
          <p className="mt-1 text-sm leading-5 font-bold text-white/70">
            {streak.currentStreak === 1 ? si.cardLabelSingular : si.cardLabel}
          </p>
          <p className="mt-6 text-xl leading-6 font-extrabold tracking-tight">Senstoria</p>
          <p className="mt-1 text-sm leading-5 text-white/70">senstoria.app</p>
        </div>
        <button
          type="button"
          onClick={() => void shareText(buildStreakShareText(streak.currentStreak, locale), 'streak')}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-bold text-paper transition active:scale-[0.97] cursor-pointer"
        >
          <Share2 className="w-4 h-4" aria-hidden="true" />
          {si.shareAction}
        </button>
        <button
          type="button"
          onClick={() => void copyText(buildStreakShareText(streak.currentStreak, locale), 'streak')}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-paper px-6 text-sm font-bold text-ink transition active:scale-[0.97] cursor-pointer"
        >
          <Copy className="w-4 h-4" aria-hidden="true" />
          {copied === 'streak' ? si.copied : si.copyText}
        </button>
        <p aria-live="polite" className="sr-only">
          {copied === 'streak' ? si.copied : ''}
        </p>
      </BottomSheetOrModal>

      {/* Sheet ajak teman: QR + salin tautan + bagikan + catatan
          transparansi. Tanpa @handle: katakan apa adanya dan arahkan
          ke Edit Profil — handle tidak pernah dikarang. */}
      <BottomSheetOrModal
        isOpen={inviteSheetOpen}
        onClose={() => setInviteSheetOpen(false)}
        locale={locale}
        title={si.inviteSheetTitle}
      >
        {inviteLink && username ? (
          <>
            <p className="text-sm leading-5 text-muted">{si.inviteBody}</p>
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={si.qrAlt}
                width={176}
                height={176}
                className="mx-auto rounded-photo border border-hairline"
              />
            ) : null}
            <p data-testid="invite-link" className="break-all rounded-photo bg-gray-100 px-4 py-3 text-center text-sm leading-5 font-bold text-ink">
              {inviteLink}
            </p>
            <button
              type="button"
              onClick={() => void copyText(inviteLink, 'invite')}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-bold text-paper transition active:scale-[0.97] cursor-pointer"
            >
              <Copy className="w-4 h-4" aria-hidden="true" />
              {copied === 'invite' ? si.copied : si.copyLink}
            </button>
            <button
              type="button"
              onClick={() => void shareText(buildInviteShareText(username, locale), 'invite')}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-paper px-6 text-sm font-bold text-ink transition active:scale-[0.97] cursor-pointer"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              {si.shareLink}
            </button>
            <p aria-live="polite" className="sr-only">
              {copied === 'invite' ? si.copied : ''}
            </p>
            <p className="text-sm leading-5 text-muted">{si.inviteTransparency}</p>
          </>
        ) : (
          <>
            <h3 className="text-base leading-6 font-extrabold text-ink">{si.noHandleTitle}</h3>
            <p className="text-sm leading-5 text-muted">{si.noHandleBody}</p>
            <button
              type="button"
              onClick={() => {
                setInviteSheetOpen(false);
                onNavigateToEditProfile();
              }}
              className="flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-6 text-sm font-bold text-paper transition active:scale-[0.97] cursor-pointer"
            >
              {t.username.set}
            </button>
          </>
        )}
      </BottomSheetOrModal>
    </div>
  );
};
