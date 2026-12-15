import { describe, it } from 'node:test';
import assert from 'node:assert';
import { computeStreak, streakCountedDateKey, type WearLogState } from './derivedCalculations.ts';
import {
  buildInviteLink,
  buildInviteShareText,
  buildStreakShareText,
  captureInvitedBy,
  clearInvitedBy,
  formatStreakDays,
  parseInvitedBy,
  readInvitedBy,
  streakStatVisibility,
} from './streakInvite.ts';

// Fixed "now": Monday 14 Dec 2026, midday local time.
const NOW = new Date(2026, 11, 14, 12, 0, 0);

function log(id: string, wornAt: string, createdAt?: string, deletedAt?: string): WearLogState {
  return {
    id,
    bottle_id: 'b1',
    perfume_id: 'prf_001',
    worn_at: wornAt,
    ...(createdAt ? { created_at: createdAt } : {}),
    ...(deletedAt ? { deleted_at: deletedAt } : {}),
  };
}

/** Same-day log at local noon on the given December 2026 day. */
function sameDay(id: string, day: number): WearLogState {
  const iso = new Date(2026, 11, day, 12, 0, 0).toISOString();
  return log(id, iso, iso);
}

describe('Streak Stage 1 — same-day rule (founder-delegated 4 Dec 2026)', () => {
  it('same-day logs count; consecutive days ending today form the streak', () => {
    const s = computeStreak([sameDay('a', 14), sameDay('b', 13), sameDay('c', 12)], NOW);
    assert.strictEqual(s.currentStreak, 3);
    assert.strictEqual(s.todayLogged, true);
    assert.strictEqual(s.longestStreak, 3);
  });

  it('a backdated log does not count and does not extend the streak', () => {
    // Worn on the 13th but only created on the 14th: Journal yes, streak no.
    const backdated = log(
      'back',
      new Date(2026, 11, 13, 12).toISOString(),
      new Date(2026, 11, 14, 12).toISOString(),
    );
    assert.strictEqual(streakCountedDateKey(backdated), null);
    const s = computeStreak([sameDay('a', 14), backdated, sameDay('c', 12)], NOW);
    assert.strictEqual(s.currentStreak, 1); // 13th missing breaks the run
  });

  it('a future-dated log does not count either', () => {
    const future = log(
      'fut',
      new Date(2026, 11, 15, 12).toISOString(),
      new Date(2026, 11, 14, 12).toISOString(),
    );
    assert.strictEqual(streakCountedDateKey(future), null);
  });

  it('legacy logs without created_at are grandfathered by worn_at', () => {
    const legacy = log('old', new Date(2026, 11, 13, 9).toISOString());
    assert.strictEqual(streakCountedDateKey(legacy), '2026-12-13');
    const s = computeStreak([sameDay('a', 14), legacy], NOW);
    assert.strictEqual(s.currentStreak, 2);
  });

  it('date-only worn_at counts by that date when created the same day', () => {
    const dateOnly = log('d', '2026-12-14', new Date(2026, 11, 14, 8).toISOString());
    assert.strictEqual(streakCountedDateKey(dateOnly), '2026-12-14');
  });

  it('streak ending yesterday is still alive; today not yet logged', () => {
    const s = computeStreak([sameDay('a', 13), sameDay('b', 12)], NOW);
    assert.strictEqual(s.currentStreak, 2);
    assert.strictEqual(s.todayLogged, false);
  });

  it('a missed day breaks the streak: last counted day before yesterday = 0', () => {
    const s = computeStreak([sameDay('a', 12), sameDay('b', 11), sameDay('c', 10)], NOW);
    assert.strictEqual(s.currentStreak, 0);
    assert.strictEqual(s.longestStreak, 3); // history still recorded honestly
  });

  it('deleted logs never count', () => {
    const deleted = { ...sameDay('a', 14), deleted_at: new Date(2026, 11, 14, 13).toISOString() };
    const s = computeStreak([deleted, sameDay('b', 13)], NOW);
    assert.strictEqual(s.todayLogged, false);
    assert.strictEqual(s.currentStreak, 1);
  });

  it('multiple logs on one day count once', () => {
    const s = computeStreak([sameDay('a', 14), sameDay('b', 14), sameDay('c', 13)], NOW);
    assert.strictEqual(s.currentStreak, 2);
  });

  it('longest streak is the longest run anywhere in history', () => {
    const logs = [
      sameDay('a', 14),
      sameDay('b', 10), sameDay('c', 9), sameDay('d', 8), sameDay('e', 7), sameDay('f', 6),
    ];
    const s = computeStreak(logs, NOW);
    assert.strictEqual(s.currentStreak, 1);
    assert.strictEqual(s.longestStreak, 5);
  });

  it('last-7-days strip: oldest to today, counted flags, today marked', () => {
    const s = computeStreak([sameDay('a', 14), sameDay('b', 12), sameDay('c', 8)], NOW);
    assert.strictEqual(s.last7Days.length, 7);
    assert.deepStrictEqual(
      s.last7Days.map(d => d.dateKey),
      ['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'],
    );
    assert.deepStrictEqual(
      s.last7Days.map(d => d.counted),
      [true, false, false, false, true, false, true],
    );
    assert.strictEqual(s.last7Days[6].isToday, true);
    assert.strictEqual(s.last7Days.filter(d => d.isToday).length, 1);
  });

  it('empty history: streak 0, longest 0, strip all uncounted', () => {
    const s = computeStreak([], NOW);
    assert.strictEqual(s.currentStreak, 0);
    assert.strictEqual(s.longestStreak, 0);
    assert.strictEqual(s.todayLogged, false);
    assert.ok(s.last7Days.every(d => !d.counted));
  });
});

describe('Invite friends Stage 1 — link parsing and share payload', () => {
  it('builds the personal invite link with @handle', () => {
    assert.strictEqual(buildInviteLink('jafar'), 'https://senstoria.app/?invited_by=@jafar');
  });

  it('parses invited_by with and without @, normalizes case', () => {
    assert.strictEqual(parseInvitedBy('?invited_by=@jafar'), 'jafar');
    assert.strictEqual(parseInvitedBy('?invited_by=jafar'), 'jafar');
    assert.strictEqual(parseInvitedBy('?invited_by=@Jafar_1'), 'jafar_1');
    assert.strictEqual(parseInvitedBy('?utm=x&invited_by=@jafar'), 'jafar');
  });

  it('rejects missing or invalid handles instead of displaying them', () => {
    assert.strictEqual(parseInvitedBy(''), null);
    assert.strictEqual(parseInvitedBy('?invited_by='), null);
    assert.strictEqual(parseInvitedBy('?invited_by=@ab'), null); // too short
    assert.strictEqual(parseInvitedBy('?invited_by=@1abc'), null); // must start with a letter
    assert.strictEqual(parseInvitedBy('?invited_by=@a b c'), null);
    assert.strictEqual(parseInvitedBy('?invited_by=@' + 'a'.repeat(21)), null); // too long
  });

  it('capture persists through onboarding; fresh param wins; clear removes', () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
    };
    assert.strictEqual(captureInvitedBy('?invited_by=@jafar', storage), 'jafar');
    assert.strictEqual(captureInvitedBy('', storage), 'jafar'); // survives navigation
    assert.strictEqual(captureInvitedBy('?invited_by=@sinta', storage), 'sinta'); // latest wins
    assert.strictEqual(readInvitedBy(storage), 'sinta');
    clearInvitedBy(storage);
    assert.strictEqual(readInvitedBy(storage), null);
  });

  it('streak share payload is exactly number + app name + link', () => {
    assert.strictEqual(
      buildStreakShareText(42, 'id'),
      '42 hari berturut-turut memakai parfum\nSenstoria\nhttps://senstoria.app',
    );
    assert.strictEqual(
      buildStreakShareText(1, 'en'),
      '1 day in a row wearing perfume\nSenstoria\nhttps://senstoria.app',
    );
    assert.strictEqual(
      buildStreakShareText(7, 'en'),
      '7 days in a row wearing perfume\nSenstoria\nhttps://senstoria.app',
    );
  });

  it('invite share text carries the personal link', () => {
    assert.strictEqual(
      buildInviteShareText('jafar', 'id'),
      'Aku memakai Senstoria untuk mencatat parfumku. Gabung lewat tautanku: https://senstoria.app/?invited_by=@jafar',
    );
  });

  // Stage 2 (Option B) stat cards: visibility matrix.
  it('stat cards hidden for guests even with a recorded streak', () => {
    assert.deepStrictEqual(streakStatVisibility(false, 5, 9), { showStats: false, showShare: false });
  });

  it('stat cards hidden when signed in but never counted a day', () => {
    assert.deepStrictEqual(streakStatVisibility(true, 0, 0), { showStats: false, showShare: false });
  });

  it('stat cards show current 0 with a recorded longest, without share', () => {
    assert.deepStrictEqual(streakStatVisibility(true, 0, 9), { showStats: true, showShare: false });
  });

  it('stat cards and share icon show while a streak is running', () => {
    assert.deepStrictEqual(streakStatVisibility(true, 3, 9), { showStats: true, showShare: true });
    assert.deepStrictEqual(streakStatVisibility(true, 1, 1), { showStats: true, showShare: true });
  });

  it('stat value carries the unit in both locales, singular included', () => {
    assert.strictEqual(formatStreakDays(0, 'id'), '0 hari');
    assert.strictEqual(formatStreakDays(1, 'id'), '1 hari');
    assert.strictEqual(formatStreakDays(12, 'id'), '12 hari');
    assert.strictEqual(formatStreakDays(0, 'en'), '0 days');
    assert.strictEqual(formatStreakDays(1, 'en'), '1 day');
    assert.strictEqual(formatStreakDays(12, 'en'), '12 days');
  });
});
