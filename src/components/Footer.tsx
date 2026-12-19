import { Phone } from 'lucide-react';
import { useLang } from '../lib/lang';
import { site } from '../data/site';
import { Logo } from './logo/Logo';

export function Footer() {
  const { t } = useLang();
  return (
    <footer className="border-t border-line bg-ink-2">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-5 py-14 text-center md:flex-row md:justify-between md:text-left">
        <div className="flex flex-col items-center gap-3 md:items-start">
          <Logo className="w-40 text-paper" />
          <p lang="ta" className="font-tamil text-sm text-smoke-light">{site.nameTa}</p>
        </div>
        <div className="flex flex-col items-center gap-2 md:items-end">
          <a href={site.phone.href} className="inline-flex min-h-11 items-center gap-2 text-lg font-extrabold text-paper">
            <Phone size={18} className="text-brass" aria-hidden="true" /> {site.phone.display}
          </a>
          <p className="text-sm text-smoke-light">{t.footerRights}</p>
          <a
            href="https://unsplash.com/"
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center text-xs text-smoke-light underline decoration-line underline-offset-4"
          >
            {t.photoCredit}
          </a>
        </div>
      </div>
    </footer>
  );
}
