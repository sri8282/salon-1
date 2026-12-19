// Generates favicon, apple-touch-icon, OG image and the paper-grain tile from the traced logo.
// Run: npm run brand
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';

const src = readFileSync('src/components/logo/logoPaths.ts', 'utf8');
const VB = JSON.parse(src.match(/LOGO_VIEWBOX = (".*?");/)[1]);
const PATHS = JSON.parse(src.match(/LOGO_PATHS = (\{[\s\S]*?\}) as const/)[1]);
const INK = '#0E0D0C', PAPER = '#F2EDE4', BRASS = '#C9A86A';
const all = (fill) => Object.values(PATHS).map((d) => `<path fill="${fill}" fill-rule="evenodd" d="${d}"/>`).join('');

// favicon: mustache in brass on charcoal
const mustache = `<path fill="${BRASS}" fill-rule="evenodd" d="${PATHS.mustache}"/>`;
const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${INK}"/><g transform="translate(5 21) scale(0.15) translate(-368 -472)">${mustache}</g></svg>`;
writeFileSync('public/favicon.svg', fav);
await sharp(Buffer.from(fav)).resize(32, 32).png().toFile('public/favicon-32.png');
await sharp(Buffer.from(fav.replace('rx="14"', 'rx="0"'))).resize(180, 180).png().toFile('public/apple-touch-icon.png');

// OG image 1200x630: logo + line of text
const [, , vw, vh] = VB.split(' ').map(Number);
const lw = 640, lh = (lw * vh) / vw;
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${INK}"/>
  <rect x="24" y="24" width="1152" height="582" fill="none" stroke="${BRASS}" stroke-opacity="0.35" stroke-width="2"/>
  <svg x="${(1200 - lw) / 2}" y="70" width="${lw}" height="${lh}" viewBox="${VB}">${all(PAPER)}</svg>
  <text x="600" y="560" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="30" font-weight="700" letter-spacing="6" fill="${BRASS}">MEN'S SALON · DHARAPURAM · 4.8★ ON GOOGLE</text>
</svg>`;
await sharp(Buffer.from(og)).jpeg({ quality: 86, mozjpeg: true }).toFile('public/og-image.jpg');

// paper grain: soft monochrome noise with alpha
const N = 128;
const buf = Buffer.alloc(N * N * 4);
for (let i = 0; i < N * N; i++) {
  const v = Math.random() * 255;
  buf[i * 4] = buf[i * 4 + 1] = buf[i * 4 + 2] = v > 127 ? 255 : 0;
  buf[i * 4 + 3] = Math.abs(v - 127) * 1.2;
}
await sharp(buf, { raw: { width: N, height: N, channels: 4 } }).blur(0.5).webp({ quality: 40, alphaQuality: 40 }).toFile('public/images/grain.webp');
console.log('brand assets written');
