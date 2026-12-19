import { useEffect, useState } from 'react';
import { ScrollTrigger } from './lib/gsap';
import { startSmoothScroll } from './lib/smoothScroll';
import { useLang } from './lib/lang';
import { Preloader, shouldShowPreloader } from './components/Preloader';
import { Header } from './components/Header';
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
  const [showPreloader, setShowPreloader] = useState(shouldShowPreloader);
  const [introReady, setIntroReady] = useState(!showPreloader);

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });
    startSmoothScroll();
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
      {showPreloader && (
        <Preloader
          onDone={() => {
            setIntroReady(true);
            setShowPreloader(false);
          }}
        />
      )}
      <Header />
      <main id="main">
        <Hero play={introReady} />
        <TrustStrip />
        <Services />
        <Experience />
        <Reviews />
        <Groom />
        <Visit />
      </main>
      <Footer />
      <ActionBar />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
