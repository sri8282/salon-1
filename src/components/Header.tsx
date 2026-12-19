import { useRef, useState } from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { EASE, DUR, heroEnd } from '../motion';
import { useLang } from '../lib/lang';
import { site } from '../data/site';
import { Logo } from './logo/Logo';
import { Menu } from './Menu';

/**
 * Fixed header. Transparent over the hero (the hero logo flies into [data-logo-slot]);
 * after the hero it turns glassy, hides while scrolling down and returns on scroll up.
 */
export function Header() {
  const { t, lang, setLang } = useLang();
  const ref = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuOpenRef = useRef(false);
  menuOpenRef.current = menuOpen;

  // hide on scroll down / show on scroll up, glass after the hero
  useGSAP(
    () => {
      const el = ref.current!;
      const hide = gsap.to(el, { yPercent: -110, duration: DUR.s, ease: EASE.inOut, paused: true });
      const apply = (self: ScrollTrigger) => {
        const y = self.scroll();
        const past = y > heroEnd() - el.offsetHeight;
        el.toggleAttribute('data-solid', past);
        if (!past || self.direction < 0 || menuOpenRef.current || el.matches(':focus-within')) hide.reverse();
        else if (y > heroEnd() + 40 && !prefersReducedMotion()) hide.play();
      };
      const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: apply, onRefresh: apply, refreshPriority: -1 });
      const onFocus = () => hide.reverse();
      el.addEventListener('focusin', onFocus);
      return () => {
        st.kill();
        el.removeEventListener('focusin', onFocus);
      };
    },
    { scope: ref },
  );

  return (
    <>
      <header
        ref={ref}
        data-site-header
        className="fixed inset-x-0 top-0 z-50 h-[var(--header-h)] transition-[background-color,box-shadow,backdrop-filter] duration-500 data-[solid]:bg-ink/70 data-[solid]:shadow-hairline data-[solid]:backdrop-blur-lg"
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-gutter">
          <a data-header-logo href="#top" className="-m-2 flex min-h-11 items-center p-2 text-paper" aria-label={`${site.name}, home`}>
            <span data-logo-slot className="block">
              <Logo noTagline className="block h-8 w-auto md:h-9" title="" aria-hidden="true" />
            </span>
          </a>
          <div className="flex items-center gap-2">
            <a data-hdr-item href={site.phone.href} className="btn btn-ghost hidden min-h-11 px-4 text-sm lg:inline-flex">
              <Phone size={16} aria-hidden="true" /> {site.phone.display}
            </a>
            <a data-hdr-item href={site.whatsapp.href} target="_blank" rel="noopener" className="btn btn-brass hidden min-h-11 px-4 text-sm md:inline-flex">
              <MessageCircle size={16} aria-hidden="true" /> {t.whatsapp}
            </a>
            <button
              data-hdr-item
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
              aria-label={t.langToggleLabel}
              lang={lang === 'en' ? 'ta' : 'en'}
              className="btn btn-ghost lang-toggle min-h-11 min-w-11 px-4 text-sm"
            >
              {t.langToggle}
            </button>
            <button
              data-hdr-item
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="btn btn-ghost min-h-11 gap-3 px-4 text-sm"
            >
              <span className="flex w-5 flex-col items-end gap-[5px]" aria-hidden="true">
                <span className="h-[1.5px] w-5 rounded-full bg-current" />
                <span className="h-[1.5px] w-3.5 rounded-full bg-current" />
              </span>
              {t.menu}
            </button>
          </div>
        </div>
      </header>
      <Menu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
