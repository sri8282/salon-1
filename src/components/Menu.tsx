import { useEffect, useRef, type MouseEvent } from 'react';
import { X, Phone, MessageCircle } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { getLenis } from '../lib/smoothScroll';
import { EASE, DUR } from '../motion';
import { useLang } from '../lib/lang';
import { site, HOURS } from '../data/site';
import { Logo } from './logo/Logo';

/**
 * Full-screen menu on a native <dialog> (focus trap, Esc, inert page for free).
 * Opens with a top-down wipe; big links rise out of masks one after another.
 */
export function Menu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang, setLang } = useLang();
  const dlg = useRef<HTMLDialogElement>(null);
  const goTo = useRef<string | null>(null);
  const { contextSafe } = useGSAP({ scope: dlg });

  const links = [
    { id: 'services', label: t.navServices },
    { id: 'experience', label: t.navExperience },
    { id: 'reviews', label: t.navReviews },
    { id: 'groom', label: t.navGroom },
    { id: 'visit', label: t.navVisit },
  ];

  const lock = (on: boolean) => {
    document.documentElement.classList.toggle('scroll-lock', on);
    if (on) getLenis()?.stop();
    else getLenis()?.start();
  };

  const animateIn = contextSafe(() => {
    const q = gsap.utils.selector(dlg);
    if (prefersReducedMotion()) {
      gsap.fromTo(q('[data-menu-panel]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.s });
      return;
    }
    gsap
      .timeline()
      .fromTo(q('[data-menu-panel]'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: DUR.m, ease: EASE.inOut })
      .fromTo(q('[data-menu-link]'), { yPercent: 110 }, { yPercent: 0, duration: DUR.m, ease: EASE.out, stagger: 0.07 }, 0.3)
      .fromTo(q('[data-menu-index]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.s, stagger: 0.07 }, 0.5)
      .fromTo(q('[data-menu-foot]'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: DUR.m, ease: EASE.out }, 0.55);
  });

  const animateOut = contextSafe((after: () => void) => {
    const q = gsap.utils.selector(dlg);
    if (prefersReducedMotion()) {
      gsap.to(q('[data-menu-panel]'), { autoAlpha: 0, duration: 0.2, onComplete: after });
      return;
    }
    gsap
      .timeline({ onComplete: after })
      .to(q('[data-menu-link]'), { yPercent: -110, duration: DUR.s, ease: 'power2.in', stagger: 0.03 })
      .to(q('[data-menu-foot]'), { autoAlpha: 0, duration: 0.2 }, 0)
      .to(q('[data-menu-panel]'), { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: EASE.inOut }, 0.15);
  });

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      lock(true);
      animateIn();
    } else if (!open && d.open) {
      animateOut(() => {
        d.close();
        lock(false);
        const id = goTo.current;
        goTo.current = null;
        if (!id) return;
        const target = document.getElementById(id);
        if (!target) return;
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(target, { duration: 1.2 });
        else target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onLink = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    goTo.current = id;
    onClose();
  };

  return (
    <dialog
      ref={dlg}
      id="site-menu"
      aria-label={t.menu}
      onCancel={(e) => {
        e.preventDefault(); // Esc: run the close animation instead of snapping shut
        onClose();
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none border-0 bg-transparent p-0 text-paper backdrop:bg-transparent"
    >
      <div data-menu-panel className="flex h-full flex-col bg-ink-2 px-gutter pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto flex h-[var(--header-h)] w-full max-w-7xl shrink-0 items-center justify-between">
          <Logo noTagline className="block h-8 w-auto md:h-9" title="" aria-hidden="true" />
          <button type="button" onClick={onClose} className="btn btn-ghost min-h-11 gap-2 px-4 text-sm">
            <X size={18} aria-hidden="true" /> {t.closeMenu}
          </button>
        </div>

        <nav aria-label={t.menu} className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center py-6">
          <ol>
            {links.map((l, i) => (
              <li key={l.id} className="overflow-hidden border-b border-brass/10 first:border-t">
                <a
                  data-menu-link
                  href={`#${l.id}`}
                  onClick={(e) => onLink(e, l.id)}
                  className="menu-link flex items-baseline gap-4 py-2 font-display text-menu text-paper transition-colors active:text-brass md:py-3"
                >
                  <span data-menu-index className="w-7 shrink-0 font-sans text-xs font-extrabold tracking-[0.2em] text-brass">
                    0{i + 1}
                  </span>
                  {l.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div data-menu-foot className="mx-auto grid w-full max-w-7xl shrink-0 gap-4">
          <div className="grid grid-cols-2 gap-3 md:flex">
            <a href={site.phone.href} className="btn btn-ghost">
              <Phone size={18} aria-hidden="true" /> {t.call}
            </a>
            <a href={site.whatsapp.href} target="_blank" rel="noopener" className="btn btn-brass">
              <MessageCircle size={18} aria-hidden="true" /> {t.whatsapp}
            </a>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm text-smoke-light">
            <span>{HOURS[lang]}</span>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
              aria-label={t.langToggleLabel}
              lang={lang === 'en' ? 'ta' : 'en'}
              className="btn btn-ghost min-h-11 px-4 text-sm"
            >
              {t.langToggle}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
