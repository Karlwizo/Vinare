import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ExternalLink,
  Maximize2,
  Plus,
  Star,
} from 'lucide-react';
import {
  AROMA_TAGS,
  RATING_LABELS,
  getSystembolagetProductUrl,
} from '../data/wines';
import { FavoriteList, TastingReview, Wine } from '../types/wine';
import { WineBottleArt } from './WineBottleArt';

interface WineCardProps {
  wine: Wine;
  review: TastingReview;
  lists: FavoriteList[];
  onUpdateReview: (wineId: string, patch: Partial<TastingReview>) => void;
  onToggleWineInList: (listId: string, wineId: string) => void;
  onCreateListWithWine: (listName: string, wineId: string) => void;
  onInspectLabel: (wine: Wine) => void;
}

export function WineCard({
  wine,
  review,
  lists,
  onUpdateReview,
  onToggleWineInList,
  onCreateListWithWine,
  onInspectLabel,
}: WineCardProps) {
  const [listMenuOpen, setListMenuOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [showDetailsInput, setShowDetailsInput] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const savedListsForWine = lists.filter((list) => list.wineIds.includes(wine.id));
  const isSaved = savedListsForWine.length > 0;

  useEffect(() => {
    if (!listMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setListMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [listMenuOpen]);

  const toggleAromaTag = (tag: string) => {
    const exists = review.aromaTags.includes(tag);
    const updated = exists
      ? review.aromaTags.filter((t) => t !== tag)
      : [...review.aromaTags, tag];
    onUpdateReview(wine.id, { aromaTags: updated });
  };

  const handleCreateQuickList = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    onCreateListWithWine(trimmed, wine.id);
    setNewListName('');
  };

  return (
    <article className="flex h-full flex-col rounded-xl border border-[#E7E5E4] bg-white transition-shadow duration-200 hover:shadow-[0_8px_28px_rgba(28,25,23,0.06)]">
      {/* Bottle & Label Photography */}
      <div className="group relative aspect-[3/4] w-full overflow-hidden rounded-t-xl bg-[#F2EFE9]">
        <button
          type="button"
          onClick={() => onInspectLabel(wine)}
          className="block h-full w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#6B1D2F]"
          aria-label={`Förstora etikett för ${wine.name}`}
        >
          <WineBottleArt
            wine={wine}
            className="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
        </button>

        <button
          type="button"
          onClick={() => onInspectLabel(wine)}
          className="absolute right-3 bottom-3 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E7E5E4] bg-white/95 px-2.5 py-1.5 text-xs font-medium text-[#1C1917] shadow-sm backdrop-blur-xs transition-colors duration-150 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F]"
        >
          <Maximize2 className="h-3.5 w-3.5 text-[#57534E]" aria-hidden="true" />
          <span className="whitespace-nowrap">Visa etikett</span>
        </button>
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Clean Unboxed Metadata Line (Zero Pills) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#78716C]">
          <span className="font-mono tabular-nums text-[#57534E]">
            {String(wine.order).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span>{wine.country}</span>
          <span aria-hidden="true">·</span>
          <span>{wine.category}</span>
          <span aria-hidden="true">·</span>
          <span>{wine.grape}</span>
        </div>

        {/* Title, Price & Tasting Hint */}
        <div className="mt-2 flex items-baseline justify-between gap-3">
          <h3 className="font-display text-[26px] leading-[1.15] font-semibold text-[#1C1917]">
            {wine.name}
          </h3>
          {(wine.priceSek !== undefined || review.priceNote) && (
            <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[#1C1917]">
              {review.priceNote || `${wine.priceSek} kr`}
            </span>
          )}
        </div>
        {(wine.region || wine.articleNumber) && (
          <p className="mt-0.5 text-xs text-[#78716C]">
            {[
              wine.region,
              `Serveras ${wine.servingTemp}`,
              (review.articleNumber || wine.articleNumber)
                ? `Nr ${review.articleNumber || wine.articleNumber}`
                : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}
        <p className="mt-2.5 text-sm leading-relaxed text-[#44403C]">
          {wine.tastingHint}
        </p>

        <hr className="my-4 border-[#F0EDE8]" />

        {/* Interactive Rating Row */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#1C1917]">Ditt betyg</span>
            <span className="font-mono text-xs tabular-nums text-[#57534E]">
              {review.rating > 0
                ? `${review.rating}/5 · ${RATING_LABELS[review.rating]}`
                : 'Ej betygsatt'}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1" role="group" aria-label={`Betygsätt ${wine.name}`}>
              {[1, 2, 3, 4, 5].map((star) => {
                const active = review.rating >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() =>
                      onUpdateReview(wine.id, {
                        rating: review.rating === star ? 0 : star,
                      })
                    }
                    aria-label={`${star} av 5 stjärnor`}
                    aria-pressed={active}
                    className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F] ${
                      active
                        ? 'border-[#6B1D2F] bg-[#6B1D2F]/8 text-[#6B1D2F]'
                        : 'border-[#E7E5E4] bg-[#FAF9F6] text-[#A8A29E] hover:border-[#D6D3D1] hover:text-[#57534E]'
                    }`}
                  >
                    <Star
                      className={`h-4 w-4 ${active ? 'fill-[#6B1D2F]' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {review.rating > 0 && (
              <button
                type="button"
                onClick={() => onUpdateReview(wine.id, { rating: 0 })}
                className="cursor-pointer px-2 py-1 text-xs text-[#78716C] transition-colors hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F]"
              >
                Nollställ
              </button>
            )}
          </div>
        </div>

        {/* Interactive Aroma / Character Buttons */}
        <div className="mt-4">
          <span className="block text-xs font-semibold text-[#1C1917]">
            Smakintryck
          </span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {AROMA_TAGS.slice(0, 8).map((tag) => {
              const selected = review.aromaTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleAromaTag(tag)}
                  aria-pressed={selected}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F] ${
                    selected
                      ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                      : 'border-[#E7E5E4] bg-[#FAF9F6] text-[#57534E] hover:border-[#D6D3D1] hover:text-[#1C1917]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Personal Tasting Comment */}
        <div className="mt-4">
          <label
            htmlFor={`comment-${wine.id}`}
            className="flex items-center justify-between text-xs font-semibold text-[#1C1917]"
          >
            <span>Egna kommentarer</span>
            {review.updatedAt && (review.comment || review.rating > 0) && (
              <span className="font-normal text-[#78716C]">Sparad</span>
            )}
          </label>
          <textarea
            id={`comment-${wine.id}`}
            rows={2}
            value={review.comment}
            onChange={(e) => onUpdateReview(wine.id, { comment: e.target.value })}
            placeholder="Hur smakade vinet? Passar till..."
            className="mt-1.5 w-full resize-y rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Optional Systembolaget Price & Article Number Memo */}
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setShowDetailsInput((prev) => !prev)}
            className="cursor-pointer text-xs font-medium text-[#57534E] underline decoration-[#D6D3D1] underline-offset-4 transition-colors hover:text-[#1C1917]"
          >
            {showDetailsInput || review.priceNote || review.articleNumber
              ? 'Dölj eget pris / art.nr'
              : wine.priceSek !== undefined
                ? 'Justera eget pris eller art.nr'
                : 'Anteckna pris eller art.nr från Systembolaget'}
          </button>

          {(showDetailsInput || review.priceNote || review.articleNumber) && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div>
                <label htmlFor={`price-${wine.id}`} className="sr-only">
                  Pris (kr)
                </label>
                <input
                  id={`price-${wine.id}`}
                  type="text"
                  value={review.priceNote}
                  onChange={(e) => onUpdateReview(wine.id, { priceNote: e.target.value })}
                  placeholder="Pris, t.ex. 199 kr"
                  className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#1C1917] placeholder:font-sans placeholder:text-[#A8A29E] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor={`art-${wine.id}`} className="sr-only">
                  Artikelnummer
                </label>
                <input
                  id={`art-${wine.id}`}
                  type="text"
                  value={review.articleNumber}
                  onChange={(e) =>
                    onUpdateReview(wine.id, { articleNumber: e.target.value })
                  }
                  placeholder="Art.nr, t.ex. 70543"
                  className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#1C1917] placeholder:font-sans placeholder:text-[#A8A29E] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions: Save to Favorite List + Systembolaget Search */}
        <div className="mt-auto pt-5">
          <div className="relative flex items-center gap-2.5" ref={menuRef}>
            <button
              type="button"
              onClick={() => setListMenuOpen((prev) => !prev)}
              aria-expanded={listMenuOpen}
              className={`inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F] ${
                isSaved
                  ? 'border-[#6B1D2F] bg-[#6B1D2F]/8 text-[#6B1D2F] hover:bg-[#6B1D2F]/14'
                  : 'border-[#D6D3D1] bg-white text-[#1C1917] hover:border-[#1C1917]'
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 shrink-0 ${isSaved ? 'fill-[#6B1D2F]' : ''}`}
                aria-hidden="true"
              />
              <span className="truncate">
                {isSaved
                  ? `Sparad (${savedListsForWine.length})`
                  : 'Spara i lista'}
              </span>
            </button>

            <a
              href={getSystembolagetProductUrl(wine)}
              target="_blank"
              rel="noopener noreferrer"
              title={
                wine.systembolagetUrl
                  ? `Öppna ${wine.name} direkt på Systembolaget${wine.articleNumber ? ` (Nr ${wine.articleNumber})` : ''}`
                  : `Sök ${wine.name} på Systembolaget`
              }
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1C1917] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#292524] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F]"
            >
              <span>Systembolaget</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>

            {/* List Picker Popover */}
            {listMenuOpen && (
              <div className="absolute bottom-[calc(100%+8px)] left-0 z-20 w-72 rounded-xl border border-[#E7E5E4] bg-white p-3.5 shadow-[0_12px_32px_rgba(28,25,23,0.12)]">
                <p className="text-xs font-semibold text-[#1C1917]">
                  Välj favoritlista för framtida inköp
                </p>
                <div className="mt-2.5 max-h-44 space-y-1 overflow-y-auto">
                  {lists.map((list) => {
                    const checked = list.wineIds.includes(wine.id);
                    return (
                      <button
                        key={list.id}
                        type="button"
                        onClick={() => onToggleWineInList(list.id, wine.id)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          checked
                            ? 'bg-[#6B1D2F]/8 font-semibold text-[#6B1D2F]'
                            : 'text-[#44403C] hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <span className="truncate pr-2">{list.name}</span>
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                              : 'border-[#D6D3D1] bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" aria-hidden="true" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleCreateQuickList}
                  className="mt-2.5 flex items-center gap-1.5 border-t border-[#F0EDE8] pt-2.5"
                >
                  <input
                    type="text"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="Ny lista..."
                    className="min-w-0 flex-1 rounded-md border border-[#E7E5E4] bg-[#FAF9F6] px-2.5 py-1.5 text-xs text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Skapa ny lista och spara vin"
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md bg-[#6B1D2F] text-white transition-colors hover:bg-[#551524]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
