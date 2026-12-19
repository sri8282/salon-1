import { gsap, ScrollTrigger, SplitText, MQ, prefersReducedMotion } from '../lib/gsap';
import { DUR, EASE, STAGGER } from './tokens';

type Trig = ScrollTrigger.Vars | Element | string;

/** One-shot "play when it scrolls into view" trigger. */
function enterTrigger(t: Trig | undefined): ScrollTrigger.Vars | undefined {
  if (!t) return undefined;
  if (typeof t === 'string' || t instanceof Element) return { trigger: t, start: 'top 85%', once: true };
  return { start: 'top 85%', once: true, ...t };
}

type RevealTextOpts = {
  by?: 'lines' | 'words' | 'chars';
  duration?: number;
  delay?: number;
  stagger?: number;
  ease?: string;
  /** play when this enters the viewport (omit to add the tween to your own timeline) */
  scrollTrigger?: Trig;
  /**
   * When to undo the split. 'complete' (default) restores the original text right after the reveal.
   * 'resize' keeps the split until the viewport width changes — use it above the fold, where
   * restoring would repaint the text and register as a late Largest Contentful Paint.
   */
  revert?: 'complete' | 'resize';
};

/**
 * Text rises out of a mask, line by line (or word / char).
 * The split is undone as soon as the reveal finishes, so text reflows normally afterwards
 * and screen readers always read the original text (aria: 'none' leaves it untouched).
 * Reduced motion: a plain short fade.
 */
export function revealText(el: Element | null | undefined, o: RevealTextOpts = {}) {
  if (!el) return null;
  const scrollTrigger = enterTrigger(o.scrollTrigger);
  if (prefersReducedMotion()) {
    return gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.s, delay: o.delay, scrollTrigger });
  }
  const by = o.by ?? 'lines';
  const split = SplitText.create(el, {
    type: by === 'chars' ? 'words,chars' : by,
    mask: by,
    aria: 'none',
    linesClass: 'split-line',
  });
  gsap.set(el, { autoAlpha: 1 });
  return gsap.from(split[by], {
    yPercent: 115,
    duration: o.duration ?? DUR.m,
    ease: o.ease ?? EASE.out,
    delay: o.delay,
    stagger: o.stagger ?? STAGGER[by],
    scrollTrigger,
    onComplete: () => {
      if (o.revert !== 'resize') return split.revert();
      const w = window.innerWidth;
      const onResize = () => {
        if (window.innerWidth === w) return; // ignore mobile URL-bar height changes
        window.removeEventListener('resize', onResize);
        split.revert();
      };
      window.addEventListener('resize', onResize);
    },
  });
}

type MaskFrom = 'bottom' | 'top' | 'center' | 'left' | 'right';
type MaskRevealOpts = {
  from?: MaskFrom;
  /** corner radius kept while clipping, e.g. '24px' */
  radius?: string;
  /** element scaled 1.15 → 1 inside the mask (defaults to the first img) */
  inner?: Element | null;
  duration?: number;
  scrollTrigger?: Trig;
  /** scrub instead of play-once (pass full ScrollTrigger vars) */
  scrub?: ScrollTrigger.Vars;
};

const CLIP: Record<MaskFrom, string> = {
  bottom: 'inset(100% 0% 0% 0%',
  top: 'inset(0% 0% 100% 0%',
  center: 'inset(50% 0% 50% 0%',
  left: 'inset(0% 100% 0% 0%',
  right: 'inset(0% 0% 0% 100%',
};

/** Clip-path wipe with the picture settling inside it. */
export function maskReveal(el: Element | null | undefined, o: MaskRevealOpts = {}) {
  if (!el) return null;
  const r = o.radius ? ` round ${o.radius}` : '';
  if (prefersReducedMotion()) {
    return gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.s, scrollTrigger: enterTrigger(o.scrollTrigger) });
  }
  const scrub = o.scrub ? { scrub: 0.6, invalidateOnRefresh: true, ...o.scrub } : undefined;
  const tl = gsap.timeline({
    defaults: { ease: scrub ? EASE.none : EASE.out },
    scrollTrigger: scrub ?? enterTrigger(o.scrollTrigger),
  });
  const d = o.duration ?? DUR.l;
  tl.fromTo(el, { clipPath: `${CLIP[o.from ?? 'bottom']}${r})` }, { clipPath: `inset(0% 0% 0% 0%${r})`, duration: d }, 0);
  const inner = o.inner === undefined ? el.querySelector('img') : o.inner;
  if (inner) tl.fromTo(inner, { scale: 1.15 }, { scale: 1, duration: d * 1.25 }, 0);
  return tl;
}

/** Scrubbed vertical drift. depth 0.1 = subtle, 0.5 = strong. Off for reduced motion. */
export function parallax(el: Element | null | undefined, depth = 0.15, trigger?: Element | null) {
  if (!el || prefersReducedMotion()) return null;
  const amt = depth * 50;
  return gsap.fromTo(
    el,
    { yPercent: -amt },
    {
      yPercent: amt,
      ease: EASE.none,
      scrollTrigger: { trigger: trigger ?? el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  );
}

/** A scrubbed timeline (linear by default; give each tween its own ease). */
export function scrubTimeline(trigger: Element | null | undefined, vars: ScrollTrigger.Vars = {}) {
  return gsap.timeline({
    defaults: { ease: EASE.none },
    scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true, ...vars },
  });
}

/**
 * Per-breakpoint motion. Mobile is the base design; desktop enhances; reduced motion gets fades.
 * Everything created inside is reverted when the breakpoint changes or the component unmounts.
 */
export function responsive(setup: {
  mobile?: () => void | (() => void);
  desktop?: () => void | (() => void);
  reduce?: () => void | (() => void);
}) {
  const mm = gsap.matchMedia();
  if (setup.mobile) mm.add(MQ.mobile, setup.mobile);
  if (setup.desktop) mm.add(MQ.desktop, setup.desktop);
  if (setup.reduce) mm.add(MQ.reduce, setup.reduce);
  return mm;
}

/** Layout position of `el` inside `ancestor`, ignoring transforms (offset chain). */
export function offsetWithin(el: HTMLElement, ancestor: HTMLElement) {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== ancestor) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

/** Scroll position where the hero's pinned scene ends (header/bar logic keys off this). */
export const heroEnd = () => ScrollTrigger.getById('hero')?.end ?? window.innerHeight * 0.8;
