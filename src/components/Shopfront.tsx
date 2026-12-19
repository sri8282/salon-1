import type { SVGProps } from 'react';
import { LOGO_PATHS } from './logo/logoPaths';

/**
 * Simple line illustration of a shopfront in the brand style: signboard, corrugated
 * awning, glass front. Decorative only.
 */
export function Shopfront(props: SVGProps<SVGSVGElement>) {
  const flutes = Array.from({ length: 12 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 300" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" aria-hidden="true" {...props}>
      {/* building */}
      <path d="M20 300V40h360v260" />
      <path d="M8 40h384" strokeWidth={3} />
      {/* signboard */}
      <rect x="44" y="56" width="312" height="78" rx="4" className="fill-[var(--color-ink-3)]" />
      <text
        x="200"
        y="111"
        textAnchor="middle"
        className="fill-[var(--color-paper)] font-display keep-latin"
        stroke="none"
        fontSize="44"
        letterSpacing="3"
      >
        KRISH
      </text>
      <g transform="translate(167 116) scale(0.18) translate(-368 -472)" stroke="none" className="fill-current">
        <path d={LOGO_PATHS.mustache} fillRule="evenodd" />
      </g>
      {/* awning */}
      <path d="M30 150h340" strokeWidth={3} />
      <g data-awning>
        {flutes.map((i) => (
          <path key={i} d={`M${30 + i * 28.33} 150h28.33v16a14.17 14.17 0 0 1 -28.33 0z`} />
        ))}
      </g>
      {/* glass front */}
      <path d="M48 300V196h304v104" />
      <path d="M150 196v104M250 196v104" />
      <path d="M48 248h102" opacity={0.5} />
      <path d="M262 214l22-12M262 232l40-22" opacity={0.45} />
      <path d="M60 222l26-14M60 240l46-25" opacity={0.45} />
      <circle cx="240" cy="252" r="3" className="fill-current" />
      <path d="M0 300h400" strokeWidth={3} />
    </svg>
  );
}
