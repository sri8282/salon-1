import { forwardRef, type SVGProps } from 'react';
import { LOGO_PATHS, LOGO_VIEWBOX } from './logoPaths';

/** Scissors pivot (viewBox units), used as svgOrigin for the "snip" rotation. */
export const SCISSORS_PIVOT = '99 292';

type Part = keyof typeof LOGO_PATHS;
const LETTERS: Part[] = ['K', 'R', 'I', 'S', 'H'];

type Props = SVGProps<SVGSVGElement> & {
  /** hide the "MENS BEAUTY PARLOUR" line (e.g. compact header use) */
  noTagline?: boolean;
  title?: string;
};

/**
 * The Krish logo rebuilt as SVG from the original artwork (see scripts/logo/trace.mjs).
 * Every part is a separate path with a `data-part` hook so it can be animated alone:
 *   frame · swirl · scissors (body + blade) · K R I S H · mustache · tagline
 * Colour comes from `currentColor`, so it works light-on-dark and dark-on-light.
 */
export const Logo = forwardRef<SVGSVGElement, Props>(function Logo(
  { noTagline, title = "Krish Men's Beauty Parlour", ...rest },
  ref,
) {
  const p = (part: Part, extra?: string) => (
    <path
      data-part={extra ?? part}
      d={LOGO_PATHS[part]}
      fill="currentColor"
      fillRule="evenodd"
      stroke="currentColor"
      strokeWidth={0}
    />
  );
  const [, , w, h] = LOGO_VIEWBOX.split(' ').map(Number);
  const vb = noTagline ? `0 0 ${w} ${h - 100}` : LOGO_VIEWBOX;
  return (
    <svg ref={ref} viewBox={vb} role="img" aria-label={title} {...rest}>
      <g data-group="frame">{p('frame')}</g>
      <g data-group="swirl">{p('swirl')}</g>
      <g data-group="scissors">
        {p('scissorsBody')}
        {p('scissorsBlade', 'blade')}
      </g>
      <g data-group="letters">{LETTERS.map((l) => <g key={l}>{p(l, `letter-${l}`)}</g>)}</g>
      <g data-group="mustache">{p('mustache')}</g>
      {!noTagline && <g data-group="tagline">{p('tagline')}</g>}
    </svg>
  );
});

/** Just the mustache, cropped to its own box — used as an ornament. */
export function MustacheMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="360 466 376 116" aria-hidden="true" {...props}>
      <path
        data-part="mustache"
        d={LOGO_PATHS.mustache}
        fill="currentColor"
        fillRule="evenodd"
        stroke="currentColor"
        strokeWidth={0}
      />
    </svg>
  );
}
