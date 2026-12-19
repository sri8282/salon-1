// ─────────────────────────────────────────────────────────────────────────────
// ALL business content lives here. Edit this file to change what the site says.
// Nothing here is invented: unknown facts are marked TODO instead of guessed.
// ─────────────────────────────────────────────────────────────────────────────

export type Bi = { en: string; ta: string };

/** Public URL once deployed, e.g. "https://krish-salon.vercel.app" (no trailing slash).
 *  TODO: set after the first deploy; used for canonical URL, Open Graph and JSON-LD. */
export const SITE_URL = '';

/** TODO: opening time is unknown. Edit this one constant when you know the full hours. */
export const HOURS: Bi = {
  en: 'Open daily · till 10 PM',
  ta: 'தினமும் திறந்திருக்கும் · இரவு 10 மணி வரை',
};

const PHONE_E164 = '+919385808241';

export const site = {
  name: "Krish Men's Beauty Parlour",
  shortName: 'Krish',
  nameTa: 'க்ரிஷ் மென்ஸ் பியூட்டி பார்லர்',
  type: "Men's beauty parlour / salon",

  address: {
    street: 'Housing Unit, Bishop College Road, Kongu Nagar',
    locality: 'Dharapuram',
    region: 'Tamil Nadu',
    // TODO: confirm the pincode. Google lists 638657; the shop's signboard says 638656.
    postalCode: '638657',
    country: 'IN',
  },
  plusCode: 'PGH9+J6 Dharapuram',

  phone: {
    display: '093858 08241',
    e164: PHONE_E164,
    href: `tel:${PHONE_E164}`,
  },
  // TODO: confirm this number is on WhatsApp.
  whatsapp: {
    number: '919385808241',
    href: 'https://wa.me/919385808241',
  },

  rating: { value: 4.8, count: 94, source: 'Google' },
  regularsYears: 5, // from a Google review: "regular customer for more than 5 years"

  hours: HOURS,

  maps: {
    directions:
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent("Krish Men's Beauty Parlour PGH9+J6 Dharapuram"),
    embed:
      'https://www.google.com/maps?output=embed&q=' +
      encodeURIComponent('PGH9+J6 Dharapuram, Tamil Nadu'),
  },
} as const;

export const fullAddress = `${site.address.street}, ${site.address.locality}, ${site.address.region} ${site.address.postalCode}`;

/** WhatsApp link with a pre-filled message. */
export const waLink = (text: string) => `${site.whatsapp.href}?text=${encodeURIComponent(text)}`;

// ── Services ────────────────────────────────────────────────────────────────
// Prices are NOT known. Leave `price` undefined to show "Ask for price".
// When you know a price, add e.g. price: '₹150' (shown as-is).
// TODO(ta): service names + lines in Tamil need native-speaker review.
export type ServiceIcon =
  | 'scissors' | 'palette' | 'hand' | 'sparkles' | 'sun' | 'shield' | 'droplets' | 'smile' | 'crown';

export type Service = {
  id: string;
  name: Bi;
  line: Bi;
  icon: ServiceIcon;
  price?: string;
};

export const services: Service[] = [
  {
    id: 'haircut',
    icon: 'scissors',
    name: { en: 'Haircut', ta: 'முடி வெட்டுதல்' },
    line: { en: 'A clean, sharp cut, shaped to suit you.', ta: 'உங்களுக்கு ஏற்ற நேர்த்தியான, கூர்மையான கட்.' },
  },
  {
    id: 'hair-coloring',
    icon: 'palette',
    name: { en: 'Hair Coloring', ta: 'ஹேர் கலரிங்' },
    line: { en: 'Cover greys or try a new shade.', ta: 'நரையை மறைக்க அல்லது புதிய நிறம் முயற்சிக்க.' },
  },
  {
    id: 'head-massage',
    icon: 'hand',
    name: { en: 'Head Massage', ta: 'தலை மசாஜ்' },
    line: { en: 'Unwind and release the tension.', ta: 'மன அழுத்தம் குறைய ஓய்வான மசாஜ்.' },
  },
  {
    id: 'facial',
    icon: 'sparkles',
    name: { en: 'Facial', ta: 'ஃபேஷியல்' },
    line: { en: 'Refresh tired, dull skin.', ta: 'சோர்வான சருமத்திற்குப் புத்துணர்ச்சி.' },
  },
  {
    id: 'bleach',
    icon: 'sun',
    name: { en: 'Bleach', ta: 'ப்ளீச்' },
    line: { en: 'An even, brighter look.', ta: 'சீரான, பொலிவான தோற்றம்.' },
  },
  {
    id: 'd-tan',
    icon: 'shield',
    name: { en: 'D-Tan', ta: 'டி-டேன்' },
    line: { en: 'Lift sun tan from face and neck.', ta: 'முகம், கழுத்தில் வெயில் கருமையை நீக்க.' },
  },
  {
    id: 'scrub',
    icon: 'droplets',
    name: { en: 'Scrub', ta: 'ஸ்க்ரப்' },
    line: { en: 'Clear away dead skin.', ta: 'இறந்த செல்களை நீக்கும் ஸ்க்ரப்.' },
  },
  {
    id: 'face-massage',
    icon: 'smile',
    name: { en: 'Face Massage', ta: 'முக மசாஜ்' },
    line: { en: 'Relax the face, boost the glow.', ta: 'முகத்திற்கு ஓய்வும் பொலிவும்.' },
  },
  {
    id: 'groom-makeup',
    icon: 'crown',
    name: { en: 'Groom Makeup', ta: 'மணமகன் மேக்கப்' },
    line: { en: 'Look your best on your big day.', ta: 'உங்கள் திருமண நாளில் சிறந்த தோற்றம்.' },
  },
];

// ── Reviews (real, from Google Reviews; first name + last initial) ──────────
export const reviews = [
  {
    author: 'Barath K.',
    text: 'Wonderful and amazing work, saloon looks very neat and clean... Krish bro did his job very well. Highly recommended.',
  },
  {
    author: 'Mohammed I.',
    text: 'More than two years as regular customer. Good and satisfying haircut each and every time. The best hair stylist in and around Dharapuram.',
  },
  {
    author: 'Kalidas S.',
    text: 'As a regular customer for more than 5 years, satisfying each & every time. Very professional & experienced stylist.',
  },
] as const;

// Google's review summary topics. TODO(ta): review Tamil.
export const reviewChips: Bi[] = [
  { en: 'Well maintained', ta: 'நன்கு பராமரிக்கப்படுகிறது' },
  { en: 'Highly professional stylist', ta: 'மிகவும் தொழில்முறை ஸ்டைலிஸ்ட்' },
  { en: 'Friendly staff', ta: 'நட்பான ஊழியர்கள்' },
  { en: 'Affordable', ta: 'நியாயமான விலை' },
  { en: 'Best salon in Dharapuram', ta: 'தாராபுரத்தின் சிறந்த சலூன்' },
];
