import { Bookmark } from 'lucide-react';

interface HeaderProps {
  totalSavedCount: number;
  onOpenLists: () => void;
  onOpenAddWine: () => void;
}

export function Header({ totalSavedCount, onOpenLists, onOpenAddWine }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E7E5E4] bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#urval"
          className="font-display text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B1D2F]"
        >
          Vinkväll
        </a>

        {/* Zone 2: Concise single-line text navigation links */}
        <nav className="hidden items-center gap-7 text-sm font-medium text-[#57534E] md:flex">
          <a
            href="#urval"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1C1917] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B1D2F]"
          >
            Kvällens urval
          </a>
          <a
            href="#topplista"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1C1917] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B1D2F]"
          >
            Mina betyg
          </a>
          <a
            href="https://www.systembolaget.se/sok/"
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1C1917] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B1D2F]"
          >
            Systembolaget
          </a>
          <button
            type="button"
            onClick={onOpenAddWine}
            className="cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1C1917] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B1D2F]"
          >
            Lägg till vin
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenLists}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#6B1D2F] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#551524] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F]"
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inköpslistor</span>
            <span className="font-mono tabular-nums opacity-90">({totalSavedCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
