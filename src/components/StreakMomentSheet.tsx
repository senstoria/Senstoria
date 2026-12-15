import React, { useState } from 'react';
import { Share2 } from 'lucide-react';
import { translations, fmt, type Locale } from '../lib/i18n.ts';
import type { StreakMomentKind } from '../lib/streakInvite.ts';
import type { StreakSummary } from '../lib/derivedCalculations.ts';
import { BottomSheetOrModal } from './BottomSheetOrModal.tsx';
import { StreakShareSheet, StreakWeekStrip } from './StreakShareSheet.tsx';

export interface StreakMoment {
  days: number;
  kind: StreakMomentKind;
  last7Days: StreakSummary['last7Days'];
}

/**
 * Momen streak setelah Catat Semprot (Opsi C, Tahap 3): konfirmasi
 * peak-end yang tenang, hanya muncul saat log yang baru berhasil
 * adalah log terhitung pertama hari ini (keputusan pemicu murni di
 * streakInvite.ts). Log sudah berhasil sebelum momen ini tampil;
 * menutupnya selalu satu ketuk ("Lanjut" adalah aksi utama, Bagikan
 * streak sekunder dan opt-in per ketuk membuka sheet bagikan Tahap 1
 * yang sama). Urungkan / Tambah rincian dari toast konfirmasi lama
 * tetap tersedia sebagai aksi tenang di bawah, supaya momen ini
 * menggantikan toast — bukan menelan kesempatan undo-nya.
 * Gerak mengikuti BottomSheetOrModal (fade di bawah
 * prefers-reduced-motion); tidak ada animasi tambahan di sini.
 */
export const StreakMomentSheet: React.FC<{
  moment: StreakMoment | null;
  onClose: () => void;
  locale: Locale;
  onUndo?: () => void;
  onAddDetail?: () => void;
}> = ({ moment, onClose, locale, onUndo, onAddDetail }) => {
  const t = translations[locale];
  const si = t.streakInvite;
  const [shareOpen, setShareOpen] = useState(false);

  const body = !moment
    ? ''
    : moment.kind === 'extend'
      ? si.momentExtendBody
      : moment.kind === 'restart'
        ? si.momentRestartBody
        : si.momentStartBody;

  const closeAll = () => {
    setShareOpen(false);
    onClose();
  };

  return (
    <>
      <BottomSheetOrModal
        isOpen={Boolean(moment) && !shareOpen}
        onClose={onClose}
        locale={locale}
        title={moment ? fmt(si.momentDayTitle, String(moment.days)) : undefined}
      >
        {moment && (
          <>
            <div data-testid="streak-moment" className="rounded-banner bg-ink text-paper p-5">
              <p className="flex items-baseline gap-3">
                <span
                  data-testid="streak-moment-days"
                  className="text-[52px] leading-13 font-extrabold tracking-tight"
                >
                  {moment.days}
                </span>
                <span className="text-sm leading-5 font-bold text-white/70">
                  {moment.days === 1 ? si.cardLabelSingular : si.cardLabel}
                </span>
              </p>
              <div className="mt-4">
                <StreakWeekStrip last7Days={moment.last7Days} locale={locale} />
              </div>
              <p className="mt-3 text-sm leading-5 text-white/70">{body}</p>
            </div>
            <button
              type="button"
              data-testid="streak-moment-dismiss"
              onClick={onClose}
              className="flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-6 text-sm font-bold text-paper transition active:scale-[0.97] cursor-pointer"
            >
              {si.momentDismiss}
            </button>
            <button
              type="button"
              data-testid="streak-moment-share"
              onClick={() => setShareOpen(true)}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-paper px-6 text-sm font-bold text-ink transition active:scale-[0.97] cursor-pointer"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              {si.shareButton}
            </button>
            {(onUndo || onAddDetail) && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {onUndo && (
                  <button
                    type="button"
                    data-testid="streak-moment-undo"
                    onClick={() => {
                      onClose();
                      onUndo();
                    }}
                    className="min-h-11 px-3 text-sm font-bold text-ink underline transition active:scale-[0.97] cursor-pointer focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    {t.toast.undo}
                  </button>
                )}
                {onAddDetail && (
                  <button
                    type="button"
                    data-testid="streak-moment-detail"
                    onClick={() => {
                      onClose();
                      onAddDetail();
                    }}
                    className="min-h-11 px-3 text-sm font-bold text-ink underline transition active:scale-[0.97] cursor-pointer focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    {t.app.tambahRincian}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </BottomSheetOrModal>
      <StreakShareSheet
        isOpen={shareOpen && Boolean(moment)}
        onClose={closeAll}
        locale={locale}
        days={moment?.days ?? 0}
      />
    </>
  );
};
