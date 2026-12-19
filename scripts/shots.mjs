// Dev-only: screenshots at several viewports, scrolled step by step, plus a contact sheet.
// Usage: node scripts/shots.mjs [url] [outDir] [widths…]
import puppeteer from 'puppeteer';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const url = process.argv[2] || 'http://localhost:5173/';
const out = process.argv[3] || 'shots';
const VIEWPORTS = {
  375: { width: 375, height: 812, mobile: true },
  390: { width: 390, height: 844, mobile: true },
  768: { width: 768, height: 1024, mobile: true },
  1440: { width: 1440, height: 900, mobile: false },
};
const widths = process.argv.slice(4).length ? process.argv.slice(4) : Object.keys(VIEWPORTS);
mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({ headless: true });
for (const w of widths) {
  const vp = VIEWPORTS[w];
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' || m.type() === 'warning' ? errors.push(`${m.type()}: ${m.text()}`) : null);
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1, isMobile: vp.mobile, hasTouch: vp.mobile });
  if (process.env.TA) await page.evaluateOnNewDocument(() => localStorage.setItem('krish-lang', 'ta'));
  await page.goto(url, { waitUntil: 'networkidle0' });
  const files = [];
  if (w === widths[0]) {
    // preloader mid-draw (first visit)
    await page.evaluate(() => sessionStorage.clear());
    await page.reload({ waitUntil: 'domcontentloaded' });
    await new Promise((r) => setTimeout(r, 700));
    const f = `${out}/${w}-00-preloader.png`;
    await page.screenshot({ path: f });
    files.push(f);
  }
  await new Promise((r) => setTimeout(r, 3500));
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.round(vp.height * 0.85);
  let i = 1;
  for (let y = 0; y < total; y += step) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await new Promise((r) => setTimeout(r, 900));
    const f = `${out}/${w}-${String(i++).padStart(2, '0')}.png`;
    await page.screenshot({ path: f });
    files.push(f);
    const nt = await page.evaluate(() => document.documentElement.scrollHeight);
    if (y + vp.height >= nt) break;
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  console.log(`${w}: ${files.length} shots, page height ${total}, horizontal overflow ${overflow}px`);
  if (errors.length) console.log('  console:', [...new Set(errors)].slice(0, 10).join('\n  '));
  // contact sheet (thumbnails)
  const tw = vp.width > 800 ? 480 : 250;
  const th = Math.round((tw * vp.height) / vp.width);
  const cols = vp.width > 800 ? 3 : 6;
  const tiles = await Promise.all(files.map(async (f, k) => ({
    input: await sharp(f).resize(tw, th).toBuffer(), left: (k % cols) * (tw + 8), top: Math.floor(k / cols) * (th + 8),
  })));
  const rows = Math.ceil(files.length / cols);
  await sharp({ create: { width: cols * (tw + 8), height: rows * (th + 8), channels: 3, background: '#444' } })
    .composite(tiles).png().toFile(`${out}/sheet-${w}.png`);
  await page.close();
}
await browser.close();
