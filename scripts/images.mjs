// Image pipeline: design-source/stock/<key>.jpg → public/images/stock/<key>-<w>.{avif,webp}
// Applies one shared warm/charcoal colour grade so every photo matches the brand.
// Also writes src/data/imageManifest.json (sizes for width/height + srcset).
//
// To swap in the owner's real photos later: drop a file at design-source/stock/<key>.jpg
// (same key as in src/data/images.ts), adjust the crop below if needed, run `npm run images`.
import sharp from 'sharp';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';

const SRC = 'design-source/stock';
const OUT = 'public/images/stock';
mkdirSync(OUT, { recursive: true });

/** crop in source pixels (optional) and the output widths */
const JOBS = {
  hero: { widths: [480, 768, 1280, 1920] },
  tools: { widths: [480, 768, 1280] },
  cut: { crop: { left: 0, top: 700, width: 2400, height: 2400 }, widths: [480, 768, 1280] },
  razor: { crop: { left: 0, top: 400, width: 2400, height: 2700 }, widths: [480, 768, 1280] },
  chair: { crop: { left: 180, top: 160, width: 1100, height: 1400 }, widths: [480, 768, 1100] },
  groom: { widths: [480, 768, 1280, 1920] },
};

const grade = (img) =>
  img
    .modulate({ saturation: 0.62, brightness: 0.86 })
    .linear(1.08, -10) // a touch more contrast, deeper blacks
    .tint({ r: 214, g: 190, b: 150 }); // warm brass cast

const manifest = {};
for (const [key, job] of Object.entries(JOBS)) {
  const file = `${SRC}/${key}.jpg`;
  if (!existsSync(file)) { console.warn('missing', file); continue; }
  let base = sharp(file).rotate();
  if (job.crop) base = base.extract(job.crop);
  const graded = await grade(base).toBuffer({ resolveWithObject: true });
  const { width, height } = graded.info;
  const widths = job.widths.filter((w) => w <= width);
  for (const w of widths) {
    const r = sharp(graded.data).resize({ width: w });
    await r.clone().avif({ quality: 50, effort: 6 }).toFile(`${OUT}/${key}-${w}.avif`);
    await r.clone().webp({ quality: 72 }).toFile(`${OUT}/${key}-${w}.webp`);
  }
  manifest[key] = { width, height, widths };
  console.log(key, width, 'x', height, widths.join(','));
}
writeFileSync('src/data/imageManifest.json', JSON.stringify(manifest, null, 2) + '\n');
