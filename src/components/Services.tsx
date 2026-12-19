import { useRef } from 'react';
import {
  Scissors, Palette, Hand, Sparkles, Sun, ShieldCheck, Droplets, Smile, Crown, MessageCircle,
  type LucideIcon,
} from 'lucide-react';
import { gsap, useGSAP, MQ } from '../lib/gsap';
import { useLang } from '../lib/lang';
import { services, waLink, type ServiceIcon } from '../data/site';

const ICONS: Record<ServiceIcon, LucideIcon> = {
  scissors: Scissors, palette: Palette, hand: Hand, sparkles: Sparkles, sun: Sun,
  shield: ShieldCheck, droplets: Droplets, smile: Smile, crown: Crown,
};

/**
 * Mobile: native-scroll stacked cards (CSS sticky) — the card underneath shrinks and dims as the
 * next one slides over it (scrubbed, transform/opacity only). No pin, so the thumb is never fought.
 * Desktop: pinned horizontal gallery.
 */
export function Services() {
  const { t, lang } = useLang();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.mobile, () => {
        const cards = gsap.utils.toArray<HTMLElement>('[data-card]', root.current);
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          gsap.to(card.querySelector('[data-card-inner]'), {
            scale: 0.9,
            ease: 'none',
            scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 30%', scrub: true },
          });
          gsap.to(card.querySelector('[data-card-shade]'), {
            opacity: 0.55,
            ease: 'none',
            scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 30%', scrub: true },
          });
        });
      });
      mm.add(MQ.desktop, () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth + 64;
        gsap.to(el, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        gsap.from('[data-card-inner]', {
          y: 60,
          opacity: 0,
          stagger: 0.06,
          duration: 0.8,
          scrollTrigger: { trigger: root.current, start: 'top 70%', once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      id="services"
      ref={root}
      aria-labelledby="services-title"
      className="relative bg-ink py-20 md:flex md:h-[100svh] md:items-center md:overflow-hidden md:py-0"
    >
      <ol ref={track} className="flex flex-col gap-6 px-4 md:flex-row md:items-stretch md:gap-6 md:pl-16 md:pr-16 md:will-change-transform">
        <li className="mb-4 px-1 md:mb-0 md:flex md:w-[26rem] md:shrink-0 md:flex-col md:justify-center md:pr-8">
          <p className="eyebrow">{t.servicesEyebrow}</p>
          <h2 id="services-title" className="mt-3 font-display text-section text-paper text-balance md:text-6xl">
            {t.servicesTitle}
          </h2>
          <p className="mt-4 max-w-sm text-pretty text-base text-smoke-light">{t.servicesIntro}</p>
        </li>

        {services.map((s, i) => {
          const Icon = ICONS[s.icon];
          const name = s.name[lang];
          return (
            <li
              key={s.id}
              data-card
              className="sticky md:static md:w-[22rem] md:shrink-0"
              style={{ top: `calc(var(--header-h) + 1rem + ${i * 0.6}rem)` }}
            >
              <article
                data-card-inner
                className="relative flex min-h-[16.5rem] origin-top flex-col overflow-hidden rounded-[1.75rem] border border-line bg-ink-3 p-6 shadow-stack will-change-transform md:h-[30rem] md:p-8"
              >
                <div data-card-shade className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
                <div className="flex items-start justify-between">
                  <span className="grid size-14 place-items-center rounded-2xl bg-brass/12 text-brass ring-1 ring-brass/30">
                    <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="font-display keep-latin text-sm tracking-widest text-smoke tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                    <span className="text-smoke"> / {String(services.length).padStart(2, '0')}</span>
                  </span>
                </div>
                <h3 className="mt-6 font-display text-card text-paper md:mt-auto md:text-section">{name}</h3>
                {lang === 'ta' && <p className="mt-1 text-sm font-semibold text-smoke" lang="en">{s.name.en}</p>}
                <p className="mt-2 text-pretty text-base text-smoke-light">{s.line[lang]}</p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-6 md:mt-6">
                  {s.price ? (
                    <span className="font-display keep-latin text-2xl text-brass">{s.price}</span>
                  ) : (
                    <span className="text-sm font-semibold text-smoke">{t.askPrice}</span>
                  )}
                  <a
                    href={waLink(t.askPriceMsg(name))}
                    target="_blank"
                    rel="noopener"
                    className="btn btn-ghost min-h-11 px-4 text-sm"
                    aria-label={`${t.whatsapp}: ${t.askPrice}, ${name}`}
                  >
                    <MessageCircle size={16} aria-hidden="true" /> {t.whatsapp}
                  </a>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
