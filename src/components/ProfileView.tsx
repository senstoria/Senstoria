import React from 'react';
import { ChevronRight, User as UserIcon } from 'lucide-react';
import { translations, fmt, type Locale } from '../lib/i18n.ts';
import { initialFromName, memberSinceYear, type ProfileVisibility } from '../lib/profileN6.ts';
import type { UserProfile } from '../context/AuthContext.tsx';

interface ProfileViewProps {
  user: UserProfile | null;
  isDemoMode: boolean;
  username?: string;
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
          className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-[24px] font-extrabold text-ink flex-none"
          aria-label={t.profileView.title}
        >
          {initial ? initial : <UserIcon className="w-7 h-7 text-secondary" aria-hidden="true" />}
        </span>
        <div className="min-w-0">
          <h1 className="text-[24px] leading-[28px] font-extrabold tracking-[-0.02em] text-ink truncate">
            {user ? user.nickname : t.profileView.guestName}
          </h1>
          {username ? (
            <p className="text-[16px] font-bold text-ink break-all">@{username}</p>
          ) : (user || isDemoMode) && (
            <button
              type="button"
              onClick={onNavigateToEditProfile}
              className="min-h-[44px] text-[14px] font-bold text-ink underline focus-visible:ring-2 focus-visible:ring-focus"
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
            className="inline-flex items-center justify-center min-h-[48px] rounded-full px-6 text-[14px] font-bold border border-border bg-paper text-ink hover:bg-surface transition active:scale-[0.97] cursor-pointer"
          >
            {t.profileView.editProfile}
          </button>
        )}
        {!user && (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center justify-center min-h-[48px] rounded-full px-6 text-[14px] font-bold bg-bar hover:bg-ink text-paper transition active:scale-[0.97] cursor-pointer"
          >
            {t.profileView.signIn}
          </button>
        )}
      </div>

      {/* 4 shortcut (mockup 02: grid 4 kolom, panel gray-100). */}
      <div className="grid grid-cols-4 gap-2" aria-label={t.profileView.shortcutsLabel}>
        {shortcuts.map(s => (
          <button
            key={s.label}
            type="button"
            onClick={s.onClick}
            className="bg-gray-100 rounded-lg min-h-[56px] text-[13px] leading-[16px] font-bold text-ink cursor-pointer px-1 py-2 hover:bg-gray-200 transition active:scale-[0.97]"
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
            className="flex w-full items-center justify-between gap-3 bg-paper border-b border-hairline py-4 text-left min-h-[48px] cursor-pointer"
          >
            <span className="min-w-0">
              <span className="block text-[14px] leading-[20px] font-bold text-ink">{row.label}</span>
              {row.sub ? (
                <span className="block text-[13px] leading-[18px] text-muted">{row.sub}</span>
              ) : null}
            </span>
            <ChevronRight className="w-5 h-5 text-secondary flex-none" aria-hidden="true" />
          </button>
        ))}
      </nav>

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
              className="flex w-full items-center justify-between gap-3 bg-paper border-b border-hairline py-4 text-left min-h-[48px] cursor-pointer"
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
    </div>
  );
};
