import React from 'react';
import { MessageCircle, Sparkles, Droplet, Heart, BookHeart, ChevronRight, type LucideIcon } from 'lucide-react';
import { translations, type Locale } from '../lib/i18n.ts';
import { DISCOVER_CARDS, type DiscoverCardId } from '../lib/discoverNav.ts';

interface DiscoverViewProps {
  locale: Locale;
  onOpenCard: (view: DiscoverCardId) => void;
}

/**
 * Discover (Des 2026) — hub penemuan aroma, tab ke-4 menggantikan Katalog.
 *
 * Arah A "Finder dulu" (disetujui founder 5 Des 2026): h1 + intro satu
 * baris → kartu hero Scent Finder (tipografi saja, tanpa foto/radar —
 * penekanan lewat skala dan urutan, bukan hue, tanpa warna baru) →
 * sub-judul polos "Jalan lain" → baris ringkas mengikuti DISCOVER_CARDS
 * (16 Des 2026: Dari Lemari Kamu pertama, lalu Kurator, Coba Dulu,
 * Wishlist). Tanpa harga, tanpa angka tanpa sumber, tanpa
 * dark mode. Gaya Arah G: ground putih, ink, kartu radius foto 22px,
 * sentuh 44px (ikon 44px + padding), press 0.97 (N11), datar tanpa
 * bayangan. Hover terlihat (bg-gray-100 — hover border-ink lama adalah
 * no-op karena border default sudah hitam penuh); focus memakai ring
 * token app; tanpa label aria supaya isi tombol menjadi nama aksesibel.
 */
export const DiscoverView: React.FC<DiscoverViewProps> = ({ locale, onOpenCard }) => {
  const t = translations[locale].discoverView;
  const content: Record<DiscoverCardId, { icon: LucideIcon; title: string; body: string }> = {
    curator: { icon: MessageCircle, title: t.curatorTitle, body: t.curatorBody },
    finder: { icon: Sparkles, title: t.finderTitle, body: t.finderBody },
    fromShelf: { icon: BookHeart, title: t.fromShelfTitle, body: t.fromShelfBody },
    tryItFirst: { icon: Droplet, title: t.tryItFirstTitle, body: t.tryItFirstBody },
    wishlist: { icon: Heart, title: t.wishlistTitle, body: t.wishlistBody },
  };
  // Urutan kartu dikunci DISCOVER_CARDS (discoverNav.ts): Finder dulu.
  // Hero selalu Finder; sisanya mengikuti urutan DISCOVER_CARDS.
  const ordered = DISCOVER_CARDS.map(def => ({ ...def, ...content[def.id] }));
  const hero = { id: 'finder' as DiscoverCardId, view: 'finder' as DiscoverCardId, route: '/finder', ...content.finder };
  const rest = ordered.filter(card => card.id !== 'finder');
  const HeroIcon = hero.icon;

  return (
    <div data-testid="discover-screen" className="mx-auto w-full max-w-2xl space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-[28px] leading-[32px] font-extrabold tracking-[-0.02em] text-ink">
          {t.title}
        </h1>
        <p className="text-[14px] leading-[20px] text-secondary">{t.intro}</p>
      </div>

      {/* Kartu hero: Scent Finder — satu aksi utama per layar. */}
      <button
        type="button"
        data-testid="discover-card-finder"
        onClick={() => onOpenCard(hero.view)}
        className="w-full flex items-center gap-4 rounded-photo border border-hairline bg-card px-5 py-6 text-left transition hover:bg-gray-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus active:scale-[0.97] cursor-pointer"
      >
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-gray-100"
          aria-hidden="true"
        >
          <HeroIcon className="h-5 w-5 text-ink" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[20px] leading-[26px] font-bold text-ink">
            {hero.title}
          </span>
          <span className="mt-1 block text-[13px] leading-[20px] text-secondary">
            {hero.body}
          </span>
          <span className="mt-2 flex items-center gap-1 text-[14px] leading-[20px] font-semibold text-ink">
            {t.heroCta}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </span>
      </button>

      <h2 className="text-[14px] leading-[20px] font-bold text-ink">
        {t.otherWaysHeading}
      </h2>

      <ul className="space-y-3">
        {rest.map(card => {
          const Icon = card.icon;
          return (
            <li key={card.id}>
              <button
                type="button"
                data-testid={`discover-card-${card.id}`}
                onClick={() => onOpenCard(card.view)}
                className="w-full flex items-center gap-4 rounded-photo border border-hairline bg-card px-4 py-4 text-left transition hover:bg-gray-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus active:scale-[0.97] cursor-pointer"
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-gray-100"
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5 text-ink" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base leading-[22px] font-bold text-ink">
                    {card.title}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-[20px] text-secondary">
                    {card.body}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
