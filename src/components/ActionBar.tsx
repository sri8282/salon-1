import { useRef } from 'react';
import { Phone, MessageCircle, Navigation } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { EASE, DUR, heroEnd } from '../motion';
import { useLang } from '../lib/lang';
import { site } from '../data/site';

/**
 * Floating glass action bar (mobile only). Structure adapted from 21st.dev "Bottom Nav Bar" (#8343).
 * Slides in once the hero is done (the hero has its own Call/WhatsApp), eases down to 0.96
 * while you scroll, and hides again over the footer (which has big buttons of its own).
 */
export function ActionBar({ ready }: { ready: boolean }) {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  useGSAP(
    () => {
      const bar = ref.current!;
      const inner = bar.querySelector('ul')!;
      const reduce = prefersReducedMotion();
      gsap.set(bar, { autoAlpha: 0, yPercent: reduce ? 0 : 150 });
      const show = gsap.to(bar, { autoAlpha: 1, yPercent: 0, duration: reduce ? DUR.s : DUR.m, ease: EASE.out, paused: true });
      const scaleTo = gsap.quickTo(inner, 'scale', { duration: 0.35, ease: 'power2.out' });
      const settle = gsap.delayedCall(0.18, () => scaleTo(1)).pause();

      const apply = (self: ScrollTrigger) => {
        const y = self.scroll();
        const footer = document.querySelector<HTMLElement>('[data-footer-reveal]');
        const overFooter = footer ? y + window.innerHeight > ScrollTrigger.maxScroll(window) - footer.offsetHeight * 0.35 : false;
        const want = readyRef.current && y > heroEnd() - window.innerHeight * 0.25 && !overFooter;
        if (want) show.play();
        else show.reverse();
      };
      const st = ScrollTrigger.create({
        start: 0,
        end: 'max',
        refreshPriority: -1,
        onRefresh: apply,
        onUpdate: (self) => {
          apply(self);
          if (reduce) return;
          if (Math.abs(self.getVelocity()) > 250) {
            scaleTo(0.96);
            settle.restart(true);
          }
        },
      });
      return () => st.kill();
    },
    { scope: ref },
  );

  const items = [
    { href: site.phone.href, label: t.call, Icon: Phone, external: false },
    { href: site.whatsapp.href, label: t.whatsapp, Icon: MessageCircle, external: true, primary: true },
    { href: site.maps.directions, label: t.directions, Icon: Navigation, external: true },
  ];
  return (
    <nav
      ref={ref}
      aria-label={t.actions}
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 md:hidden"
    >
      <ul className="mx-auto flex h-[var(--bar-h)] max-w-md items-stretch gap-1.5 rounded-[1.6rem] border border-brass/15 bg-ink/60 p-1.5 shadow-float backdrop-blur-xl backdrop-saturate-150">
        {items.map(({ href, label, Icon, external, primary }) => (
          <li key={label} className="flex flex-1">
            <a
              href={href}
              {...(external ? { target: '_blank', rel: 'noopener' } : {})}
              className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-[1.2rem] text-xs font-extrabold tracking-wide transition-transform duration-150 ease-[var(--ease-krish-out)] active:scale-[0.96] ${
                primary ? 'bg-brass text-ink' : 'text-paper active:bg-paper/10'
              }`}
            >
              <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
