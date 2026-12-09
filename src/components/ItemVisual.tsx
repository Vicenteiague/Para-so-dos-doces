import React, { useState } from 'react';
import { VisualMotif } from '../types/store';

interface ItemVisualProps {
  image?: string;
  motif: VisualMotif;
  alt: string;
  className?: string;
}

const MOTIF_PALETTES: Record<
  VisualMotif,
  { bg: string; layer1: string; layer2: string; layer3: string; accent: string; kind: 'cup' | 'slice' | 'pot' | 'cone' | 'square' | 'savory' | 'burger' | 'cafe' | 'drink' }
> = {
  'copo-morango': { bg: '#FDF2F4', layer1: '#4A2511', layer2: '#FFF6E8', layer3: '#D61F3C', accent: '#E11D48', kind: 'cup' },
  'copo-ferrero': { bg: '#F7F1EC', layer1: '#3B1E0E', layer2: '#7C4A2D', layer3: '#D99B4E', accent: '#B45309', kind: 'cup' },
  'copo-kitkat': { bg: '#FDF2F2', layer1: '#4A2511', layer2: '#6D3B22', layer3: '#C81E1E', accent: '#991B1B', kind: 'cup' },
  'copo-pudim': { bg: '#FEF9EE', layer1: '#92400E', layer2: '#FDE68A', layer3: '#FFFBEB', accent: '#D97706', kind: 'cup' },
  'copo-prestigio': { bg: '#F5F5F4', layer1: '#29170B', layer2: '#FFFFFF', layer3: '#5C341E', accent: '#78350F', kind: 'cup' },
  'copo-uva': { bg: '#F4F7F0', layer1: '#3B1E0E', layer2: '#FFF8EC', layer3: '#65A30D', accent: '#4D7C0F', kind: 'cup' },
  'copo-maracuja': { bg: '#FEFCE8', layer1: '#FFF9DB', layer2: '#FACC15', layer3: '#FEF08A', accent: '#CA8A04', kind: 'cup' },
  'copo-tentacao': { bg: '#FDF2F4', layer1: '#432010', layer2: '#FFF6EA', layer3: '#9F1239', accent: '#E11D48', kind: 'cup' },
  'fatia-floresta': { bg: '#FAF5F5', layer1: '#2A140B', layer2: '#FFFDF9', layer3: '#BE123C', accent: '#9F1239', kind: 'slice' },
  'fatia-brownie-ninho': { bg: '#F8F5F0', layer1: '#3E1F10', layer2: '#FFF7E6', layer3: '#5C3118', accent: '#B45309', kind: 'slice' },
  'fatia-brownie': { bg: '#F5F2F0', layer1: '#2B150A', layer2: '#4A2614', layer3: '#7C4223', accent: '#5C3118', kind: 'slice' },
  'bolo-gelado': { bg: '#FDF2F4', layer1: '#FEF3C7', layer2: '#FFFDF9', layer3: '#E11D48', accent: '#BE123C', kind: 'pot' },
  'brownie-supremo': { bg: '#F6F2EE', layer1: '#381B0D', layer2: '#FFF6E5', layer3: '#6D391D', accent: '#92400E', kind: 'square' },
  'tortinha-ninho': { bg: '#FEF9EC', layer1: '#D9A05B', layer2: '#FFFBEB', layer3: '#FDE68A', accent: '#B45309', kind: 'pot' },
  'tortinha-choc': { bg: '#F5F2EF', layer1: '#D49B54', layer2: '#3F1F10', layer3: '#6E3B21', accent: '#451A03', kind: 'pot' },
  'torta-holandesa': { bg: '#F7F3EE', layer1: '#D49B54', layer2: '#FFF9ED', layer3: '#3B1D0E', accent: '#78350F', kind: 'pot' },
  banoffee: { bg: '#FEF8EC', layer1: '#C88D48', layer2: '#B45309', layer3: '#FFFDF7', accent: '#92400E', kind: 'pot' },
  'potinho-prestigio': { bg: '#F6F5F3', layer1: '#3B1D0E', layer2: '#FFFFFF', layer3: '#D6D3D1', accent: '#78350F', kind: 'pot' },
  'potinho-maracuja': { bg: '#FEFCE8', layer1: '#3B1D0E', layer2: '#FACC15', layer3: '#FEF08A', accent: '#CA8A04', kind: 'pot' },
  'cone-trufado': { bg: '#F9F4EF', layer1: '#C88D48', layer2: '#3B1D0E', layer3: '#FFF6E8', accent: '#78350F', kind: 'cone' },
  'pao-de-mel': { bg: '#F8F2EC', layer1: '#5C3118', layer2: '#B45309', layer3: '#3B1D0E', accent: '#92400E', kind: 'square' },
  'quadrado-brownie': { bg: '#F6F2EF', layer1: '#3B1D0E', layer2: '#5C3118', layer3: '#FFF4E0', accent: '#78350F', kind: 'square' },
  'bombom-uva': { bg: '#F3F7EE', layer1: '#84CC16', layer2: '#FFFBEB', layer3: '#3B1D0E', accent: '#4D7C0F', kind: 'pot' },
  'pudim-ninho': { bg: '#FEF9EB', layer1: '#D97706', layer2: '#FFFDF5', layer3: '#FDE68A', accent: '#B45309', kind: 'pot' },
  salgadinhos: { bg: '#FFF7ED', layer1: '#EAB308', layer2: '#CA8A04', layer3: '#9A3412', accent: '#B45309', kind: 'savory' },
  burger: { bg: '#FFF7ED', layer1: '#D97706', layer2: '#7C2D12', layer3: '#16A34A', accent: '#C2410C', kind: 'burger' },
  cafe: { bg: '#F5F7F4', layer1: '#451A03', layer2: '#D6B899', layer3: '#FFFBEB', accent: '#15803D', kind: 'cafe' },
  bebida: { bg: '#F0F9FF', layer1: '#0284C7', layer2: '#BAE6FD', layer3: '#FFFFFF', accent: '#0369A1', kind: 'drink' },
};

export const ItemVisual: React.FC<ItemVisualProps> = ({ image, motif, alt, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (image && !imgFailed) {
    return (
      <img
        src={image}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`object-cover bg-neutral-100 ${className}`}
      />
    );
  }

  const p = MOTIF_PALETTES[motif] || MOTIF_PALETTES['copo-morango'];

  return (
    <div
      role="img"
      aria-label={alt}
      style={{ backgroundColor: p.bg }}
      className={`flex items-center justify-center overflow-hidden border border-black/5 ${className}`}
    >
      <svg viewBox="0 0 96 96" className="h-[82%] w-[82%]" aria-hidden="true">
        {p.kind === 'cup' && (
          <g>
            {/* Cup body */}
            <path d="M26 30 L70 30 L63 80 C62.5 83 59.5 85 56 85 L40 85 C36.5 85 33.5 83 33 80 Z" fill={p.layer2} stroke="#1F2430" strokeOpacity="0.14" strokeWidth="1.5" />
            {/* Bottom layer */}
            <path d="M31.5 64 L64.5 64 L63 80 C62.5 83 59.5 85 56 85 L40 85 C36.5 85 33.5 83 33 80 Z" fill={p.layer1} />
            {/* Middle fruit/cream layer */}
            <path d="M29 47 L67 47 L65.3 61 L30.7 61 Z" fill={p.layer3} />
            {/* Topping dome */}
            <path d="M25 30 C25 18 36 14 48 14 C60 14 71 18 71 30 Z" fill={p.layer1} />
            <circle cx="48" cy="18" r="6" fill={p.accent} />
            <circle cx="38" cy="23" r="4" fill={p.layer2} />
            <circle cx="58" cy="23" r="4" fill={p.layer3} />
            {/* Rim */}
            <rect x="23" y="28" width="50" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.85" stroke="#1F2430" strokeOpacity="0.12" strokeWidth="1" />
          </g>
        )}

        {p.kind === 'slice' && (
          <g>
            <ellipse cx="48" cy="76" rx="34" ry="8" fill="#FFFFFF" stroke="#1F2430" strokeOpacity="0.12" strokeWidth="1.5" />
            <path d="M20 68 L74 68 L74 34 L20 48 Z" fill={p.layer1} />
            <path d="M20 55 L74 47 L74 53 L20 60 Z" fill={p.layer2} />
            <path d="M20 48 L74 34 L56 23 L20 42 Z" fill={p.layer2} />
            <path d="M26 46 Q34 58 38 45 Q46 56 54 42 Q64 52 70 38" fill="none" stroke={p.layer3} strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="52" cy="26" r="5" fill={p.accent} />
          </g>
        )}

        {p.kind === 'pot' && (
          <g>
            <rect x="22" y="38" width="52" height="38" rx="9" fill={p.layer2} stroke="#1F2430" strokeOpacity="0.14" strokeWidth="1.5" />
            <path d="M22 57 H74 V67 C74 72 70 76 65 76 H31 C26 76 22 72 22 67 Z" fill={p.layer1} />
            <path d="M24 38 C28 28 38 25 48 25 C58 25 68 28 72 38 Z" fill={p.layer3} />
            <rect x="20" y="36" width="56" height="6" rx="3" fill="#FFFFFF" stroke="#1F2430" strokeOpacity="0.12" strokeWidth="1" />
            <circle cx="48" cy="24" r="5" fill={p.accent} />
          </g>
        )}

        {p.kind === 'cone' && (
          <g>
            <path d="M30 40 L66 40 L48 84 Z" fill={p.layer1} stroke="#1F2430" strokeOpacity="0.14" strokeWidth="1.5" />
            <path d="M35 50 L61 50 M39 60 L57 60 M43 70 L53 70" stroke="#78350F" strokeOpacity="0.35" strokeWidth="1.5" />
            <path d="M27 40 C27 25 36 16 48 16 C60 16 69 25 69 40 Z" fill={p.layer2} />
            <circle cx="48" cy="22" r="5" fill={p.layer3} />
          </g>
        )}

        {p.kind === 'square' && (
          <g>
            <ellipse cx="48" cy="76" rx="32" ry="7" fill="#FFFFFF" stroke="#1F2430" strokeOpacity="0.1" strokeWidth="1.5" />
            <rect x="24" y="34" width="48" height="36" rx="8" fill={p.layer1} />
            <path d="M24 44 Q36 52 48 44 T72 44 V38 C72 35 69 34 65 34 H31 C27 34 24 35 24 38 Z" fill={p.layer2} />
            <circle cx="48" cy="30" r="6" fill={p.layer3} />
          </g>
        )}

        {p.kind === 'savory' && (
          <g>
            <ellipse cx="48" cy="76" rx="34" ry="8" fill="#FFFFFF" stroke="#1F2430" strokeOpacity="0.12" strokeWidth="1.5" />
            <path d="M30 68 C22 68 20 55 27 46 L36 28 C37.5 25 40.5 25 42 28 L51 46 C58 55 56 68 48 68 Z" fill={p.layer1} stroke="#92400E" strokeOpacity="0.25" strokeWidth="1.5" />
            <path d="M49 71 C42 71 40 59 46 51 L55 34 C56.5 31 59.5 31 61 34 L70 51 C76 59 74 71 67 71 Z" fill={p.layer2} stroke="#78350F" strokeOpacity="0.25" strokeWidth="1.5" />
          </g>
        )}

        {p.kind === 'burger' && (
          <g>
            <path d="M22 44 C22 28 33 22 48 22 C63 22 74 28 74 44 Z" fill={p.layer1} />
            <rect x="20" y="45" width="56" height="6" rx="3" fill={p.layer3} />
            <rect x="19" y="52" width="58" height="10" rx="5" fill={p.layer2} />
            <path d="M22 63 H74 V68 C74 72 70 75 65 75 H31 C26 75 22 72 22 68 Z" fill={p.layer1} />
          </g>
        )}

        {p.kind === 'cafe' && (
          <g>
            <ellipse cx="46" cy="75" rx="28" ry="6" fill="#FFFFFF" stroke="#1F2430" strokeOpacity="0.12" strokeWidth="1.5" />
            <path d="M26 36 H66 L61 68 C60 72 56 74 52 74 H40 C36 74 32 72 31 68 Z" fill="#FFFFFF" stroke="#1F2430" strokeOpacity="0.15" strokeWidth="1.5" />
            <path d="M66 42 H72 C76 42 78 46 77 51 C76 55 72 58 64 58" fill="none" stroke="#1F2430" strokeOpacity="0.2" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="46" cy="36" rx="19" ry="5" fill={p.layer1} />
            <ellipse cx="46" cy="36" rx="10" ry="3" fill={p.layer2} />
          </g>
        )}

        {p.kind === 'drink' && (
          <g>
            <rect x="33" y="24" width="30" height="54" rx="6" fill={p.layer1} />
            <rect x="33" y="22" width="30" height="6" rx="2" fill="#E2E8F0" />
            <rect x="37" y="38" width="22" height="20" rx="3" fill={p.layer2} fillOpacity="0.4" />
          </g>
        )}
      </svg>
    </div>
  );
};
