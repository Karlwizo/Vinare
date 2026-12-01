import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { getSystembolagetProductUrl } from '../data/wines';
import { FavoriteList, TastingReview, Wine } from '../types/wine';
import { WineBottleArt } from './WineBottleArt';

interface ListsDrawerProps {
  open: boolean;
  lists: FavoriteList[];
  wines: Wine[];
  reviews: Record<string, TastingReview>;
  onClose: () => void;
  onCreateList: (name: string) => void;
  onDeleteList: (listId: string) => void;
  onRemoveWineFromList: (listId: string, wineId: string) => void;
  onInspectLabel: (wine: Wine) => void;
}

export function ListsDrawer({
  open,
  lists,
  wines,
  reviews,
  onClose,
  onCreateList,
  onDeleteList,
  onRemoveWineFromList,
  onInspectLabel,
}: ListsDrawerProps) {
  const [activeListId, setActiveListId] = useState<string>(lists[0]?.id ?? '');
  const [newListName, setNewListName] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!lists.some((l) => l.id === activeListId) && lists.length > 0) {
      setActiveListId(lists[0].id);
    }
  }, [lists, activeListId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activeList = lists.find((l) => l.id === activeListId) ?? lists[0];
  const winesInList = activeList
    ? activeList.wineIds
        .map((id) => wines.find((w) => w.id === id))
        .filter((w): w is Wine => Boolean(w))
    : [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    onCreateList(trimmed);
    setNewListName('');
  };

  const handleCopyShoppingList = async () => {
    if (!activeList || winesInList.length === 0) return;

    const lines = [
      `${activeList.name} — Inköpslista (Vinkväll)`,
      '',
      ...winesInList.map((wine, index) => {
        const rev = reviews[wine.id];
        const ratingPart = rev?.rating ? `Betyg: ${rev.rating}/5` : 'Ej betygsatt';
        const displayPrice = rev?.priceNote || (wine.priceSek ? `${wine.priceSek} kr` : '');
        const pricePart = displayPrice ? ` · ${displayPrice}` : '';
        const displayArt = rev?.articleNumber || wine.articleNumber || '';
        const artPart = displayArt ? ` · Art.nr ${displayArt}` : '';
        const notePart = rev?.comment ? `\n   Anteckning: ${rev.comment}` : '';
        return `${index + 1}. ${wine.name} (${wine.country}, ${wine.grape})\n   ${ratingPart}${pricePart}${artPart}${notePart}\n   Systembolaget: ${getSystembolagetProductUrl(wine)}`;
      }),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1917]/50 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lists-drawer-title"
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-[#E7E5E4] bg-[#FAF9F6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E7E5E4] bg-white px-6 py-4">
          <div>
            <h2
              id="lists-drawer-title"
              className="font-display text-2xl font-semibold text-[#1C1917]"
            >
              Favoritlistor &amp; inköp
            </h2>
            <p className="text-xs text-[#78716C]">
              Spara viner från provningen och sök priser på Systembolaget.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Stäng favoritlistor"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#E7E5E4] text-[#57534E] transition-colors hover:bg-[#FAF9F6] hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* List Switcher & Create Form */}
        <div className="border-b border-[#E7E5E4] bg-white px-6 py-4">
          <div className="flex flex-wrap gap-1.5">
            {lists.map((list) => {
              const isActive = list.id === activeList?.id;
              return (
                <button
                  key={list.id}
                  type="button"
                  onClick={() => setActiveListId(list.id)}
                  className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                      : 'border-[#E7E5E4] bg-[#FAF9F6] text-[#44403C] hover:border-[#D6D3D1]'
                  }`}
                >
                  <span>{list.name}</span>
                  <span className="font-mono tabular-nums opacity-80">
                    ({list.wineIds.length})
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleCreate} className="mt-3 flex items-center gap-2">
            <input
              type="text"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="Skapa ny lista (t.ex. Nyår, Sommarviner)..."
              className="min-w-0 flex-1 rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-[#D6D3D1] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#1C1917] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ny lista</span>
            </button>
          </form>
        </div>

        {/* Active List Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {activeList && (
            <>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#1C1917]">
                    {activeList.name}
                  </h3>
                  <p className="text-xs text-[#78716C]">
                    <span className="font-mono tabular-nums">{winesInList.length}</span>{' '}
                    {winesInList.length === 1 ? 'sparat vin' : 'sparade viner'}
                  </p>
                </div>

                {lists.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteList(activeList.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-[#78716C] transition-colors hover:bg-[#EFECE6] hover:text-[#991B1B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ta bort lista</span>
                  </button>
                )}
              </div>

              {winesInList.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-[#D6D3D1] bg-white p-8 text-center">
                  <p className="font-display text-xl font-semibold text-[#1C1917]">
                    Inga sparade viner ännu
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#78716C]">
                    Klicka på <span className="font-semibold text-[#1C1917]">Spara i lista</span> på
                    valfritt vinkort för att samla dina favoriter inför nästa besök på
                    Systembolaget.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 space-y-3">
                  {winesInList.map((wine) => {
                    const rev = reviews[wine.id];
                    return (
                      <li
                        key={wine.id}
                        className="flex gap-3.5 rounded-xl border border-[#E7E5E4] bg-white p-3.5"
                      >
                        <button
                          type="button"
                          onClick={() => onInspectLabel(wine)}
                          className="h-24 w-18 shrink-0 cursor-zoom-in overflow-hidden rounded-lg border border-[#E7E5E4] bg-[#F2EFE9]"
                          aria-label={`Visa etikett för ${wine.name}`}
                        >
                          <WineBottleArt wine={wine} compact />
                        </button>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="truncate font-display text-lg font-semibold text-[#1C1917]">
                                {wine.name}
                              </h4>
                              <p className="text-xs text-[#78716C]">
                                {wine.country} · {wine.grape}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveWineFromList(activeList.id, wine.id)}
                              aria-label={`Ta bort ${wine.name} från ${activeList.name}`}
                              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#78716C] transition-colors hover:bg-[#FAF9F6] hover:text-[#1C1917]"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                            {rev?.rating ? (
                              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#6B1D2F]">
                                <Star
                                  className="h-3 w-3 fill-[#6B1D2F]"
                                  aria-hidden="true"
                                />
                                {rev.rating}/5
                              </span>
                            ) : (
                              <span className="text-[#A8A29E]">Ej betygsatt</span>
                            )}
                            {(rev?.priceNote || wine.priceSek !== undefined) && (
                              <span className="font-mono tabular-nums text-[#44403C]">
                                {rev?.priceNote || `${wine.priceSek} kr`}
                              </span>
                            )}
                            {(rev?.articleNumber || wine.articleNumber) && (
                              <span className="font-mono tabular-nums text-[#78716C]">
                                Nr {rev?.articleNumber || wine.articleNumber}
                              </span>
                            )}
                          </div>

                          {rev?.comment && (
                            <p className="mt-1.5 line-clamp-2 text-xs text-[#57534E]">
                              “{rev.comment}”
                            </p>
                          )}

                          <div className="mt-2.5">
                            <a
                              href={getSystembolagetProductUrl(wine)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B1D2F] hover:underline hover:underline-offset-4"
                            >
                              <span>Öppna på Systembolaget</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </div>

        {/* Drawer Footer Actions */}
        <div className="border-t border-[#E7E5E4] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={winesInList.length === 0}
              onClick={handleCopyShoppingList}
              className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#D6D3D1] bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#1C1917] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                  <span>Kopierad till urklipp</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Kopiera inköpslista</span>
                </>
              )}
            </button>

            <a
              href="https://www.systembolaget.se/sok/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#1C1917] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#292524] whitespace-nowrap"
            >
              <span>Systembolaget</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
