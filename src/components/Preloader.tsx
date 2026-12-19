import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { Logo, SCISSORS_PIVOT } from './logo/Logo';

export const INTRO_KEY = 'krish-intro-seen';

/** Should the preloader run? Not on repeat visits in this session, not for reduced motion. */
export function shouldShowPreloader() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(INTRO_KEY) !== '1';
  } catch {
    return true;
  }
}

/**
 * ~1.4s logo draw: frame → swirl spirals in → scissors snip shut → mustache lands → wipe away.
 * The page underneath is already rendered, so it never blocks content from painting.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const outline = (sel: string) => {
        const el = q(sel);
        gsap.set(el, { fillOpacity: 0, strokeWidth: 3, drawSVG: '0%' });
        return el;
      };
      const frame = outline('[data-part=frame]');
      const swirl = outline('[data-part=swirl]');
      const letters = q('[data-part^=letter]');
      const scissors = q('[data-group=scissors]');
      const blade = q('[data-part=blade]');
      const mustache = q('[data-group=mustache]');
      const tagline = q('[data-group=tagline]');

      gsap.set(letters, { yPercent: 40, opacity: 0 });
      gsap.set([scissors, mustache, tagline], { opacity: 0 });
      gsap.set(blade, { rotation: -32, svgOrigin: SCISSORS_PIVOT });
      gsap.set(mustache, { scale: 0.6, transformOrigin: '50% 30%' });

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        onComplete: () => {
          try {
            sessionStorage.setItem(INTRO_KEY, '1');
          } catch {
            /* ignore */
          }
          onDone();
        },
      });
      tl.to(frame, { drawSVG: '100%', duration: 0.45 })
        .to(frame, { fillOpacity: 1, strokeWidth: 0, duration: 0.2 }, '-=0.1')
        .to(swirl, { drawSVG: '100%', duration: 0.45, ease: 'power1.in' }, 0.2)
        .to(swirl, { fillOpacity: 1, strokeWidth: 0, duration: 0.2 }, '-=0.08')
        .to(letters, { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.35, ease: 'power3.out' }, 0.35)
        .to(scissors, { opacity: 1, duration: 0.12 }, 0.6)
        .to(blade, { rotation: 0, duration: 0.14, ease: 'power4.in' }, 0.66)
        .to(blade, { rotation: -14, duration: 0.1, ease: 'power2.out' })
        .to(blade, { rotation: 0, duration: 0.1, ease: 'power4.in' })
        .to(mustache, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.2)' }, 0.92)
        .to(tagline, { opacity: 1, duration: 0.25 }, 0.95)
        .to(root.current, { yPercent: -100, duration: 0.4, ease: 'power3.inOut' }, 1.2)
        .to(q('svg'), { yPercent: 30, opacity: 0, duration: 0.3, ease: 'power2.in' }, 1.18);
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink text-paper will-change-transform"
      aria-hidden="true"
    >
      <Logo className="w-[min(78vw,420px)]" title="" />
    </div>
  );
}
