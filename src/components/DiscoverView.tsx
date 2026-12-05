import React from 'react';
import { MessageCircle, Sparkles, Droplet, Heart, ChevronRight, type LucideIcon } from 'lucide-react';
import { translations, type Locale } from '../lib/i18n.ts';
import { DISCOVER_CARDS, type DiscoverCardId } from '../lib/discoverNav.ts';

interface DiscoverViewProps {
  locale: Locale;
  onOpenCard: (view: DiscoverCardId) => void;
}

/**
 * Discover (Des 2026) — hub penemuan aroma, tab ke-4 menggantikan Katalog.
 *
 * Empat kartu saja, masing-masing membuka layar yang sudah ada (tidak ada
 * layar baru di balik kartu): Tanya Kurator (pemandu ke Finder — BUKAN
 * chat LLM live, lihat copy jujur di bawah), Scent Finder, Try it First,
 * Wishlist. Tanpa harga, tanpa angka tanpa sumber, tanpa dark mode.
 * Gaya Arah G: ground putih, ink, kartu radius foto 22px, sentuh 44px
 * (ikon 44px + padding), press 0.97 (N11).
 */
export const DiscoverView: React.FC<DiscoverViewProps> = ({ locale, onOpenCard }) => {
  const t = translations[locale].discoverView;
  const content: Record<DiscoverCardId, { icon: LucideIcon; title: string; body: string }> = {
    curator: { icon: MessageCircle, title: t.curatorTitle, body: t.curatorBody },
    finder: { icon: Sparkles, title: t.finderTitle, body: t.finderBody },
    tryItFirst: { icon: Droplet, title: t.tryItFirstTitle, body: t.tryItFirstBody },
    wishlist: { icon: Heart, title: t.wishlistTitle, body: t.wishlistBody },
  };
  // Urutan kartu dikunci DISCOVER_CARDS (discoverNav.ts).
  const ordered = DISCOVER_CARDS.map(def => ({ ...def, ...content[def.id] }));

  return (
    <div data-testid="discover-screen" className="space-y-6">
      <div className="space-y-2 px-1">
        <h1 className="font-display text-[28px] leading-[32px] font-extrabold tracking-[-0.025em] text-ink">
          {t.title}
        </h1>
        <p className="text-[14px] leading-[20px] text-secondary">{t.intro}</p>
      </div>

      <ul className="space-y-3">
        {ordered.map(card => {
          const Icon = card.icon;
          return (
            <li key={card.id}>
              <button
                type="button"
                data-testid={`discover-card-${card.id}`}
                onClick={() => onOpenCard(card.view)}
                aria-label={card.title}
                className="w-full flex items-center gap-4 rounded-photo border border-hairline bg-card px-4 py-4 text-left transition hover:border-ink active:scale-[0.97] cursor-pointer"
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100"
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5 text-ink" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base leading-[22px] font-bold text-ink">
                    {card.title}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-[18px] text-secondary">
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
