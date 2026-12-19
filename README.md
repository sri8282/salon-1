# Krish Men's Beauty Parlour — website

Mobile-first, scroll-animated site. Vite + React + TypeScript + Tailwind CSS v4, GSAP
(ScrollTrigger, SplitText, DrawSVG), Lenis, lucide-react.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # → dist/
npm run preview    # serve the production build
```

## Where things live
| What | File |
|---|---|
| **All business content** (name, address, phone, WhatsApp, hours, rating, services, prices, reviews) | `src/data/site.ts` |
| UI strings, English + Tamil | `src/i18n.ts` |
| Photo map (swap stock → real photos) | `src/data/images.ts` |
| Logo SVG (separately animatable parts) | `src/components/logo/` |
| Design tokens (colours, type scale) | `src/index.css` (`@theme`) |

## Before launch — open TODOs
- [ ] **Pincode**: site uses 638657 (Google); the signboard says 638656 → `site.ts`
- [ ] **WhatsApp**: confirm 093858 08241 is on WhatsApp → `site.ts`
- [ ] **Hours**: opening time unknown; edit the `HOURS` constant → `site.ts`
- [ ] **Prices**: add `price: '₹…'` to any service in `site.ts` to replace "Ask for price"
- [ ] **Tamil**: all Tamil strings need a native-speaker check → `src/i18n.ts`, `site.ts`
- [ ] **SITE_URL**: set after first deploy (canonical, OG image URL, JSON-LD) → `site.ts`, then rebuild
- [ ] Optional: replace stock mood photos with the owner's own photos (below)

## Swapping a photo
1. Put the new image at `design-source/stock/<key>.jpg` (keys: hero, cut, tools, razor, chair, groom).
2. Adjust its crop in `scripts/images.mjs` if needed, run `npm run images`.
3. Update `alt` and set `credit: null` in `src/data/images.ts`; update `CREDITS.md`.

Other scripts: `npm run logo` (re-trace logo), `npm run brand` (favicon, OG image, grain tile).
`node scripts/shots.mjs <url> <outDir>` takes screenshots at 375/390/768/1440 (needs the server running).

## Deploy (free)
**Vercel**: push to GitHub → vercel.com → *Add New Project* → import repo → framework "Vite" is
auto-detected (build `npm run build`, output `dist`) → Deploy. Or from this folder: `npx vercel`.

**Netlify**: app.netlify.com → *Add new site → Import from Git* → build command `npm run build`,
publish directory `dist`. Or drag-and-drop the `dist/` folder onto app.netlify.com/drop.

After deploying: set `SITE_URL` in `src/data/site.ts`, redeploy, then add the URL to the
Google Business Profile "Website" field.

`design-source/` holds the original photos and stock sources. It is **not** published
(only `public/` and the built app are).
