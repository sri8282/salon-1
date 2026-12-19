import { useRef } from 'react';
import { CalendarHeart } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { useLang } from '../lib/lang';
import { waLink } from '../data/site';
import { Picture } from './Picture';
import { MustacheMark } from './logo/Logo';

/** Special section for wedding grooms. The mustache is drawn as an outline, then filled. */
export function Groom() {
  const { t, lang } = useLang();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      const path = q('[data-part=mustache]');
      gsap.set(path, { fillOpacity: 0, strokeWidth: 2.5, drawSVG: '0%' });
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 65%', once: true } });
      tl.to(path, { drawSVG: '100%', duration: 1.4, ease: 'power2.inOut' })
        .to(path, { fillOpacity: 1, strokeWidth: 0, duration: 0.5 }, '-=0.3')
        .from(q('[data-g]'), { y: 26, opacity: 0, stagger: 0.09, duration: 0.7 }, 0.2);
      gsap.fromTo(
        q('[data-g-img]'),
        { scale: 1.15 },
        { scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  return (
    <section id="groom" ref={root} aria-labelledby="groom-title" className="relative isolate overflow-hidden bg-ink">
      <div className="absolute inset-0 -z-10">
        <div data-g-img className="duotone h-full w-full will-change-transform">
          <Picture name="groom" sizes="100vw" className="h-full w-full object-cover opacity-70" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/70 to-ink" />
      </div>

      <div className="mx-auto flex min-h-[44rem] max-w-3xl flex-col items-center justify-center px-5 py-28 text-center md:min-h-[52rem]">
        <MustacheMark className="w-[min(70vw,22rem)] text-brass" />
        <p data-g className="eyebrow mt-10">{t.groomEyebrow}</p>
        <h2 id="groom-title" data-g className="mt-3 font-display text-feature text-paper">
          {t.groomTitle}
        </h2>
        <p data-g className="mt-6 max-w-md text-pretty text-lg leading-relaxed text-paper-dim">{t.groomBody}</p>
        <a
          data-g
          href={waLink(t.groomMsg)}
          target="_blank"
          rel="noopener"
          className="btn btn-brass mt-9 min-h-14 px-7 text-base"
        >
          <CalendarHeart size={20} aria-hidden="true" /> {t.groomCta}
        </a>
      </div>
    </section>
  );
}
