/**
 * ─────────────────────────────────────────────────────────────
 *  JPR PHOTOGRAPHY — BUSINESS DETAILS  (edit me)
 * ─────────────────────────────────────────────────────────────
 *  Everything a visitor can read about the business lives in
 *  the files of this folder. Change text here, rebuild, done.
 *
 *  ⚠  Items marked  CONFIRM  must be checked by the owner
 *     before the site is published.
 */
import type { L } from '../lib/i18n';

export const site = {
  name: 'JPR Photography',
  nameTa: 'ஜே பி ஆர் போட்டோகிராஃபி',
  city: { ta: 'தஞ்சாவூர்', en: 'Thanjavur' } as L,
  region: { ta: 'தமிழ்நாடு', en: 'Tamil Nadu' } as L,

  /** WhatsApp / phone — digits only, with country code. */
  whatsapp: '919894230018',
  phoneDisplay: '+91 98942 30018',
  phoneHref: 'tel:+919894230018',

  instagramHandle: 'jprphotography_tn49',
  instagramUrl: 'https://www.instagram.com/jprphotography_tn49/',

  /**
   * CONFIRM: studio street address. Leave empty to show only the city.
   * The map and the directions button use `mapsQuery`.
   */
  address: { ta: '', en: '' } as L,
  mapsQuery: 'JPR Photography, Thanjavur, Tamil Nadu',

  /** CONFIRM: optional email address. Empty = hidden. */
  email: '',

  /** CONFIRM: working hours. Empty = hidden. */
  hours: { ta: '', en: '' } as L,

  headline: { ta: 'அந்த நொடி, மீண்டும்.', en: 'Back to that moment.' } as L,
  tagline: {
    ta: 'திருமணம் முதல் குடும்ப விழாக்கள் வரை — தஞ்சையின் மண்வாசனையோடு, சினிமா நயத்தோடு.',
    en: 'Weddings, family celebrations and films — photographed with the warmth of Thanjavur and the craft of cinema.',
  } as L,

  /** The voiceover script. Also shown as on-screen captions in the hero. */
  voiceover: [
    { ta: 'அம்மாவின் கண்களில் ஒரு துளி ஆனந்தக் கண்ணீர்.', en: "A single tear of joy in Amma's eyes." },
    { ta: 'அப்பாவின் முகத்தில் ஒரு சின்னச் சிரிப்பு.', en: "A small smile on Appa's face." },
    { ta: 'அந்த நொடிக்கு மீண்டும் போகலாமா?', en: 'Shall we go back to that moment?' },
    { ta: 'ஜே பி ஆர் போட்டோகிராஃபி, தஞ்சாவூர்.', en: 'JPR Photography, Thanjavur.' },
  ] as L[],

  /**
   * Hero media. Put a photo in src/assets/photos/ and write its file name
   * here (e.g. 'hero.jpg'). For a background film put an .mp4 in
   * public/media/ and write e.g. '/media/hero.mp4'.
   */
  hero: { photo: '', video: '' },

  /** "Photograph becomes a film" section on the home page. */
  photoToFilm: { photo: '', video: '' },
};

export const waLink = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
export const mapsDirections = () =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.mapsQuery)}`;
export const mapsEmbed = () => `https://www.google.com/maps?q=${encodeURIComponent(site.mapsQuery)}&output=embed`;

export const nav: { href: string; label: L }[] = [
  { href: '/portfolio/', label: { ta: 'படைப்புகள்', en: 'Portfolio' } },
  { href: '/films/', label: { ta: 'திரைப்படங்கள்', en: 'Films & Reels' } },
  { href: '/stories/', label: { ta: 'திருமணக் கதைகள்', en: 'Wedding Stories' } },
  { href: '/services/', label: { ta: 'சேவைகள்', en: 'Services' } },
  { href: '/drone/', label: { ta: 'ட்ரோன்', en: 'Drone' } },
  { href: '/thanjavur/', label: { ta: 'நம்ம தஞ்சை', en: 'Namma Thanjai' } },
  { href: '/contact/', label: { ta: 'தொடர்பு', en: 'Contact' } },
];
