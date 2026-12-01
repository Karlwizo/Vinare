import { useEffect } from 'react';
import { ExternalLink, Star, X } from 'lucide-react';
import { RATING_LABELS, getSystembolagetProductUrl } from '../data/wines';
import { TastingReview, Wine } from '../types/wine';
import { WineBottleArt } from './WineBottleArt';

interface LabelModalProps {
  wine: Wine | null;
  review: TastingReview | null;
  onClose: () => void;
}

export function LabelModal({ wine, review, onClose }: LabelModalProps) {
  useEffect(() => {
    if (!wine) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [wine, onClose]);

  if (!wine) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/65 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="label-modal-title"
    >
      <div
        className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-2xl border border-[#E7E5E4] bg-[#FAF9F6] shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Stäng etikettvy"
          className="absolute top-3 right-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E7E5E4] bg-white/95 text-[#1C1917] shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="aspect-[3/4] w-full bg-[#EFECE6] md:h-full">
          <WineBottleArt wine={wine} />
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C]">
              <span className="font-mono tabular-nums">
                {String(wine.order).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{wine.country}</span>
              <span aria-hidden="true">·</span>
              <span>{wine.category}</span>
            </div>

            <h2
              id="label-modal-title"
              className="mt-2 font-display text-3xl leading-tight font-semibold text-[#1C1917]"
            >
              {wine.name}
            </h2>

            {wine.producer && (
              <p className="mt-1 text-sm text-[#57534E]">
                Producent: {wine.producer}
              </p>
            )}

            <dl className="mt-5 space-y-2.5 border-y border-[#E7E5E4] py-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#78716C]">Druva</dt>
                <dd className="text-right font-medium text-[#1C1917]">{wine.grape}</dd>
              </div>
              {wine.region && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[#78716C]">Ursprung</dt>
                  <dd className="text-right font-medium text-[#1C1917]">{wine.region}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-[#78716C]">Servering</dt>
                <dd className="text-right font-mono tabular-nums text-[#1C1917]">
                  {wine.servingTemp}
                </dd>
              </div>
              {(wine.priceSek !== undefined || review?.priceNote) && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[#78716C]">Pris</dt>
                  <dd className="text-right font-mono font-medium tabular-nums text-[#1C1917]">
                    {review?.priceNote || `${wine.priceSek} kr`}
                  </dd>
                </div>
              )}
              {(wine.articleNumber || review?.articleNumber) && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[#78716C]">Artikelnummer</dt>
                  <dd className="text-right font-mono tabular-nums text-[#1C1917]">
                    {review?.articleNumber || wine.articleNumber}
                  </dd>
                </div>
              )}
            </dl>

            <p className="mt-4 text-sm leading-relaxed text-[#44403C]">
              {wine.tastingHint}
            </p>

            {review && (review.rating > 0 || review.comment) && (
              <div className="mt-5 rounded-xl border border-[#E7E5E4] bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1C1917]">
                    Din anteckning
                  </span>
                  {review.rating > 0 && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-medium tabular-nums text-[#6B1D2F]">
                      <Star className="h-3.5 w-3.5 fill-[#6B1D2F]" aria-hidden="true" />
                      {review.rating}/5 · {RATING_LABELS[review.rating]}
                    </span>
                  )}
                </div>
                {review.comment && (
                  <p className="mt-2 text-sm text-[#44403C]">{review.comment}</p>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <a
              href={getSystembolagetProductUrl(wine)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#6B1D2F] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#551524] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F]"
            >
              <span>Öppna på Systembolaget</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <p className="text-center text-xs text-[#78716C]">
              {wine.systembolagetUrl
                ? 'Öppnar vinets produktsida på Systembolaget för pris och lagersaldo.'
                : 'Öppnar Systembolagets sökfunktion i ny flik.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
