import { gsap } from '../lib/gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

/**
 * The three eases every animation on the site uses. Nothing else.
 *  - out:   sharp expo-style ease-out for reveals (fast start, long soft landing)
 *  - inOut: smooth power3-style in-out for scrubbed / travelling moves
 *  - snap:  small overshoot, only for tiny pops (icons, dots)
 * CSS mirrors of these live in index.css as --ease-krish-*.
 */
CustomEase.create('krish.out', 'M0,0 C0.16,1 0.3,1 1,1');
CustomEase.create('krish.inOut', 'M0,0 C0.65,0 0.35,1 1,1');
CustomEase.create('krish.snap', 'M0,0 C0.34,1.56 0.64,1 1,1');

export const EASE = {
  out: 'krish.out',
  inOut: 'krish.inOut',
  snap: 'krish.snap',
  none: 'none',
} as const;

/** Duration scale (seconds). */
export const DUR = { s: 0.4, m: 0.8, l: 1.2 } as const;

/** Standard staggers (seconds between items). */
export const STAGGER = { chars: 0.04, words: 0.08, lines: 0.12, items: 0.12 } as const;

/** Breakpoint conditions shared by every gsap.matchMedia() call. */
export { MQ } from '../lib/gsap';
