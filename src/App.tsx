import { useCallback, useEffect, useState } from 'react';
import { ScrollTrigger } from './lib/gsap';
import { startSmoothScroll, getLenis } from './lib/smoothScroll';
import { PLAY_INTRO, markIntroSeen } from './lib/intro';
import { useLang } from './lib/lang';
import { Header } from './components/Header';
import { ScrollProgress } from './components/ScrollProgress';
import { Hero } from './components/Hero';
import { TrustStrip } from './components/TrustStrip';
import { Services } from './components/Services';
import { Experience } from './components/Experience';
import { Reviews } from './components/Reviews';
import { Groom } from './components/Groom';
import { Visit } from './components/Visit';
import { Footer } from './components/Footer';
import { ActionBar } from './components/ActionBar';

export default function App() {
  const { t, lang } = useLang();
  // progress line and action bar wait for the hero intro to hand over
  const [ready, setReady] = useState(!PLAY_INTRO);

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });
    const lenis = startSmoothScroll();
    if (PLAY_INTRO) {
      // hold the page still while the logo draws (~1.8s, first visit in a session only)
      document.documentElement.classList.add('scroll-lock');
      lenis?.stop();
    }
  }, []);

  const onIntroDone = useCallback(() => {
    document.documentElement.classList.remove('scroll-lock');
    getLenis()?.start();
    markIntroSeen();
    setReady(true);
  }, []);

  // Language changes alter text lengths → recompute trigger positions.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [lang]);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[200] rounded-full bg-brass px-5 py-3 font-bold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t.skip}
      </a>
      <ScrollProgress ready={ready} />
      <Header />
      <main id="main">
        <Hero playIntro={PLAY_INTRO} onIntroDone={onIntroDone} />
        <TrustStrip />
        <Services />
        <Experience />
        <Reviews />
        <Groom />
        <Visit />
      </main>
      <Footer />
      <ActionBar ready={ready} />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
