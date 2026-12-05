import React from 'react';
import { ExternalLink, ShieldCheck, ShoppingBag } from 'lucide-react';
import { BottomSheetOrModal } from './BottomSheetOrModal.tsx';
import { SeedPerfume } from '../data/seedPerfumes.ts';
import { goUrl } from '../lib/dataLayer.ts';
import { translations, Locale, formatCurrency, formatPriceOrNoData } from '../lib/i18n.ts';

interface BuyOptionsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  perfume: SeedPerfume | null;
  locale: Locale;
  // No Try it First here: this repurchase sheet is only ever opened for an
  // owned perfume (via Buy again on an owned low bottle), and an owned
  // perfume needs no sample try. The waitlist path (Try It First as JOIN
  // WAITLIST via onJoinWaitlist) was removed entirely 5 Dec 2026 with
  // the waitlist feature — this sheet now offers only e-commerce links
  // (+ N12 Add to Bag) in both modes.
  //
  // Tahap 2 (kartu produk gaya Nike): the same sheet is reused for the
  // catalog card's Buy button via variant="catalog". In catalog mode the
  // sheet offers: Buy in E-Commerce (the existing /go links + disclosure,
  // unchanged). Decant SALES are deliberately NOT offered here: decant
  // sales are Stage 2 and open only via metric/legal gates that the
  // founder has not decided yet.
  variant?: 'repurchase' | 'catalog';
  // Fase N12 (gerbang S3): masukkan parfum ini ke Bag (belanja full-size).
  onAddToBag?: (perfume: SeedPerfume) => void;
}

export const BuyOptionsSheet: React.FC<BuyOptionsSheetProps> = ({
  isOpen,
  onClose,
  perfume,
  locale,
  variant = 'repurchase',
  onAddToBag
}) => {
  if (!perfume) return null;

  const isCatalog = variant === 'catalog';

  return (
    <BottomSheetOrModal
      isOpen={isOpen}
      onClose={onClose}
      locale={locale}
      title={isCatalog
        ? translations[locale].buySheet.opsiPembelianKatalog
        : translations[locale].buySheet.opsiPembelianRepurchaseResmi}
      subtitle={`${perfume.brand} — ${perfume.name}`}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {/* Perfume Card Snapshot (repurchase mode only) */}
        {!isCatalog && (
        <div className="bg-surface border border-hairline p-4 space-y-1">
          <div className="flex items-center justify-between text-[12px] font-sans text-secondary">
            <span>{perfume.origin === 'ID' ? translations[locale].buySheet.originTierLocal : translations[locale].buySheet.originTierGlobal}</span>
            {perfume.concentration && <span>{perfume.concentration}</span>}
          </div>
          <h4 className="font-sans text-[18px] font-medium text-ink">{perfume.name}</h4>
          <div className="flex items-baseline justify-between pt-1">
            <span className="text-[12px] text-secondary flex items-center gap-1.5">
              <span>{translations[locale].buySheet.hargaReferensi}</span>
              <span className="px-1.5 py-0.5 bg-surface border border-hairline text-[12px] font-sans">
                {translations[locale].sampleDataBadge}
              </span>
            </span>
            <span className="font-mono tabular-nums text-[14px] font-medium text-ink">
              {formatPriceOrNoData(perfume.reference_price_idr, translations[locale].productDetail.hargaBelumTersedia, locale)}{perfume.reference_price_size_ml != null && perfume.reference_price_size_ml > 0 ? ` (${perfume.reference_price_size_ml} ml)` : ''}
            </span>
          </div>
        </div>
        )}

        {/* Purchase Buttons (Height >= 48px each for mobile ergonomics, exactly ONE filled button) */}
        <div className="space-y-2.5">
          {/* Fase N12 (F1): beli langsung di Senstoria — masukkan ke Bag. */}
          {onAddToBag && (
            <button
              type="button"
              onClick={() => {
                onAddToBag(perfume);
                onClose();
              }}
              className="w-full min-h-[52px] h-[52px] bg-bar hover:bg-ink text-paper px-4 flex items-center justify-between font-bold text-[14px] transition focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus rounded-full cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-paper" />
                <span>{translations[locale].buySheet.addToBag}</span>
              </div>
              <span className="font-mono tabular-nums">
                {formatPriceOrNoData(perfume.reference_price_idr, translations[locale].productDetail.hargaBelumTersedia, locale)}
              </span>
            </button>
          )}

          <p className="text-[12px] font-medium text-ink">
            {isCatalog
              ? translations[locale].buySheet.beliDiEcommerce
              : translations[locale].buySheet.pilihMitraMarketplaceResmi}
          </p>

          <a
            href={goUrl(perfume.id, 'shopee', isCatalog ? 'catalog_buy' : 'repurchase_sheet')}
            target="_blank"
            rel="sponsored nofollow noopener"
            className="w-full min-h-[48px] h-12 bg-bar hover:bg-ink text-paper px-4 flex items-center justify-between font-medium text-[14px] transition focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus rounded-full"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-paper" />
              <span>{translations[locale].buySheet.beliResmiDiShopeeMall}</span>
            </div>
            <ExternalLink className="w-4 h-4 opacity-80" />
          </a>

          <a
            href={goUrl(perfume.id, 'tokopedia', isCatalog ? 'catalog_buy' : 'repurchase_sheet')}
            target="_blank"
            rel="sponsored nofollow noopener"
            className="w-full min-h-[48px] h-12 bg-paper border border-border hover:bg-surface text-ink px-4 flex items-center justify-between font-medium text-[14px] transition focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-bar" />
              <span>{translations[locale].buySheet.beliResmiDiTokopediaOfficial}</span>
            </div>
            <ExternalLink className="w-4 h-4 opacity-80" />
          </a>

        </div>

        {/* Affiliate Disclosure */}
        <div className="pt-2 border-t border-hairline text-[12px] text-secondary leading-relaxed flex items-start gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-secondary shrink-0 mt-0.5" />
          <p>
            {translations[locale].buySheet.kamiBisaMenerimaKomisiJikaKamuMembel}
          </p>
        </div>
      </div>
    </BottomSheetOrModal>
  );
};
