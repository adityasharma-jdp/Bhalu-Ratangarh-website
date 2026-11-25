import { useState } from 'react';

export type MediaFallbackTheme =
  | 'temple'
  | 'shop'
  | 'village'
  | 'festival'
  | 'institution'
  | 'social'
  | 'area';

interface VillageMediaImageProps {
  src: string;
  alt: string;
  theme: MediaFallbackTheme;
  label?: string;
  className?: string;
  aspectClass?: string;
}

/**
 * Renders the authentic uploaded village photo when available in public/assets/,
 * and smoothly falls back to a handcrafted Rajasthani folk-art SVG illustration
 * if the file has not yet been uploaded.
 */
export function VillageMediaImage({
  src,
  alt,
  theme,
  label,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: VillageMediaImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!hasError && src) {
    return (
      <div className={`relative w-full overflow-hidden bg-[#EAD8B5] ${aspectClass} ${className}`}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setHasError(true)}
          className="block h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#FFF7E8] via-[#EAD8B5] to-[#DFC496] ${aspectClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      <FolkArtThemeIllustration theme={theme} />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#30251F]/80 via-[#30251F]/35 to-transparent px-3 py-2 text-left">
        <span className="inline-block rounded-full bg-[#FFF7E8]/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#702B32]">
          {label ?? 'Awaiting Village Photo Upload'}
        </span>
      </div>
    </div>
  );
}

function FolkArtThemeIllustration({ theme }: { theme: MediaFallbackTheme }) {
  switch (theme) {
    case 'temple':
      return (
        <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" fill="none" aria-hidden="true">
          <circle cx="255" cy="52" r="24" fill="#D9A441" opacity="0.7" />
          <path d="M0 185 Q80 165 160 180 T320 175 V220 H0 Z" fill="#B85C38" opacity="0.28" />
          <rect x="85" y="155" width="150" height="35" rx="3" fill="#EAD8B5" stroke="#702B32" strokeWidth="2.5" />
          {/* Central Shikhar */}
          <path d="M160 40 L205 112 H115 L160 40 Z" fill="#B85C38" stroke="#702B32" strokeWidth="2.5" />
          <path d="M160 22 V40" stroke="#702B32" strokeWidth="2.5" />
          <path d="M160 23 L178 30 L160 36 Z" fill="#D9A441" />
          <rect x="115" y="112" width="90" height="45" fill="#FFF7E8" stroke="#702B32" strokeWidth="2.5" />
          <path d="M142 157 V132 C142 122 178 122 178 132 V157 Z" fill="#702B32" />
          {/* Side Domes */}
          <path d="M100 98 C100 84 115 84 115 98 V155 H100 V98 Z" fill="#FFF7E8" stroke="#702B32" strokeWidth="2" />
          <path d="M205 98 C205 84 220 84 220 98 V155 H205 V98 Z" fill="#FFF7E8" stroke="#702B32" strokeWidth="2" />
          <circle cx="160" cy="78" r="7" fill="#D9A441" />
        </svg>
      );
    case 'shop':
      return (
        <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" fill="none" aria-hidden="true">
          <rect x="60" y="74" width="200" height="114" rx="4" fill="#FFF7E8" stroke="#702B32" strokeWidth="2.5" />
          {/* Striped Rajasthani Awning */}
          <path d="M50 74 L270 74 L260 100 L60 100 Z" fill="#B85C38" stroke="#702B32" strokeWidth="2" />
          <path d="M88 74 L84 100 M124 74 L122 100 M160 74 L160 100 M196 74 L198 100 M232 74 L236 100" stroke="#D9A441" strokeWidth="4" />
          {/* Haveli Arch Door & Shelves */}
          <rect x="85" y="114" width="60" height="74" fill="#EAD8B5" stroke="#702B32" strokeWidth="2" />
          <rect x="165" y="114" width="75" height="44" rx="2" fill="#344C70" opacity="0.85" stroke="#702B32" strokeWidth="2" />
          <circle cx="185" cy="136" r="8" fill="#D9A441" />
          <circle cx="215" cy="136" r="8" fill="#B85C38" />
          <rect x="65" y="52" width="190" height="22" rx="3" fill="#702B32" />
          <circle cx="80" cy="63" r="4" fill="#D9A441" />
          <circle cx="240" cy="63" r="4" fill="#D9A441" />
        </svg>
      );
    case 'institution':
      return (
        <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" fill="none" aria-hidden="true">
          <rect x="52" y="88" width="216" height="98" fill="#FFF7E8" stroke="#702B32" strokeWidth="2.5" />
          <path d="M40 88 L160 44 L280 88 Z" fill="#702B32" stroke="#D9A441" strokeWidth="2" />
          <circle cx="160" cy="68" r="9" fill="#D9A441" />
          {/* Pillars & Arches */}
          <path d="M85 186 V125 C85 113 115 113 115 125 V186" stroke="#B85C38" strokeWidth="3" fill="#EAD8B5" />
          <path d="M145 186 V120 C145 106 175 106 175 120 V186" stroke="#702B32" strokeWidth="3" fill="#B85C38" opacity="0.85" />
          <path d="M205 186 V125 C205 113 235 113 235 125 V186" stroke="#B85C38" strokeWidth="3" fill="#EAD8B5" />
          {/* Flag */}
          <line x1="160" y1="18" x2="160" y2="44" stroke="#30251F" strokeWidth="2.5" />
          <rect x="160" y="18" width="22" height="5" fill="#B85C38" />
          <rect x="160" y="23" width="22" height="5" fill="#FFF7E8" />
          <rect x="160" y="28" width="22" height="5" fill="#77805B" />
        </svg>
      );
    case 'festival':
      return (
        <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" fill="none" aria-hidden="true">
          <circle cx="160" cy="110" r="68" stroke="#702B32" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="160" cy="110" r="48" fill="#B85C38" opacity="0.22" stroke="#D9A441" strokeWidth="2.5" />
          <path d="M160 54 L176 94 L216 110 L176 126 L160 166 L144 126 L104 110 L144 94 Z" fill="#D9A441" stroke="#702B32" strokeWidth="2" />
          <circle cx="160" cy="110" r="14" fill="#702B32" />
          <circle cx="160" cy="110" r="5" fill="#FFF7E8" />
        </svg>
      );
    case 'social':
      return (
        <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" fill="none" aria-hidden="true">
          <circle cx="160" cy="110" r="70" fill="#702B32" />
          <circle cx="160" cy="110" r="60" stroke="#D9A441" strokeWidth="2.5" strokeDasharray="5 4" />
          <path d="M160 66 L195 102 H125 L160 66 Z" fill="#D9A441" />
          <rect x="132" y="102" width="56" height="44" fill="#FFF7E8" />
          <path d="M150 146 V122 C150 116 170 116 170 122 V146 H150 Z" fill="#B85C38" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" fill="none" aria-hidden="true">
          <circle cx="250" cy="54" r="24" fill="#D9A441" opacity="0.8" />
          <path d="M0 162 Q80 138 160 156 T320 148 V220 H0 Z" fill="#B85C38" opacity="0.3" />
          <path d="M0 180 Q100 164 200 176 T320 170 V220 H0 Z" fill="#77805B" opacity="0.35" />
          {/* Rajasthani Hut & Haveli */}
          <rect x="65" y="114" width="76" height="58" fill="#FFF7E8" stroke="#702B32" strokeWidth="2.5" />
          <path d="M55 114 L103 82 L151 114 Z" fill="#B85C38" stroke="#702B32" strokeWidth="2" />
          <rect x="165" y="100" width="85" height="72" fill="#FFF7E8" stroke="#702B32" strokeWidth="2.5" />
          <path d="M192 172 V138 C192 128 222 128 222 138 V172 Z" fill="#702B32" />
          {/* Khejri Tree */}
          <line x1="274" y1="176" x2="274" y2="122" stroke="#30251F" strokeWidth="4" />
          <circle cx="274" cy="108" r="22" fill="#77805B" stroke="#30251F" strokeWidth="2" />
        </svg>
      );
  }
}
