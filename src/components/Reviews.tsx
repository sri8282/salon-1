import { useRef, useState } from 'react';
import { Quote } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { useLang } from '../lib/lang';
import { reviews, reviewChips, site } from '../data/site';

/**
 * Auto-scrolling marquee of the real Google reviews. Pauses while touched/hovered/focused.
 * Pattern adapted from 21st.dev "Testimonials with Marquee" (#822): duplicated track + CSS
 * transform animation + faded edges. Reduced motion → a plain swipeable row.
 */
export function Reviews() {
  const { t, lang } = useLang();
  const root = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const reduce = typeof window !== 'undefined' && prefersReducedMotion();

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('[data-chip]', {
        y: 16,
        opacity: 0,
        stagger: 0.07,
        duration: 0.6,
        scrollTrigger: { trigger: '[data-chips]', start: 'top 90%', once: true },
      });
      gsap.from('[data-rev-head] > *', {
        y: 24,
        opacity: 0,
        stagger: 0.08,
        duration: 0.7,
        scrollTrigger: { trigger: root.current, start: 'top 75%', once: true },
      });
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  const sets = reduce ? 1 : 2; // each set has the 3 reviews ×2 so one set is wider than a phone or laptop
  const base = [...reviews, ...reviews];

  const pause = () => setPaused(true);
  const resume = () => setPaused(false);

  return (
    <section id="reviews" ref={root} aria-labelledby="rev-title" className="relative overflow-hidden border-t border-line bg-ink-2 py-24 md:py-32">
      <div data-rev-head className="mx-auto max-w-7xl px-5 md:px-8">
        <p className="eyebrow">{t.reviewsEyebrow}</p>
        <h2 id="rev-title" className="mt-3 font-display text-section text-paper text-balance md:text-6xl">
          {t.reviewsTitle}
        </h2>
        <p className="mt-4 inline-flex items-center gap-2 text-base font-semibold text-paper-dim">
          {t.ratingLine(site.rating.value, site.rating.count)}
        </p>
      </div>

      <div
        className={`relative mt-12 ${reduce ? 'overflow-x-auto snap-x snap-mandatory' : ''}`}
        onPointerDown={pause}
        onPointerUp={resume}
        onPointerCancel={resume}
        onPointerLeave={resume}
        onPointerEnter={(e) => e.pointerType === 'mouse' && pause()}
        onFocus={pause}
        onBlur={resume}
      >
        <div className="flex w-max gap-4 px-4 [--marquee-gap:1rem]" style={{ ['--marquee-duration' as string]: '55s' }}>
          {Array.from({ length: sets }, (_, setIndex) => (
            <ul
              key={setIndex}
              aria-hidden={setIndex > 0 || undefined}
              className={`flex shrink-0 gap-4 ${reduce ? '' : 'animate-marquee'}`}
              style={{ animationPlayState: paused ? 'paused' : 'running' }}
            >
              {base.map((r, i) => {
                const hidden = setIndex > 0 || i >= reviews.length;
                return (
                  <li
                    key={`${setIndex}-${i}`}
                    aria-hidden={hidden || undefined}
                    className="flex w-[19rem] shrink-0 snap-start flex-col rounded-[1.5rem] border border-line bg-ink-3 p-6 md:w-[24rem] md:p-8"
                  >
                    <Quote size={28} className="text-brass" aria-hidden="true" />
                    <blockquote lang="en" className="mt-4 flex-1 text-pretty text-quote text-paper">
                      “{r.text}”
                    </blockquote>
                    <footer className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
                      <span className="font-extrabold text-paper">{r.author}</span>
                      <span className="text-xs font-semibold text-smoke-light">{t.fromGoogle}</span>
                    </footer>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-ink-2 md:w-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-ink-2 md:w-40" />
      </div>

      <ul data-chips className="mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-2.5 px-5" aria-label={t.fromGoogle}>
        {reviewChips.map((c) => (
          <li key={c.en} data-chip className="rounded-full border border-brass/35 bg-brass/8 px-4 py-2.5 text-sm font-bold text-brass-bright">
            {c[lang]}
          </li>
        ))}
      </ul>
    </section>
  );
}
