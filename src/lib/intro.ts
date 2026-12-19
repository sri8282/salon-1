/**
 * First visit in a session: the logo draws itself inside the hero before the scissors cut it open.
 * Repeat visits and reduced-motion users skip straight to the (short) cut / a static hero.
 * Evaluated once at load so the scroll position can be reset before anything paints.
 */
const KEY = 'krish-intro-seen';

function compute() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(KEY) !== '1';
  } catch {
    return true;
  }
}

export const PLAY_INTRO = compute();

if (PLAY_INTRO && 'scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
}

export function markIntroSeen() {
  try {
    sessionStorage.setItem(KEY, '1');
  } catch {
    /* private mode */
  }
}
