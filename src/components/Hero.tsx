import { useRef } from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { EASE, DUR, STAGGER, revealText, responsive, offsetWithin } from '../motion';
import { useLang } from '../lib/lang';
import { site } from '../data/site';
import { Picture } from './Picture';
import { Logo, SCISSORS_PIVOT } from './logo/Logo';

const FRAME_STROKE = 4; // viewBox units: ~1.2px at phone size, ~2px on desktop

/**
 * Hero, one continuous scene:
 *  intro  (timed)  the logo draws itself on two ink panels → a brass seam is cut → the panels
 *                  part to reveal the photo → text rises line by line. (The draw is first-visit only.)
 *  scroll (pinned, scrubbed)  logo flies into the header (scissors snip, frame closes) → the photo
 *                  shrinks into a rounded card → the text leaves last.
 */
export function Hero({ playIntro, onIntroDone }: { playIntro: boolean; onIntroDone: () => void }) {
  const { t, lang } = useLang();
  const root = useRef<HTMLElement>(null);
  const done = useRef(onIntroDone);
  done.current = onIntroDone;

  useGSAP(
    (_, contextSafe) => {
      const q = gsap.utils.selector(root);
      const section = root.current!;
      const logoWrap = q('[data-hero-logo]')[0] as HTMLElement;
      const logoSvg = q('[data-hero-logo] svg')[0];
      const frame = q('[data-hero-logo] [data-part=frame]');
      const swirl = q('[data-hero-logo] [data-part=swirl]');
      const letters = q('[data-hero-logo] [data-part^=letter]');
      const scissors = q('[data-hero-logo] [data-group=scissors]');
      const blade = q('[data-hero-logo] [data-part=blade]');
      const mustache = q('[data-hero-logo] [data-group=mustache]');
      const header = document.querySelector<HTMLElement>('[data-site-header]');
      const headerLogo = document.querySelector<HTMLElement>('[data-header-logo]');
      const headerSlot = document.querySelector<HTMLElement>('[data-logo-slot]');

      if (prefersReducedMotion()) {
        gsap.set(q('[data-panel], [data-seam]'), { autoAlpha: 0 });
        gsap.from(q('[data-hero-text] > *'), { autoAlpha: 0, duration: DUR.s, stagger: 0.04 });
        done.current();
        return;
      }

      // ── rest state of the logo in the hero: frame as a fine outline (it "closes" on the way up) ──
      gsap.set(blade, { svgOrigin: SCISSORS_PIVOT });
      gsap.set(frame, { fillOpacity: 0, strokeWidth: FRAME_STROKE });

      // ── intro ──
      gsap.set(q('[data-panel]'), { y: 0, yPercent: 0 }); // close the ink panels over the photo
      gsap.set(q('[data-photo]'), { scale: 1.3 });
      gsap.set(q('[data-hero-text] > *'), { autoAlpha: 0 });

      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      let cut = 0.1;
      if (playIntro) {
        gsap.set([frame, swirl], { drawSVG: '0%' });
        gsap.set(swirl, { fillOpacity: 0, strokeWidth: 3 });
        gsap.set(letters, { yPercent: 40, opacity: 0 });
        gsap.set([scissors, mustache], { opacity: 0 });
        gsap.set(blade, { rotation: -32 });
        gsap.set(mustache, { scale: 0.6, transformOrigin: '50% 30%' });
        tl.to(frame, { drawSVG: '100%', duration: 0.6, ease: EASE.inOut })
          .to(swirl, { drawSVG: '100%', duration: 0.5, ease: 'power1.in' }, 0.15)
          .to(swirl, { fillOpacity: 1, strokeWidth: 0, duration: 0.2 }, '>-0.08')
          .to(letters, { yPercent: 0, opacity: 1, stagger: STAGGER.chars, duration: DUR.s }, 0.3)
          .to(scissors, { opacity: 1, duration: 0.12 }, 0.55)
          .to(blade, { rotation: 0, duration: 0.14, ease: 'power4.in' }, 0.6)
          .to(blade, { rotation: -14, duration: 0.1, ease: 'power2.out' })
          .to(blade, { rotation: 0, duration: 0.1, ease: 'power4.in' })
          .to(mustache, { opacity: 1, scale: 1, duration: 0.35, ease: EASE.snap }, 0.85);
        cut = 1.2;
      } else {
        tl.from(logoSvg, { yPercent: 14, opacity: 0, duration: DUR.m }, 0);
      }

      const showText = contextSafe!(() => {
        const run = contextSafe!(() => {
          // query again: these elements are re-created when the language changes
          q('[data-hero-text] [data-split]').forEach((el, i) => revealText(el, { by: 'lines', delay: i * 0.07, revert: 'resize' }));
          gsap.set(q('[data-ctas]'), { autoAlpha: 1 });
          gsap.fromTo(
            q('[data-cta]'),
            { clipPath: 'inset(100% 0% 0% 0% round 999px)', y: 18 },
            {
              clipPath: 'inset(0% 0% 0% 0% round 999px)',
              y: 0,
              duration: DUR.m,
              ease: EASE.out,
              stagger: 0.08,
              delay: 0.2,
              clearProps: 'clipPath,transform',
            },
          );
        });
        // text is split into lines, so wait for the web fonts (usually already loaded by now)
        document.fonts.ready.then(run);
      });

      tl.to(q('[data-seam]'), { scaleX: 1, duration: 0.5, ease: EASE.inOut }, cut)
        .to(q('[data-panel=top]'), { yPercent: -101, duration: 0.9, ease: 'power4.inOut' }, cut + 0.35)
        .to(q('[data-panel=bottom]'), { yPercent: 101, duration: 0.9, ease: 'power4.inOut' }, cut + 0.35)
        .to(q('[data-seam]'), { opacity: 0, duration: 0.3 }, cut + 0.5)
        .to(q('[data-photo]'), { scale: 1.12, duration: 1.6, ease: 'power2.out' }, cut + 0.35)
        .call(showText, [], cut + 0.45)
        .call(() => done.current(), [], cut + 0.5);

      // ── scroll: one move, staggered inside the scrub — logo leads, photo follows, text last ──
      const scene = (desktop: boolean) => () => {
        if (!headerLogo || !headerSlot || !header) return;
        gsap.set(headerLogo, { autoAlpha: 0 });
        gsap.set(logoWrap, { transformOrigin: '0 0' });
        const flight = () => {
          const a = offsetWithin(logoWrap, section);
          const b = offsetWithin(headerSlot, header);
          return { x: b.x - a.x, y: b.y - a.y, scale: headerSlot.offsetWidth / logoWrap.offsetWidth };
        };
        const st = gsap.timeline({
          defaults: { ease: EASE.none },
          scrollTrigger: {
            id: 'hero',
            trigger: section,
            start: 'top top',
            end: desktop ? '+=100%' : '+=75%',
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
        st.to(logoWrap, { x: () => flight().x, y: () => flight().y, scale: () => flight().scale, ease: EASE.inOut, duration: 0.5 }, 0)
          .to(blade, { keyframes: [{ rotation: -26 }, { rotation: 0 }, { rotation: -18 }, { rotation: 0 }], duration: 0.46 }, 0)
          .to(frame, { fillOpacity: 1, strokeWidth: 0, duration: 0.22 }, 0.26)
          .set(headerLogo, { autoAlpha: 1 }, 0.5)
          .set(logoWrap, { autoAlpha: 0 }, 0.5)
          .fromTo(
            q('[data-photo-wrap]'),
            { clipPath: 'inset(0% 0% 0% 0% round 0px)' },
            {
              clipPath: desktop ? 'inset(13% 7% 9% 7% round 32px)' : 'inset(17% 5% 13% 5% round 24px)',
              ease: EASE.inOut,
              duration: 0.6,
            },
            0.15,
          )
          .to(q('[data-photo]'), { scale: 1, ease: EASE.inOut, duration: 0.6 }, 0.15)
          .to(q('[data-vignette]'), { opacity: 0.55, duration: 0.6 }, 0.15)
          .to(q('[data-hero-text]'), { yPercent: desktop ? -10 : -6, autoAlpha: 0, ease: EASE.inOut, duration: 0.45 }, 0.52);
      };
      const mm = responsive({ mobile: scene(false), desktop: scene(true) });

      return () => mm.revert();
    },
    { scope: root }, // no language dependency: the text elements are keyed by language instead
  );

  return (
    <section
      id="top"
      ref={root}
      aria-labelledby="hero-title"
      className="relative isolate h-[100svh] min-h-[36rem] overflow-hidden bg-ink"
    >
      {/* photo */}
      <div data-photo-wrap className="absolute inset-0 -z-10 overflow-hidden">
        <div data-photo className="duotone h-full w-full will-change-transform">
          <Picture name="hero" priority sizes="100vw" className="h-full w-full object-cover" />
        </div>
        <div data-vignette className="absolute inset-0 bg-radial-[120%_80%_at_50%_42%] from-ink/35 to-ink/90" />
      </div>

      {/* the ink panels the scissors cut apart (open by default for no-JS / reduced motion) */}
      <div data-panel="top" className="absolute inset-x-0 top-0 -z-[5] h-1/2 bg-ink" style={{ transform: 'translateY(-101%)' }} />
      <div data-panel="bottom" className="absolute inset-x-0 bottom-0 -z-[5] h-1/2 bg-ink" style={{ transform: 'translateY(101%)' }} />
      <div data-seam className="pointer-events-none absolute inset-x-0 top-1/2 -z-[4] h-px origin-left bg-brass/80" style={{ transform: 'scaleX(0)' }} />

      {/* content */}
      <div className="relative flex h-full flex-col items-center justify-center px-gutter pt-[var(--header-h)] text-center">
        <h1 id="hero-title" className="w-full">
          <span className="sr-only">{site.name}</span>
          <span data-hero-logo className="mx-auto block w-[clamp(16rem,78vw,32rem)] text-paper will-change-transform" aria-hidden="true">
            <Logo noTagline title="" aria-hidden="true" className="block h-auto w-full" />
          </span>
        </h1>

        <div data-hero-text className="mt-7 flex flex-col items-center md:mt-9">
          <p key={`eb-${lang}`} data-split className="eyebrow max-w-[19rem] text-balance md:max-w-none">
            {t.heroEyebrow}
          </p>
          <p key={`tg-${lang}`} data-split className="mt-4 max-w-[21rem] text-balance text-lead font-semibold text-paper md:max-w-xl">
            {t.heroTagline}
          </p>
          <p data-split lang="ta" className="mt-2 font-tamil text-sm text-smoke-light">
            {site.nameTa}
          </p>
          <div data-ctas className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a data-cta href={site.phone.href} className="btn btn-ghost min-w-[9.5rem]">
              <Phone size={18} aria-hidden="true" /> {t.call}
            </a>
            <a data-cta href={site.whatsapp.href} target="_blank" rel="noopener" className="btn btn-brass min-w-[9.5rem]">
              <MessageCircle size={18} aria-hidden="true" /> {t.whatsapp}
            </a>
          </div>
          <p key={`rt-${lang}`} data-split className="mt-5 text-sm font-semibold text-paper-dim">
            {t.ratingLine(site.rating.value, site.rating.count)}
          </p>
        </div>
      </div>
    </section>
  );
}
