import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { DUR, EASE } from '../motion';

const PIVOT = '12 6';

/** 1px brass progress line with tiny scissors that snip as they travel along it. */
export function ScrollProgress({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const line = q('[data-line]')[0];
      const sc = q('[data-sc]')[0] as HTMLElement;
      const reduce = prefersReducedMotion();
      if (reduce) gsap.set(sc, { display: 'none' });
      gsap.set(q('[data-blade=a]'), { svgOrigin: PIVOT });
      gsap.set(q('[data-blade=b]'), { svgOrigin: PIVOT });
      const setLine = gsap.quickSetter(line, 'scaleX');
      const setX = gsap.quickSetter(sc, 'x', 'px');
      const setA = gsap.quickSetter(q('[data-blade=a]'), 'rotation', 'deg');
      const setB = gsap.quickSetter(q('[data-blade=b]'), 'rotation', 'deg');
      const st = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (s) => {
          setLine(s.progress);
          if (reduce) return;
          setX(s.progress * (window.innerWidth - sc.offsetWidth));
          const open = Math.abs(Math.sin(s.progress * Math.PI * 36)) * 16; // snips as it moves
          setA(-open);
          setB(open);
        },
      });
      return () => st.kill();
    },
    { scope: ref },
  );

  useGSAP(
    () => {
      if (ready) gsap.to(ref.current, { autoAlpha: 1, duration: DUR.m, ease: EASE.out });
      else gsap.set(ref.current, { autoAlpha: 0 });
    },
    { dependencies: [ready] },
  );

  return (
    <div ref={ref} className="pointer-events-none fixed inset-x-0 top-0 z-[55]" aria-hidden="true">
      <div data-line className="h-px w-full origin-left bg-brass/80" style={{ transform: 'scaleX(0)' }} />
      <svg data-sc viewBox="0 0 24 12" className="absolute left-0 top-[2px] h-2.5 w-5 text-brass" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <g data-blade="a">
          <circle cx="4" cy="3" r="2.3" />
          <path d="M6.2 3.9 22 6.4" />
        </g>
        <g data-blade="b">
          <circle cx="4" cy="9" r="2.3" />
          <path d="M6.2 8.1 22 5.6" />
        </g>
      </svg>
    </div>
  );
}
