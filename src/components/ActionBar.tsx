import { Phone, MessageCircle, Navigation } from 'lucide-react';
import { useLang } from '../lib/lang';
import { site } from '../data/site';

/** Sticky thumb-zone action bar (mobile only). Structure adapted from 21st.dev "Bottom Nav Bar" (#8343). */
export function ActionBar() {
  const { t } = useLang();
  const items = [
    { href: site.phone.href, label: t.call, Icon: Phone, external: false },
    { href: site.whatsapp.href, label: t.whatsapp, Icon: MessageCircle, external: true, primary: true },
    { href: site.maps.directions, label: t.directions, Icon: Navigation, external: true },
  ];
  return (
    <nav
      aria-label={t.actions}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-ink/95 pb-safe md:hidden"
    >
      <ul className="mx-auto flex h-[var(--bar-h)] max-w-md items-stretch gap-2 px-3 py-2">
        {items.map(({ href, label, Icon, external, primary }) => (
          <li key={label} className="flex flex-1">
            <a
              href={href}
              {...(external ? { target: '_blank', rel: 'noopener' } : {})}
              className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-extrabold tracking-wide transition-transform duration-150 active:scale-95 ${
                primary ? 'bg-brass text-ink' : 'bg-paper/6 text-paper'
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
