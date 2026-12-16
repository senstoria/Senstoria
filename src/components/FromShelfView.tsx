import React, { useEffect, useMemo, useState } from 'react';
import { Check, Plus, Search, Share2, X } from 'lucide-react';
import { fmt, translations, type Locale } from '../lib/i18n.ts';
import type { SeedPerfume } from '../data/seedPerfumes.ts';
import {
  MAX_PICKS,
  buildPicksParam,
  deriveNoteChips,
  matchFromShelf,
  parsePicksParam,
  refineMatches,
  searchPickCandidates,
  sortMatches,
  type GenderFilter,
  type NoteFilter,
  type PyramidTab,
  type ShelfSort,
} from '../lib/fromShelf.ts';
import { FamilyPill, GenderPhotoPill, genderPillLabel } from './PerfumeCardPills.tsx';
import { PerfumeTypePlaceholder } from './PerfumeTypePlaceholder.tsx';

interface FromShelfViewProps {
  locale: Locale;
  /** Katalog publik (hanya published) — sumber match + pencarian. */
  perfumes: SeedPerfume[];
  /** Favorit Lemari pengguna yang ter-resolve ke parfum published.
   *  Kosong untuk tamu / tanpa favorit — seksi quick-add tidak dirender. */
  favoritePerfumes: SeedPerfume[];
  onSelectPerfume: (id: string) => void;
  onGoToTryItFirst: () => void;
  onToast: (message: string) => void;
}

const PYRAMID_TABS: PyramidTab[] = ['all', 'top', 'heart', 'base'];
const GENDER_OPTIONS: GenderFilter[] = ['all', 'feminine', 'masculine', 'unisex'];

/**
 * Dari Lemari Kamu (16 Des 2026, perintah founder) — rekomendasi
 * kemiripan dari parfum yang sudah dicintai. Pola pilih-3 + refine
 * notes dipelajari dari Fragrantica Perfume Finder; versi Senstoria
 * jujur: ukuran katalog disebut apa adanya, setiap match membawa
 * alasan notes bersama, tanpa persen/skor tampil, tanpa harga di
 * kartu (J-12), tanpa sortir popularitas (datanya tidak ada).
 *
 * Pilihan awal dibaca dari ?picks=<id,id,id> (tautan berbagi) dan URL
 * disinkronkan dengan replaceState saat pilihan berubah — pathname
 * tetap /from-your-shelf sehingga efek URL App dan popstate tidak
 * terganggu; Back dari Detail mengembalikan pilihan yang sama.
 */
export const FromShelfView: React.FC<FromShelfViewProps> = ({
  locale,
  perfumes,
  favoritePerfumes,
  onSelectPerfume,
  onGoToTryItFirst,
  onToast,
}) => {
  const t = translations[locale].fromShelfView;
  const [pickIds, setPickIds] = useState<string[]>(() => {
    try {
      return parsePicksParam(window.location.search, perfumes);
    } catch {
      return [];
    }
  });
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<PyramidTab>('all');
  const [noteFilters, setNoteFilters] = useState<NoteFilter[]>([]);
  const [gender, setGender] = useState<GenderFilter>('all');
  const [sort, setSort] = useState<ShelfSort>('match');

  const picks = useMemo(
    () => pickIds
      .map(id => perfumes.find(p => p.id === id))
      .filter((p): p is SeedPerfume => Boolean(p)),
    [pickIds, perfumes],
  );
  const pickIdSet = useMemo(() => new Set(pickIds), [pickIds]);
  const full = pickIds.length >= MAX_PICKS;

  // Sinkronkan ?picks= tanpa entri history baru (replaceState) — hanya
  // saat memang berada di rute ini.
  useEffect(() => {
    try {
      if (window.location.pathname !== '/from-your-shelf') return;
      const param = buildPicksParam(pickIds);
      const next = param ? `/from-your-shelf?picks=${param}` : '/from-your-shelf';
      if (`${window.location.pathname}${window.location.search}` !== next) {
        window.history.replaceState(null, '', next);
      }
    } catch {
      /* non-DOM: abaikan */
    }
  }, [pickIds]);

  const matches = useMemo(() => matchFromShelf(picks, perfumes), [picks, perfumes]);
  // Chips diturunkan dari match setelah saringan gender (sumbu terpisah):
  // angka pada chip = jumlah hasil (dalam gender terpilih) yang memuat
  // note itu — prediktif dan jujur.
  const genderScoped = useMemo(
    () => refineMatches(matches, [], gender),
    [matches, gender],
  );
  const chips = useMemo(() => deriveNoteChips(genderScoped, tab), [genderScoped, tab]);
  const refined = useMemo(
    () => sortMatches(refineMatches(matches, noteFilters, gender), sort),
    [matches, noteFilters, gender, sort],
  );

  const quickAdd = favoritePerfumes.filter(p => !pickIdSet.has(p.id));
  const searchResults = useMemo(
    () => searchPickCandidates(query, perfumes, pickIdSet),
    [query, perfumes, pickIdSet],
  );

  const addPick = (id: string) => {
    setPickIds(prev => (prev.length >= MAX_PICKS || prev.includes(id) ? prev : [...prev, id]));
    setQuery('');
  };
  const removePick = (id: string) => setPickIds(prev => prev.filter(p => p !== id));

  const toggleNoteFilter = (filter: NoteFilter) => {
    setNoteFilters(prev => {
      const exists = prev.some(f => f.key === filter.key && f.tier === filter.tier);
      return exists
        ? prev.filter(f => !(f.key === filter.key && f.tier === filter.tier))
        : [...prev, filter];
    });
  };
  const isFilterActive = (filter: NoteFilter) =>
    noteFilters.some(f => f.key === filter.key && f.tier === filter.tier);
  const filtersActive = noteFilters.length > 0 || gender !== 'all';
  const clearFilters = () => {
    setNoteFilters([]);
    setGender('all');
  };

  const sharePicks = async () => {
    const url = `${window.location.origin}/from-your-shelf?picks=${buildPicksParam(pickIds)}`;
    try {
      await navigator.clipboard.writeText(url);
      onToast(t.shareCopied);
    } catch {
      onToast(t.shareFailed);
    }
  };

  const progressCopy = [t.progressNone, t.progressOne, t.progressTwo, t.progressThree][pickIds.length];
  const tabLabel = (value: PyramidTab) =>
    value === 'all' ? t.tabAll : value === 'top' ? t.tabTop : value === 'heart' ? t.tabHeart : t.tabBase;
  const genderLabel = (value: GenderFilter) =>
    value === 'all' ? t.genderAll : genderPillLabel(value, locale) ?? value;

  // Penyebab empty-state saringan, dibuktikan dengan menjalankan tiap
  // sumbu sendiri — bukan ditebak dari filter yang aktif.
  const emptyFilteredCopy = () => {
    const notesOnly = refineMatches(matches, noteFilters, 'all').length;
    const genderOnly = refineMatches(matches, [], gender).length;
    if (notesOnly === 0 && genderOnly === 0) return t.emptyFilteredBoth;
    if (notesOnly === 0) return t.emptyFilteredNotes;
    if (genderOnly === 0) return t.emptyFilteredGender;
    return t.emptyFilteredBoth;
  };

  const segmentedButton = (active: boolean) =>
    `min-h-11 rounded-full border px-4 text-sm font-semibold transition focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus cursor-pointer ${
      active
        ? 'border-ink bg-ink text-paper'
        : 'border-hairline bg-card text-ink hover:bg-gray-100'
    }`;

  return (
    <div data-testid="from-shelf-screen" className="mx-auto w-full max-w-4xl space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl leading-9 font-extrabold tracking-tight text-ink">
          {t.title}
        </h1>
        <p className="text-sm leading-5 text-secondary">{fmt(t.intro, perfumes.length)}</p>
      </div>

      {/* Slot pilihan 1–3 + dorongan progresif */}
      <section aria-label={t.title} className="space-y-3">
        <ol className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map(index => {
            const pick = picks[index];
            return (
              <li
                key={index}
                data-testid={`from-shelf-slot-${index + 1}`}
                className="relative overflow-hidden rounded-photo border border-hairline bg-card"
              >
                {pick ? (
                  <>
                    <span className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-paper">
                      {pick.image_url ? (
                        <img
                          src={pick.image_url}
                          alt={`${pick.brand} ${pick.name}`}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <PerfumeTypePlaceholder brand={pick.brand} name={pick.name} />
                      )}
                    </span>
                    <span className="block space-y-0.5 px-3 py-2">
                      <span className="block truncate text-sm leading-5 font-bold text-ink">{pick.name}</span>
                      <span className="block truncate text-xs leading-4 text-secondary">{pick.brand}</span>
                    </span>
                    <button
                      type="button"
                      aria-label={fmt(t.removePick, pick.name)}
                      onClick={() => removePick(pick.id)}
                      className="absolute top-1 right-1 flex min-h-11 min-w-11 items-center justify-center rounded-full bg-paper/90 text-ink transition hover:bg-gray-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <span className="flex aspect-square w-full flex-col items-center justify-center gap-1 px-2 text-center">
                    <span className="font-display text-2xl leading-8 font-extrabold text-secondary">{index + 1}</span>
                    <span className="text-xs leading-4 text-secondary">{t.slotEmpty}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <p className="text-sm leading-5 text-secondary" aria-live="polite">{progressCopy}</p>
        {pickIds.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={sharePicks}
              className="flex min-h-11 items-center gap-2 rounded-full border border-hairline bg-card px-4 text-sm font-semibold text-ink transition hover:bg-gray-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus cursor-pointer"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              {t.share}
            </button>
            <button
              type="button"
              onClick={() => setPickIds([])}
              className="min-h-11 rounded-full border border-hairline bg-card px-4 text-sm font-semibold text-ink transition hover:bg-gray-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus cursor-pointer"
            >
              {t.clearPicks}
            </button>
          </div>
        )}
      </section>

      {/* Sumber pilihan: favorit Lemari + pencarian katalog */}
      {!full && (
        <section className="space-y-4">
          {quickAdd.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm leading-5 font-bold text-ink">{t.fromLemariHeading}</h2>
              <ul className="flex flex-wrap gap-2">
                {quickAdd.map(perfume => (
                  <li key={perfume.id}>
                    <button
                      type="button"
                      data-testid={`from-shelf-quickadd-${perfume.id}`}
                      onClick={() => addPick(perfume.id)}
                      className="flex min-h-11 items-center gap-1.5 rounded-full border border-hairline bg-card px-4 text-sm font-semibold text-ink transition hover:bg-gray-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      {perfume.brand} {perfume.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="relative space-y-2">
            <label htmlFor="from-shelf-search" className="block text-sm leading-5 font-bold text-ink">
              {t.searchLabel}
            </label>
            <span className="relative block">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-secondary"
                aria-hidden="true"
              />
              <input
                id="from-shelf-search"
                data-testid="from-shelf-search"
                type="search"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder={t.searchPlaceholder}
                autoComplete="off"
                className="min-h-11 w-full rounded-full border border-hairline bg-card pr-4 pl-11 text-sm text-ink placeholder:text-secondary focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus"
              />
            </span>
            {query.trim() !== '' && (
              searchResults.length > 0 ? (
                <ul
                  data-testid="from-shelf-search-results"
                  className="absolute right-0 left-0 z-20 mt-2 overflow-hidden rounded-photo border border-hairline bg-card"
                >
                  {searchResults.map(perfume => (
                    <li key={perfume.id}>
                      <button
                        type="button"
                        data-testid={`from-shelf-search-option-${perfume.id}`}
                        onClick={() => addPick(perfume.id)}
                        className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2 text-left transition hover:bg-gray-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus cursor-pointer"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm leading-5 font-bold text-ink">{perfume.name}</span>
                          <span className="block truncate text-xs leading-4 text-secondary">{perfume.brand}</span>
                        </span>
                        {genderPillLabel(perfume.gender_label, locale) && (
                          <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold leading-4 text-ink">
                            {genderPillLabel(perfume.gender_label, locale)}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm leading-5 text-secondary">{t.searchNoResults}</p>
              )
            )}
          </div>
        </section>
      )}

      {/* Hasil + refine */}
      {pickIds.length === 0 ? (
        <section className="space-y-2 rounded-photo border border-hairline bg-card px-5 py-6">
          <h2 className="text-base leading-6 font-bold text-ink">{t.emptyNoPicksTitle}</h2>
          <p className="text-sm leading-5 text-secondary">{t.emptyNoPicksBody}</p>
        </section>
      ) : matches.length === 0 ? (
        <section className="space-y-3 rounded-photo border border-hairline bg-card px-5 py-6">
          <h2 className="text-base leading-6 font-bold text-ink">{t.emptyNoMatchesTitle}</h2>
          <p className="text-sm leading-5 text-secondary">{t.emptyNoMatchesBody}</p>
          <button
            type="button"
            onClick={onGoToTryItFirst}
            className="min-h-11 rounded-full border border-hairline bg-card px-4 text-sm font-semibold text-ink transition hover:bg-gray-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus cursor-pointer"
          >
            {t.emptyNoMatchesCta}
          </button>
        </section>
      ) : (
        <section className="space-y-4">
          <div className="space-y-3 rounded-photo border border-hairline bg-card px-4 py-4">
            <h2 className="text-sm leading-5 font-bold text-ink">{t.refineHeading}</h2>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t.refineHeading}>
              {PYRAMID_TABS.map(value => (
                <button
                  key={value}
                  type="button"
                  data-testid={`from-shelf-tab-${value}`}
                  aria-pressed={tab === value}
                  onClick={() => setTab(value)}
                  className={segmentedButton(tab === value)}
                >
                  {tabLabel(value)}
                </button>
              ))}
            </div>
            {chips.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {chips.map(chip => {
                  const filter: NoteFilter = { key: chip.key, tier: chip.tier };
                  const active = isFilterActive(filter);
                  return (
                    <li key={`${chip.tier}-${chip.key}`}>
                      <button
                        type="button"
                        data-testid={`from-shelf-chip-${chip.tier}-${chip.key}`}
                        aria-pressed={active}
                        onClick={() => toggleNoteFilter(filter)}
                        className={segmentedButton(active)}
                      >
                        <span className="flex items-center gap-1.5">
                          {active && <Check className="h-4 w-4" aria-hidden="true" />}
                          {chip.note}
                          <span className={active ? 'text-paper/80' : 'text-secondary'}>{chip.count}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="flex flex-wrap items-center gap-2">
              {GENDER_OPTIONS.map(value => (
                <button
                  key={value}
                  type="button"
                  data-testid={`from-shelf-gender-${value}`}
                  aria-pressed={gender === value}
                  onClick={() => setGender(value)}
                  className={segmentedButton(gender === value)}
                >
                  {genderLabel(value)}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm leading-5 font-semibold text-secondary">{t.sortLabel}</span>
              {(['match', 'name'] as ShelfSort[]).map(value => (
                <button
                  key={value}
                  type="button"
                  data-testid={`from-shelf-sort-${value}`}
                  aria-pressed={sort === value}
                  onClick={() => setSort(value)}
                  className={segmentedButton(sort === value)}
                >
                  {value === 'match' ? t.sortMatch : t.sortName}
                </button>
              ))}
              {filtersActive && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="min-h-11 rounded-full px-4 text-sm font-semibold text-ink underline transition hover:bg-gray-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus cursor-pointer"
                >
                  {t.clearFilters}
                </button>
              )}
            </div>
            {noteFilters.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {noteFilters.map(filter => {
                  const chip = deriveNoteChips(genderScoped, filter.tier)
                    .find(c => c.key === filter.key);
                  const label = chip?.note ?? filter.key;
                  return (
                    <li key={`active-${filter.tier}-${filter.key}`}>
                      <button
                        type="button"
                        aria-label={fmt(t.removeFilter, label)}
                        onClick={() => toggleNoteFilter(filter)}
                        className="flex min-h-11 items-center gap-1.5 rounded-full border border-ink bg-ink px-4 text-sm font-semibold text-paper transition focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus cursor-pointer"
                      >
                        {label}
                        {filter.tier !== 'all' && <span className="text-paper/80">({tabLabel(filter.tier)})</span>}
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="space-y-1">
            <h2 className="text-base leading-6 font-bold text-ink">{t.resultsHeading}</h2>
            <p className="text-sm leading-5 text-secondary" aria-live="polite">
              {fmt(refined.length === 1 ? t.resultsCountOne : t.resultsCountMany, refined.length)}
            </p>
          </div>

          {refined.length === 0 ? (
            <section className="space-y-3 rounded-photo border border-hairline bg-card px-5 py-6">
              <p className="text-sm leading-5 text-secondary">{emptyFilteredCopy()}</p>
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-11 rounded-full border border-hairline bg-card px-4 text-sm font-semibold text-ink transition hover:bg-gray-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus cursor-pointer"
              >
                {t.clearFilters}
              </button>
            </section>
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {refined.map(match => (
                <li key={match.perfume.id}>
                  <button
                    type="button"
                    data-testid={`from-shelf-result-${match.perfume.id}`}
                    aria-label={`${match.perfume.brand} ${match.perfume.name}`}
                    onClick={() => onSelectPerfume(match.perfume.id)}
                    className="block w-full cursor-pointer rounded-photo text-left focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <span className="relative isolate flex aspect-square w-full items-center justify-center overflow-hidden rounded-photo bg-paper">
                      {match.perfume.image_url ? (
                        <img
                          src={match.perfume.image_url}
                          alt={`${match.perfume.brand} ${match.perfume.name}`}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <PerfumeTypePlaceholder brand={match.perfume.brand} name={match.perfume.name} />
                      )}
                      <GenderPhotoPill genderLabel={match.perfume.gender_label} locale={locale} />
                    </span>
                    <span className="block space-y-1 pt-2">
                      <span className="block truncate text-sm leading-5 text-secondary">{match.perfume.brand}</span>
                      <span className="block text-base leading-6 font-bold text-ink">{match.perfume.name}</span>
                      {match.perfume.primary_family && (
                        <span className="block pt-0.5">
                          <FamilyPill primaryFamily={match.perfume.primary_family} />
                        </span>
                      )}
                      {match.reasons.length > 0 && (
                        <span className="block pt-1 text-xs leading-4 text-secondary">
                          {t.reasonsLabel}: {match.reasons
                            .map(r => `${r.note} (${tabLabel(r.tier)})`)
                            .join(', ')}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
};
