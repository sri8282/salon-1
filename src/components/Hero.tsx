import { useEffect, useRef } from 'react';
import { Phone, MessageCircle, Scissors } from 'lucide-react';
import { gsap, SplitText, useGSAP, MQ, prefersReducedMotion } from '../lib/gsap';
import { useLang } from '../lib/lang';
import { site } from '../data/site';
import { Picture } from './Picture';
import { MustacheMark } from './logo/Logo';

/**
 * Hero: scissors cut across the seam and split the photo open (two panels slide apart),
 * KRISH rises letter by letter, the mustache lands under the name.
 * Intro is time-based (plays once `play` is true); the scroll part is a short, scrubbed pin.
 */
export function Hero({ play }: { play: boolean }) {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const name = q('[data-krish]')[0] as HTMLElement;
      const split = SplitText.create(name, { type: 'chars', mask: 'chars', charsClass: 'krish-char', aria: 'none' });

      if (prefersReducedMotion()) {
        gsap.set(q('[data-panel], [data-cutter], [data-seam]'), { autoAlpha: 0 });
        gsap.from(q('[data-fade]'), { opacity: 0, duration: 0.3, stagger: 0.02 });
        return () => split.revert();
      }

      // ── closed state (set before first paint) ──
      // inline transforms keep panels off-screen without JS / with reduced motion; reset both y and yPercent
      gsap.set(q('[data-panel]'), { y: 0, yPercent: 0 });
      gsap.set(q('[data-photo]'), { scale: 1.18 });
      gsap.set(split.chars, { yPercent: 115 });
      gsap.set(q('[data-mustache]'), { y: -70, opacity: 0, rotation: -10 });
      gsap.set(q('[data-fade]'), { y: 18, opacity: 0 });
      gsap.set(q('[data-cutter]'), { xPercent: -100, x: -40 });
      gsap.set(q('[data-seam]'), { scaleX: 0 });

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      tl.to(q('[data-cutter]'), { xPercent: 0, x: () => window.innerWidth + 40, duration: 0.75, ease: 'power2.inOut' })
        .to(q('[data-cutter] svg'), { rotation: -24, duration: 0.09, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 0)
        .to(q('[data-seam]'), { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, 0.02)
        .to(q('[data-panel=top]'), { yPercent: -101, duration: 0.85, ease: 'power4.inOut' }, 0.5)
        .to(q('[data-panel=bottom]'), { yPercent: 101, duration: 0.85, ease: 'power4.inOut' }, 0.5)
        .to(q('[data-seam]'), { opacity: 0, duration: 0.3 }, 0.6)
        .to(q('[data-photo]'), { scale: 1, duration: 1.4, ease: 'power2.out' }, 0.5)
        .to(split.chars, { yPercent: 0, stagger: 0.055, duration: 0.7, ease: 'expo.out' }, 0.72)
        .to(q('[data-mustache]'), { y: 0, opacity: 1, rotation: 0, duration: 0.7, ease: 'bounce.out' }, 1.05)
        .to(q('[data-fade]'), { y: 0, opacity: 1, stagger: 0.06, duration: 0.6 }, 1.15);
      intro.current = tl;

      // ── scroll: short pin, different per breakpoint ──
      const mm = gsap.matchMedia();
      mm.add({ mobile: MQ.mobile, desktop: MQ.desktop }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const st = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: desktop ? '+=90%' : '+=55%',
            pin: true,
            scrub: 0.6,
          },
        });
        st.to(q('[data-photo-wrap]'), { yPercent: desktop ? 18 : 12 }, 0)
          .to(q('[data-content]'), { yPercent: desktop ? -14 : -8, opacity: 0.15 }, 0)
          .to(split.chars, { x: (i) => (i - 2) * (desktop ? 26 : 10) }, 0);
      });

      return () => {
        mm.revert();
        split.revert();
      };
    },
    { scope: root }, // KRISH never changes with language, so no re-split needed
  );

  useEffect(() => {
    if (play) intro.current?.play();
  }, [play]);

  return (
    <section
      id="top"
      ref={root}
      aria-labelledby="hero-title"
      className="relative isolate flex h-[100svh] min-h-[36rem] items-center overflow-hidden bg-ink"
    >
      {/* photo */}
      <div data-photo-wrap className="absolute inset-0 -z-10 will-change-transform">
        <div data-photo className="duotone h-full w-full">
          <Picture name="hero" priority sizes="100vw" className="h-full w-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-radial-[120%_75%_at_50%_45%] from-ink/20 to-ink/90" />
      </div>

      {/* the two halves the scissors "cut" apart */}
      <div data-panel="top" className="absolute inset-x-0 top-0 -z-[5] h-1/2 bg-ink" style={{ transform: 'translateY(-101%)' }} />
      <div data-panel="bottom" className="absolute inset-x-0 bottom-0 -z-[5] h-1/2 bg-ink" style={{ transform: 'translateY(101%)' }} />
      <div data-seam className="pointer-events-none absolute inset-x-0 top-1/2 -z-[4] h-px origin-left bg-brass/70" style={{ transform: 'scaleX(0)' }} />
      <div data-cutter className="pointer-events-none absolute left-0 top-1/2 -z-[3] -translate-y-1/2 text-brass" aria-hidden="true">
        <Scissors size={44} strokeWidth={1.8} className="-scale-x-100" />
      </div>

      {/* content */}
      <div data-content className="mx-auto w-full max-w-7xl px-5 pt-[var(--header-h)] text-center will-change-transform md:px-8">
        <p data-fade className="eyebrow mx-auto mb-4 max-w-[18rem] text-balance md:max-w-none">{t.heroEyebrow}</p>
        <h1 id="hero-title" className="leading-none">
          <span
            data-krish
            className="font-display keep-latin block whitespace-nowrap text-hero tracking-[0.01em] text-paper"
            lang="en"
            aria-hidden="true"
          >
            KRISH
          </span>
          <span className="sr-only">{site.name}</span>
        </h1>
        <div data-mustache className="mx-auto -mt-1 w-[min(46vw,15rem)] text-brass md:-mt-2">
          <MustacheMark className="h-auto w-full" />
        </div>
        <p data-fade className="mx-auto mt-5 max-w-[22rem] text-balance text-lg font-semibold leading-snug text-paper md:max-w-xl md:text-2xl">
          {t.heroTagline}
        </p>
        <p data-fade lang="ta" className="mt-2 font-tamil text-sm text-smoke-light">{site.nameTa}</p>

        <div data-fade className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a href={site.phone.href} className="btn btn-ghost min-w-[9.5rem]">
            <Phone size={18} aria-hidden="true" /> {t.call}
          </a>
          <a href={site.whatsapp.href} target="_blank" rel="noopener" className="btn btn-brass min-w-[9.5rem]">
            <MessageCircle size={18} aria-hidden="true" /> {t.whatsapp}
          </a>
        </div>
        <p data-fade className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-paper-dim">
          {t.ratingLine(site.rating.value, site.rating.count)}
        </p>
      </div>
    </section>
  );
}
