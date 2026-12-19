import { useRef, useState } from 'react';
import { MapPin, Clock, Hash, Phone, Navigation, Map as MapIcon } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { useLang } from '../lib/lang';
import { site, fullAddress } from '../data/site';
import { Logo } from './logo/Logo';
import { Shopfront } from './Shopfront';

/** Visit us: styled info card + illustrated shopfront + Google map that loads only after a tap. */
export function Visit() {
  const { t, lang } = useLang();
  const root = useRef<HTMLElement>(null);
  const [mapOn, setMapOn] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('[data-v]', {
        y: 30,
        opacity: 0,
        stagger: 0.08,
        duration: 0.8,
        scrollTrigger: { trigger: root.current, start: 'top 75%', once: true },
      });
      gsap.from('[data-awning] > *', {
        scaleY: 0,
        transformOrigin: '50% 0%',
        stagger: 0.04,
        duration: 0.5,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: '[data-shopfront]', start: 'top 80%', once: true },
      });
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  const rows = [
    { Icon: MapPin, label: t.address, value: fullAddress },
    { Icon: Clock, label: t.hours, value: site.hours[lang] },
    { Icon: Hash, label: t.plusCode, value: site.plusCode },
    { Icon: Phone, label: t.phone, value: site.phone.display, href: site.phone.href },
  ];

  return (
    <section id="visit" ref={root} aria-labelledby="visit-title" className="relative bg-ink py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <p data-v className="eyebrow">{t.visitEyebrow}</p>
        <h2 id="visit-title" data-v className="mt-3 font-display text-section text-paper md:text-6xl">
          {t.visitTitle}
        </h2>

        <div className="mt-10 grid gap-5 md:grid-cols-2 md:gap-8">
          {/* info card */}
          <div data-v className="relative overflow-hidden rounded-[1.75rem] bg-paper p-6 text-ink md:p-10">
            <Logo className="w-44 text-ink md:w-56" />
            <p lang="ta" className="mt-3 font-tamil text-sm font-bold text-ink/70">{site.nameTa}</p>
            <dl className="mt-7 space-y-5">
              {rows.map(({ Icon, label, value, href }) => (
                <div key={label}>
                  <dt className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.18em] text-ink/70">
                    <Icon size={18} className="shrink-0 text-brass-deep" aria-hidden="true" />
                    {label}
                  </dt>
                  <dd className="mt-1 pl-[1.875rem] text-pretty text-base font-semibold leading-snug">
                    {href ? (
                      <a href={href} className="underline decoration-brass-deep/50 underline-offset-4">{value}</a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={site.maps.directions} target="_blank" rel="noopener" className="btn bg-ink text-paper">
                <Navigation size={18} aria-hidden="true" /> {t.getDirections}
              </a>
              <a href={site.phone.href} className="btn text-ink shadow-[inset_0_0_0_1.5px_var(--color-ink)]">
                <Phone size={18} aria-hidden="true" /> {t.callNow}
              </a>
            </div>
          </div>

          {/* shopfront illustration + map */}
          <div data-v className="flex flex-col gap-5">
            <div data-shopfront className="rounded-[1.75rem] border border-line bg-ink-2 px-6 pt-8 text-brass">
              <Shopfront className="mx-auto h-auto w-full max-w-md" />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-line bg-ink-2 md:flex-1">
              {mapOn ? (
                <iframe
                  title={t.mapTitle}
                  src={site.maps.embed}
                  className="absolute inset-0 h-full w-full border-0 grayscale-[0.4]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setMapOn(true)}
                  className="group absolute inset-0 flex flex-col items-center justify-center gap-3 bg-radial-[circle_at_50%_40%] from-brass/15 to-transparent to-60% text-paper"
                >
                  <span className="grid size-16 place-items-center rounded-full bg-brass text-ink transition-transform duration-200 group-active:scale-95">
                    <MapIcon size={26} aria-hidden="true" />
                  </span>
                  <span className="text-lg font-extrabold">{t.loadMap}</span>
                  <span className="text-sm text-smoke-light">{t.loadMapHint}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
