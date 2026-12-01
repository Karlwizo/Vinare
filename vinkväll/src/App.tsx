import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  Plus,
  RotateCcw,
  Search,
  Star,
} from 'lucide-react';
import { AddWineModal } from './components/AddWineModal';
import { Header } from './components/Header';
import { LabelModal } from './components/LabelModal';
import { ListsDrawer } from './components/ListsDrawer';
import { WineBottleArt } from './components/WineBottleArt';
import { WineCard } from './components/WineCard';
import {
  INITIAL_LISTS,
  INITIAL_WINES,
  RATING_LABELS,
  getSystembolagetProductUrl,
} from './data/wines';
import { FavoriteList, TastingReview, Wine, WineCategory } from './types/wine';

const STORAGE_KEYS = {
  wines: 'vinkvall_wines_v1',
  reviews: 'vinkvall_reviews_v1',
  lists: 'vinkvall_lists_v1',
};

const EMPTY_REVIEW: TastingReview = {
  rating: 0,
  comment: '',
  aromaTags: [],
  priceNote: '',
  articleNumber: '',
  updatedAt: '',
};

type CategoryFilter = 'Alla' | WineCategory;
type SortOption = 'order' | 'rating' | 'ratedOnly' | 'country';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadWinesWithBuiltInSync(): Wine[] {
  const stored = loadFromStorage<Wine[]>(STORAGE_KEYS.wines, INITIAL_WINES);
  const customWines = stored.filter((w) => w.isCustom);
  return [...INITIAL_WINES, ...customWines];
}

export default function App() {
  const [wines, setWines] = useState<Wine[]>(loadWinesWithBuiltInSync);
  const [reviews, setReviews] = useState<Record<string, TastingReview>>(() =>
    loadFromStorage<Record<string, TastingReview>>(STORAGE_KEYS.reviews, {})
  );
  const [lists, setLists] = useState<FavoriteList[]>(() =>
    loadFromStorage<FavoriteList[]>(STORAGE_KEYS.lists, INITIAL_LISTS)
  );

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('Alla');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('order');

  const [listsOpen, setListsOpen] = useState(false);
  const [addWineOpen, setAddWineOpen] = useState(false);
  const [inspectedWine, setInspectedWine] = useState<Wine | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.wines, JSON.stringify(wines));
    } catch {
      // Ignore storage quota errors
    }
  }, [wines]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lists, JSON.stringify(lists));
    } catch {
      // Ignore storage quota errors
    }
  }, [lists]);

  const handleUpdateReview = (wineId: string, patch: Partial<TastingReview>) => {
    setReviews((prev) => {
      const current = prev[wineId] ?? EMPTY_REVIEW;
      return {
        ...prev,
        [wineId]: {
          ...current,
          ...patch,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleToggleWineInList = (listId: string, wineId: string) => {
    setLists((prev) =>
      prev.map((list) => {
        if (list.id !== listId) return list;
        const exists = list.wineIds.includes(wineId);
        return {
          ...list,
          wineIds: exists
            ? list.wineIds.filter((id) => id !== wineId)
            : [...list.wineIds, wineId],
        };
      })
    );
  };

  const handleCreateList = (name: string, initialWineId?: string) => {
    const newList: FavoriteList = {
      id: `list-${Date.now()}`,
      name,
      wineIds: initialWineId ? [initialWineId] : [],
      createdAt: new Date().toISOString(),
    };
    setLists((prev) => [...prev, newList]);
  };

  const handleDeleteList = (listId: string) => {
    setLists((prev) => (prev.length <= 1 ? prev : prev.filter((l) => l.id !== listId)));
  };

  const handleAddWine = (newWine: Wine) => {
    setWines((prev) => [...prev, newWine]);
  };

  const handleResetSession = () => {
    setWines(INITIAL_WINES);
    setReviews({});
    setLists(INITIAL_LISTS);
    setCategoryFilter('Alla');
    setSearchQuery('');
    setSortBy('order');
    setConfirmReset(false);
  };

  const totalUniqueSavedCount = useMemo(() => {
    const unique = new Set<string>();
    lists.forEach((l) => l.wineIds.forEach((id) => unique.add(id)));
    return unique.size;
  }, [lists]);

  const ratedWines = useMemo(() => {
    return wines
      .map((wine) => ({
        wine,
        review: reviews[wine.id] ?? EMPTY_REVIEW,
      }))
      .filter((item) => item.review.rating > 0)
      .sort((a, b) => b.review.rating - a.review.rating || a.wine.order - b.wine.order);
  }, [wines, reviews]);

  const filteredWines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = wines.filter((wine) => {
      if (categoryFilter !== 'Alla' && wine.category !== categoryFilter) {
        return false;
      }
      if (sortBy === 'ratedOnly' && !(reviews[wine.id]?.rating > 0)) {
        return false;
      }
      if (!q) return true;
      return (
        wine.name.toLowerCase().includes(q) ||
        wine.country.toLowerCase().includes(q) ||
        wine.grape.toLowerCase().includes(q) ||
        (wine.region?.toLowerCase().includes(q) ?? false)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rating' || sortBy === 'ratedOnly') {
        const ra = reviews[a.id]?.rating ?? 0;
        const rb = reviews[b.id]?.rating ?? 0;
        return rb - ra || a.order - b.order;
      }
      if (sortBy === 'country') {
        return a.country.localeCompare(b.country, 'sv') || a.order - b.order;
      }
      return a.order - b.order;
    });
  }, [wines, categoryFilter, searchQuery, sortBy, reviews]);

  const categoryCounts = useMemo(() => {
    return {
      Alla: wines.length,
      Mousserande: wines.filter((w) => w.category === 'Mousserande').length,
      'Vitt vin': wines.filter((w) => w.category === 'Vitt vin').length,
      'Rött vin': wines.filter((w) => w.category === 'Rött vin').length,
    };
  }, [wines]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917]">
      <Header
        totalSavedCount={totalUniqueSavedCount}
        onOpenLists={() => setListsOpen(true)}
        onOpenAddWine={() => setAddWineOpen(true)}
      />

      <main className="mx-auto max-w-[1200px] px-4 pt-8 pb-16 sm:px-6 lg:pt-12">
        {/* Editorial Intro */}
        <section className="border-b border-[#E7E5E4] pb-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#6B1D2F]">
                Vinprovning &amp; smakanteckningar
              </p>
              <h1 className="mt-2 font-display text-4xl leading-[1.08] font-semibold tracking-tight text-[#1C1917] sm:text-5xl">
                Kvällens urval av viner
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#57534E]">
                Scrolla igenom flaskorna, känn igen etiketterna och anteckna betyg
                och smakintryck under provningen. Spara favoriterna i egna
                inköpslistor och sök aktuella priser på Systembolaget.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setAddWineOpen(true)}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#D6D3D1] bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#1C1917] whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lägg till vin</span>
              </button>
              <button
                type="button"
                onClick={() => setListsOpen(true)}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#D6D3D1] bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#1C1917] whitespace-nowrap"
              >
                <Bookmark className="h-3.5 w-3.5 text-[#6B1D2F]" aria-hidden="true" />
                <span>Öppna favoritlistor</span>
              </button>
            </div>
          </div>

          {/* Clean 4-column Session Summary Strip */}
          <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-[#E7E5E4] pt-6 sm:grid-cols-4 sm:gap-6">
            <div>
              <dt className="text-xs text-[#78716C]">Viner i provningen</dt>
              <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#1C1917]">
                {wines.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#78716C]">Betygsatta av dig</dt>
              <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#1C1917]">
                {ratedWines.length} / {wines.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#78716C]">Sparade i listor</dt>
              <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#6B1D2F]">
                {totalUniqueSavedCount}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#78716C]">Pris &amp; lagersaldo</dt>
              <dd className="mt-1">
                <a
                  href="https://www.systembolaget.se/sok/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1917] underline decoration-[#D6D3D1] underline-offset-4 transition-colors hover:text-[#6B1D2F] hover:decoration-[#6B1D2F]"
                >
                  <span>Systembolaget</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </dd>
            </div>
          </dl>
        </section>

        {/* Filter & Search Toolbar */}
        <section
          id="urval"
          className="scroll-mt-20 pt-8"
          aria-label="Filtrera och sortera kvällens viner"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Interactive Segmented Category Tabs */}
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E7E5E4] bg-white p-1">
              {(['Alla', 'Mousserande', 'Vitt vin', 'Rött vin'] as CategoryFilter[]).map(
                (cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#1C1917] text-white'
                          : 'text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#1C1917]'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className="font-mono tabular-nums opacity-75">
                        {categoryCounts[cat]}
                      </span>
                    </button>
                  );
                }
              )}
            </div>

            {/* Search & Sort Controls */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78716C]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Sök vin, land eller druva..."
                  aria-label="Sök bland viner"
                  className="min-h-[42px] w-full rounded-xl border border-[#E7E5E4] bg-white pr-3.5 pl-9 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#6B1D2F] focus:outline-none sm:w-64"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sortera viner"
                className="min-h-[42px] cursor-pointer rounded-xl border border-[#E7E5E4] bg-white px-3.5 text-xs font-semibold text-[#1C1917] focus:border-[#6B1D2F] focus:outline-none"
              >
                <option value="order">Serveringsordning</option>
                <option value="rating">Högsta betyg först</option>
                <option value="ratedOnly">Endast betygsatta</option>
                <option value="country">Land A–Ö</option>
              </select>
            </div>
          </div>

          {/* Wine Grid */}
          {filteredWines.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[#E7E5E4] bg-white p-10 text-center">
              <p className="font-display text-2xl font-semibold text-[#1C1917]">
                Inga viner matchar filtret
              </p>
              <p className="mt-1.5 text-sm text-[#78716C]">
                Prova att rensa sökningen eller visa alla vintyper i provningen.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('Alla');
                  setSearchQuery('');
                  setSortBy('order');
                }}
                className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center rounded-lg bg-[#1C1917] px-4 py-2 text-xs font-semibold text-white hover:bg-[#292524]"
              >
                Visa alla viner
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
              {filteredWines.map((wine) => (
                <WineCard
                  key={wine.id}
                  wine={wine}
                  review={reviews[wine.id] ?? EMPTY_REVIEW}
                  lists={lists}
                  onUpdateReview={handleUpdateReview}
                  onToggleWineInList={handleToggleWineInList}
                  onCreateListWithWine={(name, wId) => handleCreateList(name, wId)}
                  onInspectLabel={setInspectedWine}
                />
              ))}
            </div>
          )}
        </section>

        {/* Ranked Tasting Summary Section */}
        <section
          id="topplista"
          className="mt-16 scroll-mt-20 border-t border-[#E7E5E4] pt-12"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
                Mina betyg &amp; kvällens topplista
              </h2>
              <p className="mt-1 text-sm text-[#57534E]">
                En samlad överblick över de viner du har betygsatt, ordnade från
                högsta poäng.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setListsOpen(true)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 self-start rounded-lg border border-[#D6D3D1] bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#1C1917] whitespace-nowrap"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#6B1D2F]" aria-hidden="true" />
              <span>Visa mina inköpslistor ({totalUniqueSavedCount})</span>
            </button>
          </div>

          {ratedWines.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-[#D6D3D1] bg-white p-8 text-center">
              <p className="font-display text-xl font-semibold text-[#1C1917]">
                Du har inte betygsatt något vin ännu
              </p>
              <p className="mt-1 text-sm text-[#78716C]">
                Välj 1–5 stjärnor på ett vinkort ovan så dyker din ranking upp här
                automatiskt.
              </p>
            </div>
          ) : (
            <div className="mt-6 divide-y divide-[#E7E5E4] rounded-xl border border-[#E7E5E4] bg-white">
              {ratedWines.map(({ wine, review }, idx) => (
                <div
                  key={wine.id}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="flex items-start gap-4">
                    <span className="mt-1 w-6 shrink-0 font-mono text-sm font-medium tabular-nums text-[#78716C]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <button
                      type="button"
                      onClick={() => setInspectedWine(wine)}
                      className="h-20 w-15 shrink-0 cursor-zoom-in overflow-hidden rounded-lg border border-[#E7E5E4] bg-[#F2EFE9]"
                      aria-label={`Visa etikett för ${wine.name}`}
                    >
                      <WineBottleArt wine={wine} compact />
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#78716C]">
                        <span>{wine.country}</span>
                        <span aria-hidden="true">·</span>
                        <span>{wine.grape}</span>
                        <span aria-hidden="true">·</span>
                        <span>{wine.category}</span>
                        {(review.priceNote || wine.priceSek !== undefined) && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums text-[#44403C]">
                              {review.priceNote || `${wine.priceSek} kr`}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-0.5 font-display text-xl font-semibold text-[#1C1917]">
                        {wine.name}
                      </h3>

                      {review.aromaTags.length > 0 && (
                        <p className="mt-1 text-xs text-[#57534E]">
                          {review.aromaTags.join(' · ')}
                        </p>
                      )}

                      {review.comment && (
                        <p className="mt-1.5 text-sm text-[#44403C]">
                          “{review.comment}”
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-row items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums text-[#6B1D2F]">
                      <Star className="h-4 w-4 fill-[#6B1D2F]" aria-hidden="true" />
                      <span>{review.rating}/5</span>
                      <span className="font-sans text-xs font-normal text-[#78716C]">
                        · {RATING_LABELS[review.rating]}
                      </span>
                    </div>

                    <a
                      href={getSystembolagetProductUrl(wine)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] underline decoration-[#D6D3D1] underline-offset-4 hover:text-[#6B1D2F] hover:decoration-[#6B1D2F]"
                    >
                      <span>Systembolaget</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-[#E7E5E4] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-[#78716C] sm:flex-row sm:items-center sm:px-6">
          <p>
            Betyg, kommentarer och favoritlistor sparas lokalt i din webbläsare.
            Priser och lagersaldo hämtas direkt via{' '}
            <a
              href="https://www.systembolaget.se/sok/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#1C1917] underline underline-offset-4 hover:text-[#6B1D2F]"
            >
              Systembolagets sökfunktion
            </a>
            .
          </p>

          <div className="shrink-0">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#78716C] transition-colors hover:text-[#1C1917]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Återställ provning</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-[#1C1917]">Rensa alla betyg?</span>
                <button
                  type="button"
                  onClick={handleResetSession}
                  className="cursor-pointer rounded bg-[#991B1B] px-2.5 py-1 font-semibold text-white hover:bg-[#7F1D1D]"
                >
                  Ja, återställ
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="cursor-pointer rounded border border-[#D6D3D1] px-2.5 py-1 font-medium text-[#44403C] hover:border-[#1C1917]"
                >
                  Avbryt
                </button>
              </div>
            )}
          </div>
        </div>
      </footer>

      <ListsDrawer
        open={listsOpen}
        lists={lists}
        wines={wines}
        reviews={reviews}
        onClose={() => setListsOpen(false)}
        onCreateList={(name) => handleCreateList(name)}
        onDeleteList={handleDeleteList}
        onRemoveWineFromList={handleToggleWineInList}
        onInspectLabel={(wine) => {
          setListsOpen(false);
          setInspectedWine(wine);
        }}
      />

      <AddWineModal
        open={addWineOpen}
        nextOrder={wines.length + 1}
        onClose={() => setAddWineOpen(false)}
        onAddWine={handleAddWine}
      />

      <LabelModal
        wine={inspectedWine}
        review={inspectedWine ? reviews[inspectedWine.id] ?? EMPTY_REVIEW : null}
        onClose={() => setInspectedWine(null)}
      />
    </div>
  );
}
