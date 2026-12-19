import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap';

let lenis: Lenis | null = null;

/** Lenis smooths mouse-wheel scrolling only. Touch keeps native scrolling so it
 *  never fights the thumb; reduced-motion users get plain native scroll. */
export function startSmoothScroll() {
  if (lenis || prefersReducedMotion()) return null;
  lenis = new Lenis({ lerp: 0.12, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export const getLenis = () => lenis;
