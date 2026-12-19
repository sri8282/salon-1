import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';
import { useLang } from '../lib/lang';
import { Picture } from './Picture';
import type { ImageKey } from '../data/images';

/**
 * "The Experience": mood close-ups (stock, not this salon) + the
 * "Clean. Sharp. Professional." line-by-line reveal. Clip-path opens the main photo while
 * the image inside drifts for parallax (transform only).
 */
export function Experience() {
  const { t, lang } = useLang();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ mobile: MQ.mobile, desktop: MQ.desktop }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const q = gsap.utils.selector(root);

        gsap.fromTo(
          q('[data-word]'),
          { yPercent: 110 },
          {
            yPercent: 0,
            stagger: 0.12,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: { trigger: q('[data-words]')[0], start: 'top 80%', once: true },
          },
        );
        gsap.from(q('[data-body]'), {
          y: 20,
          opacity: 0,
          duration: 0.8,
          scrollTrigger: { trigger: q('[data-body]')[0], start: 'top 88%', once: true },
        });

        gsap.fromTo(
          q('[data-main-clip]'),
          { clipPath: desktop ? 'inset(14% 18% 14% 18% round 2rem)' : 'inset(10% 8% 10% 8% round 1.5rem)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 1.75rem)',
            ease: 'none',
            scrollTrigger: { trigger: q('[data-main]')[0], start: 'top 90%', end: 'center 55%', scrub: true },
          },
        );
        gsap.fromTo(
          q('[data-main-img]'),
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: 'none',
            scrollTrigger: { trigger: q('[data-main]')[0], start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );

        q('[data-tile]').forEach((tile) => {
          gsap.fromTo(
            tile,
            { clipPath: 'inset(100% 0% 0% 0% round 1.25rem)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 1.25rem)',
              duration: 1.1,
              ease: 'expo.out',
              scrollTrigger: { trigger: tile, start: 'top 88%', once: true },
            },
          );
          gsap.fromTo(
            tile.querySelector('img'),
            { scale: 1.25 },
            { scale: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: tile, start: 'top 88%', once: true } },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  const tiles: { key: ImageKey; caption: string; className: string }[] = [
    { key: 'tools', caption: t.expCaption1, className: 'col-span-2 aspect-[3/2] md:col-span-1 md:aspect-[4/5]' },
    { key: 'razor', caption: t.expCaption2, className: 'aspect-[3/4] md:aspect-[4/5]' },
    { key: 'chair', caption: t.expCaption3, className: 'aspect-[3/4] md:aspect-[4/5]' },
  ];

  return (
    <section id="experience" ref={root} aria-labelledby="exp-title" className="relative bg-ink py-24 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="md:grid md:grid-cols-12 md:items-end md:gap-10">
          <div className="md:col-span-7">
            <p className="eyebrow">{t.experienceEyebrow}</p>
            <h2 id="exp-title" data-words className="mt-4 font-display text-statement break-words md:text-statement-lg text-paper">
              {t.experienceWords.map((w, i) => (
                <span key={w} className="block overflow-hidden pb-[0.06em]">
                  <span data-word className={`block ${i === 1 ? 'text-brass' : ''}`}>{w}</span>
                </span>
              ))}
            </h2>
          </div>
          <p data-body className="mt-8 max-w-md text-pretty text-lg leading-relaxed text-paper-dim md:col-span-5 md:mt-0 md:pb-4">
            {t.experienceBody}
          </p>
        </div>

        <figure data-main className="relative mt-14 md:mt-20">
          <div data-main-clip className="duotone aspect-[4/5] rounded-[1.75rem] md:aspect-[21/9]">
            <div data-main-img className="absolute -inset-y-[10%] inset-x-0">
              <Picture name="cut" sizes="(min-width: 768px) 90vw, 100vw" className="h-full w-full object-cover" />
            </div>
          </div>
        </figure>

        <div className="mt-4 grid grid-cols-2 gap-4 md:mt-6 md:grid-cols-3 md:gap-6">
          {tiles.map((tile) => (
            <figure key={tile.key} className={`relative ${tile.className}`}>
              <div data-tile className="duotone absolute inset-0 rounded-[1.25rem]">
                <Picture name={tile.key} sizes="(min-width: 768px) 30vw, 50vw" className="h-full w-full object-cover" />
              </div>
              <figcaption className="absolute inset-x-0 bottom-0 z-10 rounded-b-[1.25rem] bg-gradient-to-t from-ink/90 to-transparent p-4 pt-10 text-sm font-extrabold tracking-wide text-paper">
                {tile.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
