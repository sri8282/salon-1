import { useRef } from 'react';
import { Star } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { useLang } from '../lib/lang';
import { site } from '../data/site';

export function TrustStrip() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const nums = gsap.utils.toArray<HTMLElement>('[data-count]', root.current);
      nums.forEach((el) => {
        const end = Number(el.dataset.count);
        const decimals = Number(el.dataset.decimals ?? 0);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: root.current, start: 'top 85%', once: true },
          onUpdate: () => {
            el.textContent = obj.v.toFixed(decimals);
          },
        });
      });
      gsap.from('[data-stat]', {
        y: 24,
        opacity: 0,
        stagger: 0.1,
        duration: 0.7,
        scrollTrigger: { trigger: root.current, start: 'top 85%', once: true },
      });
    },
    { scope: root },
  );

  const stats = [
    { value: site.rating.value, decimals: 1, suffix: <Star size={22} className="fill-brass text-brass" aria-hidden="true" />, label: t.trustRating },
    { value: site.rating.count, decimals: 0, suffix: null, label: t.trustReviews },
    { value: site.regularsYears, decimals: 0, suffix: <span className="text-brass">+</span>, label: t.trustRegulars },
  ];

  return (
    <section ref={root} aria-label={t.trustRating} className="relative border-y border-line bg-ink-2">
      <ul className="mx-auto grid max-w-5xl grid-cols-3 divide-x divide-line">
        {stats.map((s) => (
          <li key={s.label} data-stat className="flex flex-col items-center justify-center px-2 py-7 text-center md:py-12">
            <span className="flex items-center gap-1 font-display keep-latin text-stat text-paper tabular-nums md:text-6xl">
              <span data-count={s.value} data-decimals={s.decimals}>
                {s.value.toFixed(s.decimals)}
              </span>
              {s.suffix}
            </span>
            <span className="mt-2 max-w-[8.5rem] text-pretty text-xs font-semibold leading-tight text-smoke-light md:max-w-none md:text-sm">
              {s.label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
