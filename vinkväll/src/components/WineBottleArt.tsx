import { useState } from 'react';
import { Wine } from '../types/wine';

interface WineBottleArtProps {
  wine: Wine;
  className?: string;
  compact?: boolean;
}

export function WineBottleArt({
  wine,
  className = '',
  compact = false,
}: WineBottleArtProps) {
  const [primaryFailed, setPrimaryFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  const activeSrc = !primaryFailed
    ? wine.imageUrl
    : !fallbackFailed
      ? wine.fallbackImageUrl
      : undefined;

  const isCutout = !primaryFailed && wine.isCutoutImage;

  if (activeSrc) {
    if (isCutout) {
      return (
        <div
          className={`relative flex h-full w-full items-center justify-center bg-gradient-to-b from-[#F5F3EE] via-[#EFECE5] to-[#E7E1D5] ${
            compact ? 'p-1.5' : 'p-5 sm:p-6'
          }`}
        >
          <img
            src={activeSrc}
            alt={`Flaska och etikett för ${wine.name} (${wine.country}, ${wine.grape})`}
            referrerPolicy="no-referrer"
            onError={() => setPrimaryFailed(true)}
            className={`h-full w-full object-contain drop-shadow-[0_12px_18px_rgba(28,25,23,0.16)] ${className}`}
          />
        </div>
      );
    }

    return (
      <img
        src={activeSrc}
        alt={`Flasketikett för ${wine.name} (${wine.country}, ${wine.grape})`}
        referrerPolicy="no-referrer"
        onError={() => {
          if (!primaryFailed) {
            setPrimaryFailed(true);
          } else {
            setFallbackFailed(true);
          }
        }}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return <IllustratedWineBottle wine={wine} className={className} />;
}

function IllustratedWineBottle({ wine, className = '' }: { wine: Wine; className?: string }) {
  const isSparkling = wine.category === 'Mousserande';
  const isWhite = wine.category === 'Vitt vin';

  const glassBody = isSparkling
    ? '#253528'
    : isWhite
      ? '#495232'
      : '#1E1418';

  const glassHighlight = isSparkling
    ? '#425946'
    : isWhite
      ? '#747F52'
      : '#422830';

  const capsuleColor = isSparkling
    ? '#B8B4AC'
    : isWhite
      ? '#C2A86D'
      : '#5A1626';

  const labelBg = isWhite ? '#FBF8F1' : '#F6F1E6';
  const accentInk = isWhite ? '#5C4D2D' : '#6B1D2F';

  const words = wine.name.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length <= 18) {
      current = (current + ' ' + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  const displayLines = lines.slice(0, 3);

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#EFECE6] via-[#EAE5DC] to-[#DFD8CC] ${className}`}
      role="img"
      aria-label={`Etikettillustration för ${wine.name}`}
    >
      <svg
        viewBox="0 0 360 480"
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`bg-${wine.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F2EFE9" />
            <stop offset="76%" stopColor="#E9E4DA" />
            <stop offset="76.5%" stopColor="#DED7CA" />
            <stop offset="100%" stopColor="#D2C9BA" />
          </linearGradient>
          <linearGradient id={`bottle-${wine.id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={glassBody} />
            <stop offset="28%" stopColor={glassHighlight} />
            <stop offset="65%" stopColor={glassBody} />
            <stop offset="100%" stopColor="#120C0E" />
          </linearGradient>
          <filter id={`shadow-${wine.id}`} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#1C1917" floodOpacity="0.18" />
          </filter>
        </defs>

        <rect width="360" height="480" fill={`url(#bg-${wine.id})`} />
        <line x1="0" y1="366" x2="360" y2="366" stroke="#C8BFAE" strokeWidth="1" />
        <ellipse cx="180" cy="408" rx="68" ry="12" fill="#1C1917" opacity="0.18" />

        <g filter={`url(#shadow-${wine.id})`}>
          <path
            d="
              M 164 56
              L 196 56
              L 198 118
              C 201 146, 234 166, 236 208
              L 236 392
              C 236 402, 226 408, 180 408
              C 134 408, 124 402, 124 392
              L 124 208
              C 126 166, 159 146, 162 118
              Z
            "
            fill={`url(#bottle-${wine.id})`}
          />
          <path d="M 163 54 L 197 54 L 199 112 L 161 112 Z" fill={capsuleColor} />
          <rect x="160" y="54" width="40" height="7" rx="2" fill={capsuleColor} />
          <line x1="162" y1="112" x2="198" y2="112" stroke="#D4AF37" strokeWidth="1.2" opacity="0.7" />
        </g>

        <path
          d="M 139 195 C 139 175, 154 156, 164 134 L 166 388 L 139 388 Z"
          fill="#FFFFFF"
          opacity="0.06"
        />

        <g>
          <rect
            x="126"
            y="214"
            width="108"
            height="146"
            rx="2"
            fill={labelBg}
            stroke="#D6CFC2"
            strokeWidth="1"
          />
          <rect
            x="132"
            y="220"
            width="96"
            height="134"
            fill="none"
            stroke={accentInk}
            strokeWidth="0.8"
            opacity="0.45"
          />

          <text
            x="180"
            y="246"
            textAnchor="middle"
            fill={accentInk}
            fontSize="6.5"
            fontFamily="Cormorant Garamond, Georgia, serif"
            letterSpacing="1.4"
          >
            {wine.region ? wine.region.toUpperCase() : wine.country.toUpperCase()}
          </text>

          <text
            x="180"
            y={displayLines.length === 1 ? 282 : displayLines.length === 2 ? 274 : 268}
            textAnchor="middle"
            fill="#1C1917"
            fontSize="11.5"
            fontWeight="700"
            fontFamily="Cormorant Garamond, Georgia, serif"
          >
            {displayLines.map((line, idx) => (
              <tspan key={idx} x="180" dy={idx === 0 ? 0 : 13}>
                {line}
              </tspan>
            ))}
          </text>

          <line x1="152" y1="312" x2="208" y2="312" stroke={accentInk} strokeWidth="0.6" opacity="0.5" />

          <text
            x="180"
            y="326"
            textAnchor="middle"
            fill="#44403C"
            fontSize="6.5"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="600"
          >
            {wine.grape.length > 26 ? `${wine.grape.slice(0, 24)}…` : wine.grape}
          </text>
          <text
            x="180"
            y="343"
            textAnchor="middle"
            fill="#78716C"
            fontSize="6"
            fontFamily="IBM Plex Mono, monospace"
            letterSpacing="1"
          >
            {wine.country.toUpperCase()} · 750 ML
          </text>
        </g>
      </svg>
    </div>
  );
}
