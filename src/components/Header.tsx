import { useRef } from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { useLang } from '../lib/lang';
import { site } from '../data/site';
import { Logo } from './logo/Logo';

export function Header() {
  const { t, lang, setLang } = useLang();
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const st = ScrollTrigger.create({
        start: 'top -40',
        end: 'max',
        onToggle: (self) => ref.current?.toggleAttribute('data-solid', self.isActive),
      });
      gsap.from(ref.current, { yPercent: -100, duration: 0.6, delay: 0.1 });
      return () => st.kill();
    },
    { scope: ref },
  );

  return (
    <header
      ref={ref}
      className="group fixed inset-x-0 top-0 z-50 h-[var(--header-h)] transition-colors duration-300 data-[solid]:bg-ink/92 data-[solid]:shadow-[0_1px_0_var(--color-line)]"
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 md:px-8">
        <a href="#top" className="-m-2 flex min-h-11 items-center p-2 text-paper" aria-label={`${site.name}, home`}>
          <Logo noTagline className="h-8 w-auto md:h-9" title="" aria-hidden="true" />
        </a>
        <div className="flex items-center gap-2">
          <a href={site.phone.href} className="btn btn-ghost hidden min-h-11 px-4 text-sm md:inline-flex">
            <Phone size={16} aria-hidden="true" /> {site.phone.display}
          </a>
          <a href={site.whatsapp.href} target="_blank" rel="noopener" className="btn btn-brass hidden min-h-11 px-4 text-sm md:inline-flex">
            <MessageCircle size={16} aria-hidden="true" /> {t.whatsapp}
          </a>
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
            aria-label={t.langToggleLabel}
            lang={lang === 'en' ? 'ta' : 'en'}
            className="btn btn-ghost min-h-11 min-w-11 px-4 text-sm"
          >
            {t.langToggle}
          </button>
        </div>
      </div>
    </header>
  );
}
