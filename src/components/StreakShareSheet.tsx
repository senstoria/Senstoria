import React, { useEffect, useRef, useState } from 'react';
import { Copy, Share2 } from 'lucide-react';
import { translations, fmt, type Locale } from '../lib/i18n.ts';
import { buildStreakShareText } from '../lib/streakInvite.ts';
import type { StreakSummary } from '../lib/derivedCalculations.ts';
import { BottomSheetOrModal } from './BottomSheetOrModal.tsx';

/**
 * Strip 7 hari streak (Tahap 1, dipakai ulang Tahap 3): titik terisi =
 * hari terhitung; titik hari ini adalah satu-satunya aksen brick di
 * permukaan streak (terisi bila sudah tercatat, cincin bila belum).
 * Dipakai kartu hitam Profil dan momen setelah Catat Semprot supaya
 * bahasa visualnya satu.
 */
export const StreakWeekStrip: React.FC<{
  last7Days: StreakSummary['last7Days'];
  locale: Locale;
}> = ({ last7Days, locale }) => {
  const si = translations[locale].streakInvite;
  const countedLast7 = last7Days.filter(day => day.counted).length;
  const weekdayNarrow = (dateKey: string) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', { weekday: 'narrow' })
      .format(new Date(y, m - 1, d));
  };
  return (
    <div
      className="flex items-start gap-4"
      role="img"
      aria-label={fmt(si.weekStripSummary, String(countedLast7))}
    >
      {last7Days.map(day => (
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
  );
};

/**
 * Pratinjau kartu bagikan streak (Tahap 1): angka + wordmark + tautan
 * saja, persis payload yang dibagikan. Opt-in per ketuk — sheet ini
 * tidak pernah membagikan apa pun dengan sendirinya. Dipakai Profil
 * (kartu hitam + ikon stat) dan momen setelah Catat Semprot (Tahap 3)
 * supaya payload dan tampilannya tidak pernah bercabang.
 */
export const StreakShareSheet: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  days: number;
}> = ({ isOpen, onClose, locale, days }) => {
  const si = translations[locale].streakInvite;
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
  }, []);

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable: never fake a "copied" state.
    }
  };

  // System share sheet first, copy as fallback. The payload is built by
  // streakInvite.ts and contains only what the founder-delegated
  // decisions allow: number + app name + link.
  const shareText = async (text: string) => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ text });
        return;
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      }
    }
    await copyText(text);
  };

  return (
    <BottomSheetOrModal
      isOpen={isOpen}
      onClose={onClose}
      locale={locale}
      title={si.shareSheetTitle}
    >
      <div data-testid="streak-share-card" className="rounded-banner bg-ink text-paper p-6 text-center">
        <p className="text-6xl leading-none font-extrabold tracking-tight">
          {days}
        </p>
        <p className="mt-1 text-sm leading-5 font-bold text-white/70">
          {days === 1 ? si.cardLabelSingular : si.cardLabel}
        </p>
        <p className="mt-6 text-xl leading-6 font-extrabold tracking-tight">Senstoria</p>
        <p className="mt-1 text-sm leading-5 text-white/70">senstoria.app</p>
      </div>
      <button
        type="button"
        onClick={() => void shareText(buildStreakShareText(days, locale))}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-bold text-paper transition active:scale-[0.97] cursor-pointer"
      >
        <Share2 className="w-4 h-4" aria-hidden="true" />
        {si.shareAction}
      </button>
      <button
        type="button"
        onClick={() => void copyText(buildStreakShareText(days, locale))}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-paper px-6 text-sm font-bold text-ink transition active:scale-[0.97] cursor-pointer"
      >
        <Copy className="w-4 h-4" aria-hidden="true" />
        {copied ? si.copied : si.copyText}
      </button>
      <p aria-live="polite" className="sr-only">
        {copied ? si.copied : ''}
      </p>
    </BottomSheetOrModal>
  );
};
