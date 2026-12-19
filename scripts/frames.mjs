// Dev-only: frame sequences + FPS for the motion scenes, at 390px with 4x CPU throttle.
// Usage: node scripts/frames.mjs <url> <outDir> [--desktop] [--ta]
//   intro:   frames every 120ms of the first-visit intro
//   scroll:  frames at fixed scroll steps through a range, plus FPS while scrolling it
//   menu:    frames of the menu opening
import puppeteer from 'puppeteer';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const url = process.argv[2] || 'http://localhost:4173/';
const out = process.argv[3] || 'shots/frames';
const desktop = process.argv.includes('--desktop');
const ta = process.argv.includes('--ta');
const W = desktop ? 1440 : 390;
const H = desktop ? 900 : 844;
mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => (m.type() === 'error' ? errors.push(m.text()) : null));
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: !desktop, hasTouch: !desktop });
if (ta) await page.evaluateOnNewDocument(() => localStorage.setItem('krish-lang', 'ta'));
const cdp = await page.createCDPSession();
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

const sheet = async (files, name, cols = 6) => {
  const tw = Math.round(W / (desktop ? 3 : 1.6));
  const th = Math.round((tw * H) / W);
  const rows = Math.ceil(files.length / cols);
  const composites = await Promise.all(
    files.map(async (f, i) => ({
      input: await sharp(f).resize(tw, th).toBuffer(),
      left: (i % cols) * (tw + 6),
      top: Math.floor(i / cols) * (th + 6),
    })),
  );
  await sharp({ create: { width: cols * (tw + 6), height: rows * (th + 6), channels: 3, background: '#444' } })
    .composite(composites)
    .png()
    .toFile(`${out}/${name}.png`);
};

// ── intro ──
await page.goto(url, { waitUntil: 'domcontentloaded' });
const intro = [];
for (let i = 0; i < 24; i++) {
  const f = `${out}/intro-${String(i).padStart(2, '0')}.png`;
  await page.screenshot({ path: f });
  intro.push(f);
  await new Promise((r) => setTimeout(r, 120));
}
await sheet(intro, 'sheet-intro');
await new Promise((r) => setTimeout(r, 1500));

// ── scroll through the hero scene in steps ──
const steps = [];
const vh = H;
const end = await page.evaluate(() => (window.__heroEnd = (window.ScrollTrigger?.getById?.('hero')?.end ?? 0)));
const total = Math.round(vh * (desktop ? 1.0 : 0.75)) + vh;
for (let i = 0; i <= 17; i++) {
  const y = Math.round((total * i) / 17);
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await new Promise((r) => setTimeout(r, 450));
  const f = `${out}/scroll-${String(i).padStart(2, '0')}.png`;
  await page.screenshot({ path: f });
  steps.push(f);
}
await sheet(steps, 'sheet-scroll');

// ── fps while scrolling the whole page top → bottom at a steady thumb-like speed ──
await page.evaluate(() => window.scrollTo(0, 0));
await new Promise((r) => setTimeout(r, 600));
const fps = await page.evaluate(async () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  const speed = 1400; // px per second
  const deltas = [];
  let last = performance.now();
  let y = 0;
  await new Promise((res) => {
    const tick = (now) => {
      deltas.push(now - last);
      y += (speed * (now - last)) / 1000;
      last = now;
      window.scrollTo(0, Math.min(y, max));
      if (y < max) requestAnimationFrame(tick);
      else res();
    };
    requestAnimationFrame(tick);
  });
  deltas.shift();
  const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  const sorted = [...deltas].sort((a, b) => a - b);
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const long = deltas.filter((d) => d > 33).length;
  return { frames: deltas.length, avgFps: +(1000 / avg).toFixed(1), p95ms: +p95.toFixed(1), over33ms: long };
});

// ── header hide / show + bar state after the hero ──
const state = async () =>
  page.evaluate(() => {
    const h = document.querySelector('[data-site-header]');
    const bar = document.querySelector('nav[aria-label]:not(#site-menu nav)');
    return {
      y: Math.round(scrollY),
      headerY: Math.round(h.getBoundingClientRect().top),
      solid: h.hasAttribute('data-solid'),
      barVisible: bar ? getComputedStyle(bar).visibility : 'n/a',
    };
  });
await page.evaluate(() => window.scrollTo(0, 0));
await new Promise((r) => setTimeout(r, 500));
const states = [await state()];
for (const y of [vh * 2.2, vh * 2.6, vh * 2.3]) {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await new Promise((r) => setTimeout(r, 700));
  states.push(await state());
}

// ── menu ──
const menu = [];
await page.evaluate(() => window.scrollTo(0, 0));
await new Promise((r) => setTimeout(r, 600));
await page.click('[aria-controls=site-menu]');
for (let i = 0; i < 8; i++) {
  const f = `${out}/menu-${i}.png`;
  await page.screenshot({ path: f });
  menu.push(f);
  await new Promise((r) => setTimeout(r, 110));
}
await page.keyboard.press('Escape');
await new Promise((r) => setTimeout(r, 1200));
const menuClosed = await page.evaluate(() => !document.getElementById('site-menu').open);
await sheet(menu, 'sheet-menu', 8);

console.log(JSON.stringify({ W, heroEnd: end, fps, states, menuClosed, errors }, null, 1));
await browser.close();
