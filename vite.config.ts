import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { site, SITE_URL, services } from './src/data/site.ts';

/** Injects SEO tags + LocalBusiness/HairSalon JSON-LD from src/data/site.ts (single source of truth). */
function seo(): Plugin {
  const abs = (p: string) => (SITE_URL ? `${SITE_URL}${p}` : p);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HairSalon',
    name: site.name,
    alternateName: site.nameTa,
    description: "Men's beauty parlour in Dharapuram: haircut, hair colouring, facial, D-Tan, groom makeup and more.",
    ...(SITE_URL ? { url: SITE_URL, '@id': `${SITE_URL}/#salon` } : {}),
    image: abs('/og-image.jpg'),
    telephone: site.phone.e164,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    hasMap: site.maps.directions,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: site.rating.value,
      reviewCount: site.rating.count,
      bestRating: 5,
    },
    makesOffer: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name.en } })),
  };
  return {
    name: 'krish-seo',
    transformIndexHtml(html) {
      return html
        .replaceAll('%SITE_URL_CANONICAL%', SITE_URL ? `<link rel="canonical" href="${SITE_URL}/" />` : '')
        .replaceAll('%OG_URL%', SITE_URL ? `<meta property="og:url" content="${SITE_URL}/" />` : '')
        .replaceAll('%OG_IMAGE%', abs('/og-image.jpg'))
        .replace('%JSON_LD%', JSON.stringify(jsonLd).replace(/</g, '\\u003c'));
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seo()],
  build: { target: 'es2020', cssMinify: true },
});
