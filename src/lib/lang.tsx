import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { strings, type Lang } from '../i18n';

type Ctx = { lang: Lang; t: (typeof strings)[Lang]; setLang: (l: Lang) => void };
const LangContext = createContext<Ctx | null>(null);

const KEY = 'krish-lang';

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem(KEY) === 'ta' ? 'ta' : 'en';
    } catch {
      return 'en';
    }
  });
  useEffect(() => {
    document.documentElement.lang = lang === 'ta' ? 'ta' : 'en';
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      /* private mode */
    }
  }, [lang]);
  return <LangContext.Provider value={{ lang, t: strings[lang], setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  const c = useContext(LangContext);
  if (!c) throw new Error('useLang outside LangProvider');
  return c;
}
