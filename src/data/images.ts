// One map of every photo on the site. These are MOOD images (free Unsplash stock),
// never presented as this salon or its team. See CREDITS.md.
//
// To swap one for the owner's real photo: put the file at design-source/stock/<key>.jpg,
// run `npm run images`, and update `alt` (and `credit` → null) below.
import manifest from './imageManifest.json';

export type ImageKey = keyof typeof manifest;

export type SiteImage = {
  key: ImageKey;
  alt: string;
  /** focal point for object-position on narrow crops */
  focus?: string;
  credit: { photographer: string; url: string } | null;
};

export const images: Record<ImageKey, SiteImage> = {
  hero: {
    key: 'hero',
    alt: 'Hands crossing a barber comb and scissors',
    focus: '50% 55%',
    credit: { photographer: 'Eugene Chystiakov', url: 'https://unsplash.com/photos/z_IMsJI_0jo' },
  },
  cut: {
    key: 'cut',
    alt: 'Close-up of scissors and comb trimming hair',
    focus: '55% 45%',
    credit: { photographer: 'David Cano Soriano', url: 'https://unsplash.com/photos/a-man-getting-his-hair-cut-with-a-comb-and-scissors-Z4ZS4Ry6E-U' },
  },
  tools: {
    key: 'tools',
    alt: 'Clippers, shears and a comb laid out on slate',
    focus: '45% 60%',
    credit: { photographer: 'Andrea Donato', url: 'https://unsplash.com/photos/hair-clippers-and-grooming-tools-MNu0n-3BIKs' },
  },
  razor: {
    key: 'razor',
    alt: 'A straight razor lining up a fade',
    focus: '50% 40%',
    credit: { photographer: 'Agustin Fernandez', url: 'https://unsplash.com/photos/barber-trimming-hair-with-straight-razor-1Pmp9uxK8X8' },
  },
  chair: {
    key: 'chair',
    alt: 'A tufted leather barber chair',
    focus: '50% 50%',
    credit: { photographer: 'Mustafa Sheikhmouss', url: 'https://unsplash.com/photos/barber-chairs-in-modern-salon-k79pEH5HB84' },
  },
  groom: {
    key: 'groom',
    alt: 'Makeup brushes against a dark background',
    focus: '55% 50%',
    credit: { photographer: 'ROCCO STOPPOLONI', url: 'https://unsplash.com/photos/brown-and-black-makeup-brush-FRBkG30Cu0c' },
  },
};

export const imageMeta = manifest;
