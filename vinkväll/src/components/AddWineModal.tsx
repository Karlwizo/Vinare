import { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { Wine, WineCategory } from '../types/wine';

interface AddWineModalProps {
  open: boolean;
  nextOrder: number;
  onClose: () => void;
  onAddWine: (wine: Wine) => void;
}

export function AddWineModal({
  open,
  nextOrder,
  onClose,
  onAddWine,
}: AddWineModalProps) {
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [region, setRegion] = useState('');
  const [grape, setGrape] = useState('');
  const [category, setCategory] = useState<WineCategory>('Rött vin');
  const [tastingHint, setTastingHint] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !country.trim() || !grape.trim()) {
      setError('Fyll i vinets namn, land och druva.');
      return;
    }

    const defaultTemp =
      category === 'Mousserande'
        ? '6–8 °C'
        : category === 'Vitt vin'
          ? '8–10 °C'
          : '16–18 °C';

    const newWine: Wine = {
      id: `custom-${Date.now()}`,
      order: nextOrder,
      name: name.trim(),
      country: country.trim(),
      region: region.trim() || undefined,
      grape: grape.trim(),
      category,
      imageUrl,
      tastingHint:
        tastingHint.trim() ||
        'Tillagt till kvällens provning. Sätt ditt betyg och skriv ner smakintryck.',
      servingTemp: defaultTemp,
      systembolagetQuery: name.trim(),
      isCustom: true,
    };

    onAddWine(newWine);
    setName('');
    setCountry('');
    setRegion('');
    setGrape('');
    setCategory('Rött vin');
    setTastingHint('');
    setImageUrl(undefined);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-wine-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#E7E5E4] bg-white p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="add-wine-title"
              className="font-display text-2xl font-semibold text-[#1C1917]"
            >
              Lägg till flaska till provningen
            </h2>
            <p className="mt-1 text-xs text-[#78716C]">
              Ladda upp ett eget etikettfoto eller låt appen rita en etikett automatiskt.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Stäng formulär"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E7E5E4] text-[#57534E] hover:bg-[#FAF9F6]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="wine-name"
              className="block text-xs font-semibold text-[#1C1917]"
            >
              Vinets namn *
            </label>
            <input
              id="wine-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="t.ex. Chablis Premier Cru"
              className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="wine-country"
                className="block text-xs font-semibold text-[#1C1917]"
              >
                Land *
              </label>
              <input
                id="wine-country"
                type="text"
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  if (error) setError('');
                }}
                placeholder="t.ex. Frankrike"
                className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="wine-region"
                className="block text-xs font-semibold text-[#1C1917]"
              >
                Region (valfritt)
              </label>
              <input
                id="wine-region"
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="t.ex. Bourgogne"
                className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="wine-grape"
                className="block text-xs font-semibold text-[#1C1917]"
              >
                Druva *
              </label>
              <input
                id="wine-grape"
                type="text"
                value={grape}
                onChange={(e) => {
                  setGrape(e.target.value);
                  if (error) setError('');
                }}
                placeholder="t.ex. Chardonnay"
                className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="wine-category"
                className="block text-xs font-semibold text-[#1C1917]"
              >
                Vintyp
              </label>
              <select
                id="wine-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as WineCategory)}
                className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              >
                <option value="Mousserande">Mousserande</option>
                <option value="Vitt vin">Vitt vin</option>
                <option value="Rött vin">Rött vin</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="wine-hint"
              className="block text-xs font-semibold text-[#1C1917]"
            >
              Kort stilbeskrivning (valfritt)
            </label>
            <input
              id="wine-hint"
              type="text"
              value={tastingHint}
              onChange={(e) => setTastingHint(e.target.value)}
              placeholder="t.ex. Frisk mineralitet och gröna äpplen"
              className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#1C1917]">
              Bild på etiketten (valfritt)
            </span>
            <label className="mt-1.5 flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-[#D6D3D1] bg-[#FAF9F6] px-4 py-3 text-xs text-[#57534E] transition-colors hover:border-[#6B1D2F]">
              <span className="inline-flex items-center gap-2">
                <Upload className="h-4 w-4 text-[#6B1D2F]" aria-hidden="true" />
                <span>
                  {imageUrl ? 'Etikettbild vald (klicka för att byta)' : 'Välj foto eller fota etiketten'}
                </span>
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          {error && (
            <p className="text-xs font-medium text-[#991B1B]" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] cursor-pointer rounded-lg border border-[#D6D3D1] bg-white px-4 py-2 text-xs font-semibold text-[#44403C] hover:border-[#1C1917]"
            >
              Avbryt
            </button>
            <button
              type="submit"
              className="min-h-[40px] cursor-pointer rounded-lg bg-[#6B1D2F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#551524]"
            >
              Lägg till vin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
