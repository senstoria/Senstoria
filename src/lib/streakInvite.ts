/**
 * Streak + Invite friends — Stage 1–2 pure helpers (14 Dec 2026).
 *
 * Founder-delegated decisions (4 Dec 2026), not reopened here:
 * - Share streak shares ONLY the number, the app name, and the link.
 *   No perfume names, wear details, Journal content, or dates.
 * - Invite friends is a personal link with no reward, no leaderboard,
 *   no public list. The link carries `?invited_by=@handle`; onboarding
 *   shows who invited you, and the handle is recorded on the new user's
 *   own document at signup.
 */
import { fmt, translations, type Locale } from './i18n.ts';
import { isValidUsername, normalizeUsername } from './username.ts';

export const SENSTORIA_HOME_URL = 'https://senstoria.app';
export const INVITED_BY_STORAGE_KEY = 'senstoria_invited_by';

/** Personal invite link for a claimed @handle (handle without the @). */
export function buildInviteLink(handle: string): string {
  return `${SENSTORIA_HOME_URL}/?invited_by=@${normalizeUsername(handle)}`;
}

/**
 * Parse `?invited_by=` from a query string. Accepts the value with or
 * without a leading @; returns the normalized handle only when it is a
 * valid username, otherwise null — an invalid value is ignored, never
 * displayed or recorded.
 */
export function parseInvitedBy(search: string): string | null {
  try {
    const raw = new URLSearchParams(search).get('invited_by');
    if (!raw) return null;
    const handle = normalizeUsername(raw.replace(/^@+/, ''));
    return isValidUsername(handle) ? handle : null;
  } catch {
    return null;
  }
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/**
 * Capture an invite handle from the landing URL and persist it through
 * onboarding until signup records it. A fresh valid param wins over a
 * previously stored one (the latest invitation is the one being acted
 * on); an absent/invalid param leaves the stored value untouched.
 * Returns the effective handle, or null.
 */
export function captureInvitedBy(search: string, storage: StorageLike): string | null {
  const fromUrl = parseInvitedBy(search);
  if (fromUrl) {
    try {
      storage.setItem(INVITED_BY_STORAGE_KEY, fromUrl);
    } catch {
      // Storage unavailable (private mode): the in-memory value still
      // serves this session's onboarding display.
    }
    return fromUrl;
  }
  return readInvitedBy(storage);
}

export function readInvitedBy(storage: StorageLike): string | null {
  try {
    const stored = storage.getItem(INVITED_BY_STORAGE_KEY);
    if (!stored) return null;
    const handle = normalizeUsername(stored.replace(/^@+/, ''));
    return isValidUsername(handle) ? handle : null;
  } catch {
    return null;
  }
}

export function clearInvitedBy(storage: StorageLike): void {
  try {
    storage.removeItem(INVITED_BY_STORAGE_KEY);
  } catch {
    // Nothing to clear if storage is unavailable.
  }
}

/**
 * The exact share payload: number line, app name, link. Nothing else —
 * this is the whole of what leaves the device when a streak is shared.
 */
export function buildStreakShareText(days: number, locale: Locale): string {
  const t = translations[locale].streakInvite;
  const line = fmt(days === 1 ? t.shareTextSingular : t.shareText, String(days));
  return `${line}\nSenstoria\n${SENSTORIA_HOME_URL}`;
}

/** Invite share text: one personal sentence plus the personal link. */
export function buildInviteShareText(handle: string, locale: Locale): string {
  return fmt(translations[locale].streakInvite.inviteShareText, buildInviteLink(handle));
}

/**
 * Stage 2 (Option B) stat-card visibility on Profile.
 * - Guests (and demo mode, which has no user): no stat cards — the
 *   Stage 1 sign-in invitation card already speaks for them.
 * - Signed-in but never counted a day (longest 0): hidden — two zero
 *   cards would be noise next to the black card's empty state.
 * - Otherwise both cards show honestly, including current 0 with a
 *   recorded longest. The share icon is a second entry point to the
 *   Stage 1 share sheet and appears only when a streak is running —
 *   a 0 streak is never offered for sharing.
 */
export function streakStatVisibility(
  hasUser: boolean,
  currentStreak: number,
  longestStreak: number,
): { showStats: boolean; showShare: boolean } {
  const showStats = hasUser && longestStreak > 0;
  return { showStats, showShare: showStats && currentStreak > 0 };
}

/** Stat-card value with unit, e.g. "12 hari" / "1 day" / "12 days". */
export function formatStreakDays(days: number, locale: Locale): string {
  const t = translations[locale].streakInvite;
  return fmt(days === 1 ? t.statDaysSingular : t.statDays, String(days));
}
