/**
 * PORTFOLIO · FILMS · STORIES · TESTIMONIALS · FAQ · THANJAVUR · INSTAGRAM  (edit me)
 * ───────────────────────────────────────────────────────────────────────────────────
 * PHOTOS: copy JPR's original photos into  src/assets/photos/  and write the file
 * name in the `photo` field (e.g. photo: 'wedding/priya-karthik-01.jpg').
 * They are compressed and resized automatically when the site is built.
 * While `photo` is empty the site shows an elegant "frame awaiting photograph"
 * placeholder — it never pretends to be real client work.
 *
 * VIDEOS: put .mp4 files in  public/media/  and write e.g. '/media/film-01.mp4',
 * or paste a YouTube / Instagram link.
 */
import type { L } from '../lib/i18n';

/* ───────────── Portfolio ───────────── */

export const categories: { id: string; label: L }[] = [
  { id: 'wedding', label: { ta: 'திருமணம்', en: 'Weddings' } },
  { id: 'candid', label: { ta: 'கேண்டிட்', en: 'Candid' } },
  { id: 'prewedding', label: { ta: 'ப்ரீ-வெட்டிங்', en: 'Pre-wedding' } },
  { id: 'family', label: { ta: 'குழந்தை & குடும்பம்', en: 'Baby & family' } },
  { id: 'functions', label: { ta: 'குடும்ப விழாக்கள்', en: 'Family functions' } },
  { id: 'drone', label: { ta: 'ட்ரோன்', en: 'Drone' } },
  { id: 'commercial', label: { ta: 'வணிகம் & நிகழ்வுகள்', en: 'Commercial & events' } },
];

export type Shot = {
  id: string;
  category: string;
  photo: string; // file in src/assets/photos/ — empty = placeholder frame
  caption: L;
  shape?: 'tall' | 'wide' | 'square';
};

const ph = (id: string, category: string, ta: string, en: string, shape: Shot['shape'] = 'tall'): Shot => ({
  id, category, photo: '', caption: { ta, en }, shape,
});

/** Replace these placeholder frames with real photographs. Add as many as you like. */
export const portfolio: Shot[] = [
  ph('w1', 'wedding', 'முகூர்த்த நேரம்', 'The muhurtham', 'tall'),
  ph('c1', 'candid', 'அம்மாவின் ஆனந்தக் கண்ணீர்', "Amma's happy tears", 'wide'),
  ph('p1', 'prewedding', 'திருமணத்துக்கு முன் ஒரு மாலை', 'An evening before the wedding', 'tall'),
  ph('d1', 'drone', 'வானிலிருந்து மண்டபம்', 'The hall from the sky', 'wide'),
  ph('f1', 'family', 'மூன்று தலைமுறை', 'Three generations', 'square'),
  ph('w2', 'wedding', 'தாலி கட்டும் நொடி', 'The moment of the thaali', 'wide'),
  ph('fn1', 'functions', 'வளைகாப்பு', 'Valaikappu', 'tall'),
  ph('c2', 'candid', 'தோழிகளின் கேலி', 'Friends being friends', 'square'),
  ph('cm1', 'commercial', 'திறப்பு விழா', 'An inauguration', 'wide'),
  ph('fn2', 'functions', 'காதணி விழா', 'Kaathani vizha', 'tall'),
  ph('f2', 'family', 'குட்டிக் கைகள்', 'Tiny hands', 'tall'),
  ph('w3', 'wedding', 'வரவேற்பு மாலை', 'Reception evening', 'wide'),
  ph('p2', 'prewedding', 'வயல் வெளியில்', 'Among the paddy fields', 'wide'),
  ph('d2', 'drone', 'ஊர்வலம் — மேலிருந்து', 'The procession, from above', 'tall'),
  ph('cm2', 'commercial', 'விளையாட்டுப் போட்டி', 'Match day', 'square'),
];

/* ───────────── Films & reels ───────────── */

export type Film = {
  id: string;
  kind: 'film' | 'reel'; // film = 16:9 cinematic · reel = 9:16 vertical
  title: L;
  /** '/media/x.mp4', a YouTube link, or an Instagram reel link. Empty = "coming soon" card. */
  src: string;
  poster: string; // file in src/assets/photos/
};

export const films: Film[] = [
  { id: 'showreel', kind: 'film', title: { ta: 'JPR ஷோரீல்', en: 'JPR showreel' }, src: '', poster: '' },
  { id: 'wedding-film', kind: 'film', title: { ta: 'திருமணப் படம்', en: 'A wedding film' }, src: '', poster: '' },
  { id: 'reel-1', kind: 'reel', title: { ta: 'திருமண ரீல்', en: 'Wedding reel' }, src: '', poster: '' },
  { id: 'reel-2', kind: 'reel', title: { ta: 'ப்ரீ-வெட்டிங் ரீல்', en: 'Pre-wedding reel' }, src: '', poster: '' },
  { id: 'reel-3', kind: 'reel', title: { ta: 'ட்ரோன் ரீல்', en: 'Drone reel' }, src: '', poster: '' },
  { id: 'reel-4', kind: 'reel', title: { ta: 'குடும்ப விழா ரீல்', en: 'Family function reel' }, src: '', poster: '' },
];

/** Aerial showreels shown on the drone page. */
export const droneReels: Film[] = [
  { id: 'aerial-wedding', kind: 'film', title: { ta: 'திருமண மண்டபம் — வான்பார்வை', en: 'Wedding venue — aerial' }, src: '', poster: '' },
  { id: 'aerial-land', kind: 'film', title: { ta: 'காவிரி டெல்டா நிலக்காட்சி', en: 'Cauvery delta landscapes' }, src: '', poster: '' },
  { id: 'aerial-commercial', kind: 'film', title: { ta: 'வணிகக் கட்டடங்கள்', en: 'Commercial properties' }, src: '', poster: '' },
];

/** Ground-vs-sky comparison sliders on the drone page (same place, two views). */
export const groundSky: { id: string; title: L; ground: string; sky: string }[] = [
  { id: 'venue', title: { ta: 'திருமண மண்டபம்', en: 'Wedding venue' }, ground: '', sky: '' },
  { id: 'event', title: { ta: 'வெளிப்புற நிகழ்வு', en: 'Outdoor event' }, ground: '', sky: '' },
];

/* ───────────── Wedding stories ───────────── */

export type Story = {
  slug: string;
  /** true = sample layout. Shown with a "sample" ribbon and hidden from search engines. */
  placeholder: boolean;
  couple: L;
  date: L;
  venue: L;
  cover: string;
  intro: L;
  chapters: { title: L; text: L; photos: string[] }[];
  film: string;
};

/**
 * CONFIRM: these two are SAMPLE LAYOUTS, not real weddings. Replace the names,
 * words and photos with a real couple's story (with their permission) and set
 * placeholder: false.
 */
export const stories: Story[] = [
  {
    slug: 'sample-wedding-story',
    placeholder: true,
    couple: { ta: 'மணமக்கள் பெயர்', en: 'The couple’s names' },
    date: { ta: 'திருமண நாள்', en: 'Wedding date' },
    venue: { ta: 'மண்டபம், ஊர்', en: 'Venue, town' },
    cover: '',
    intro: {
      ta: 'இந்தப் பக்கம் ஒரு மாதிரி வடிவம். உண்மையான ஒரு தம்பதியின் கதை — அவர்கள் அனுமதியோடு — இங்கே இடம்பெறும்: எப்படிச் சந்தித்தார்கள், அன்றைய நாள் எப்படி இருந்தது, எந்த நொடி மறக்க முடியாதது.',
      en: 'This page is a sample layout. A real couple’s story — shared with their permission — will live here: how they met, how the day unfolded, and the moment nobody will forget.',
    },
    chapters: [
      {
        title: { ta: 'நிச்சயதார்த்தம்', en: 'The engagement' },
        text: { ta: 'முதல் சடங்கு, முதல் புன்னகை — இங்கே சில வரிகள்.', en: 'The first ritual, the first smile — a few lines go here.' },
        photos: ['', '', ''],
      },
      {
        title: { ta: 'முகூர்த்தம்', en: 'The muhurtham' },
        text: { ta: 'மேளச் சத்தம், அட்சதை மழை, தாலி கட்டும் நொடி.', en: 'The drums, the shower of rice, the moment of the thaali.' },
        photos: ['', '', '', ''],
      },
      {
        title: { ta: 'வரவேற்பு', en: 'The reception' },
        text: { ta: 'விளக்குகள், வாழ்த்துகள், ஆட்டம் பாட்டம்.', en: 'Lights, wishes, music and dancing.' },
        photos: ['', '', ''],
      },
    ],
    film: '',
  },
  {
    slug: 'sample-prewedding-story',
    placeholder: true,
    couple: { ta: 'மணமக்கள் பெயர்', en: 'The couple’s names' },
    date: { ta: 'ஷூட் நாள்', en: 'Shoot date' },
    venue: { ta: 'இடம்', en: 'Location' },
    cover: '',
    intro: {
      ta: 'ப்ரீ-வெட்டிங் கதைக்கான மாதிரி வடிவம். இடம், உடை, அன்றைய நாளின் சுவாரஸ்யங்கள் இங்கே.',
      en: 'A sample layout for a pre-wedding story. The location, the outfits and the little adventures of the day go here.',
    },
    chapters: [
      {
        title: { ta: 'காலை ஒளியில்', en: 'In the morning light' },
        text: { ta: 'சூரியன் எழும் நேரம் — மென்மையான ஒளி.', en: 'Sunrise — and the softest light of the day.' },
        photos: ['', '', ''],
      },
      {
        title: { ta: 'மாலைப் பொழுதில்', en: 'At golden hour' },
        text: { ta: 'பொன் நிற மாலை, நீண்ட நிழல்கள்.', en: 'A golden evening and long shadows.' },
        photos: ['', '', ''],
      },
    ],
    film: '',
  },
];

/* ───────────── Testimonials ─────────────
 * ONLY genuine words from real customers, used with their permission.
 * While this list is empty the site shows an invitation to share feedback instead.
 * Example:
 *   { name: 'Priya & Karthik', place: { ta: 'கும்பகோணம்', en: 'Kumbakonam' },
 *     event: { ta: 'திருமணம்', en: 'Wedding' }, quote: { ta: '…', en: '…' } },
 */
export type Testimonial = { name: string; place: L; event: L; quote: L };
export const testimonials: Testimonial[] = [];

/* ───────────── FAQ ─────────────
 * CONFIRM each answer with the owner. They are written so that nothing
 * (price, delivery time, travel) is promised that has not been agreed.
 */
export const faqs: { q: L; a: L }[] = [
  {
    q: { ta: 'கட்டணம் எவ்வளவு?', en: 'How much does it cost?' },
    a: {
      ta: 'ஒவ்வொரு விழாவும் வேறுபட்டது — நாட்கள், சடங்குகள், தேவையான சேவைகள் இவற்றைப் பொறுத்துக் கட்டணம் மாறும். “பேக்கேஜ் அமைக்க” பக்கத்தில் உங்கள் தேவைகளைத் தேர்ந்தெடுத்து அனுப்புங்கள்; உங்களுக்கான விலைப்பட்டியலை வாட்ஸ்அப்பில் அனுப்புகிறோம்.',
      en: 'Every celebration is different — the cost depends on the number of days, the rituals and the services you need. Choose what you need on the “Build your package” page and we will send a personal quotation on WhatsApp.',
    },
  },
  {
    q: { ta: 'எவ்வளவு நாட்களுக்கு முன் பதிவு செய்ய வேண்டும்?', en: 'How early should we book?' },
    a: {
      ta: 'முகூர்த்த நாட்களில் தேதிகள் விரைவில் நிரம்பிவிடும். தேதி உறுதியானவுடன் வாட்ஸ்அப்பில் கேளுங்கள் — அந்த நாள் காலியாக உள்ளதா என்று உடனே சொல்கிறோம்.',
      en: 'Auspicious dates fill quickly. As soon as your date is fixed, ask us on WhatsApp and we will tell you whether that day is free.',
    },
  },
  {
    q: { ta: 'தஞ்சாவூருக்கு வெளியே வருவீர்களா?', en: 'Do you travel outside Thanjavur?' },
    a: {
      ta: 'உங்கள் விழா நடக்கும் ஊரையும் மண்டபத்தையும் சொல்லுங்கள்; பயண ஏற்பாடுகளைப் பற்றி விலைப்பட்டியலோடு தெரிவிக்கிறோம்.',
      en: 'Tell us the town and venue of your event; we will let you know about travel arrangements along with your quotation.',
    },
  },
  {
    q: { ta: 'படங்களும் வீடியோவும் எப்போது கிடைக்கும்?', en: 'When will we receive our photos and films?' },
    a: {
      ta: 'விழாவின் அளவையும் தேர்ந்தெடுத்த சேவைகளையும் பொறுத்து நேரம் மாறும். உங்கள் விலைப்பட்டியலிலேயே டெலிவரி காலத்தைத் தெளிவாகக் குறிப்பிடுகிறோம்.',
      en: 'It depends on the size of the event and the services chosen. Your quotation will clearly state the delivery timeline.',
    },
  },
  {
    q: { ta: 'பல நாள் விழாக்களை எப்படித் திட்டமிடுவது?', en: 'How do we plan a multi-day event?' },
    a: {
      ta: 'நிச்சயதார்த்தம், முகூர்த்தம், வரவேற்பு என ஒவ்வொரு நாளையும் தனித்தனியாக “பேக்கேஜ் அமைக்க” பக்கத்தில் சேர்க்கலாம். ஒவ்வொரு நாளுக்கும் தேவையான குழுவை நாங்கள் பரிந்துரைக்கிறோம்.',
      en: 'Add each day — engagement, muhurtham, reception — separately on the “Build your package” page. We will suggest the right crew for each day.',
    },
  },
  {
    q: { ta: 'எல்லா இடங்களிலும் ட்ரோன் பறக்க விட முடியுமா?', en: 'Can the drone fly at every location?' },
    a: {
      ta: 'இல்லை. விமான நிலையம், பாதுகாப்புப் பகுதிகள், சில கோயில்கள் மற்றும் பாரம்பரியச் சின்னங்கள் அருகே முன் அனுமதி தேவை; மழை, பலத்த காற்றிலும் பறக்க விட முடியாது. உங்கள் இடத்தைச் சொன்னால் சரிபார்த்துச் சொல்கிறோம்.',
      en: 'No. Prior permission is needed near airports, defence areas, some temples and heritage monuments, and drones cannot fly in rain or strong wind. Tell us your location and we will check.',
    },
  },
  {
    q: { ta: 'ஆல்பம் வடிவமைப்பில் நாங்கள் படங்களைத் தேர்வு செய்யலாமா?', en: 'Can we choose the photos for our album?' },
    a: {
      ta: 'ஆம் — ஆல்பத்தில் இடம்பெறும் படங்களைத் தேர்வு செய்வதில் உங்கள் விருப்பமே முதன்மை. விவரங்களை நேரில் அல்லது வாட்ஸ்அப்பில் பேசலாம்.',
      en: 'Yes — your choice comes first when selecting photos for the album. We can discuss the details in person or on WhatsApp.',
    },
  },
];

/* ───────────── நம்ம தஞ்சை ─────────────
 * JPR's own photographs of Thanjavur's people, culture and landscapes.
 */
export const thanjavur: { id: string; title: L; text: L; photo: string }[] = [
  {
    id: 'periya-kovil',
    title: { ta: 'பெரிய கோயில்', en: 'The Big Temple' },
    text: {
      ta: 'ஆயிரம் ஆண்டுகளாக வானைத் தொடும் விமானம். காலை முதல் ஒளியில் அதன் நிழல் — தஞ்சையின் முதல் புகைப்படம்.',
      en: 'A vimana that has touched the sky for a thousand years. Its silhouette in the first light of morning is Thanjavur’s first photograph.',
    },
    photo: '',
  },
  {
    id: 'kaveri',
    title: { ta: 'காவிரியும் வயல்களும்', en: 'The Cauvery and the fields' },
    text: {
      ta: 'தமிழ்நாட்டின் நெற்களஞ்சியம். பச்சை வயல், நீர் நிறைந்த வாய்க்கால், வரப்பில் நடக்கும் கால்கள்.',
      en: 'The rice bowl of Tamil Nadu. Green paddy, brimming canals and footsteps along the bund.',
    },
    photo: '',
  },
  {
    id: 'kalai',
    title: { ta: 'கலையும் கைவினையும்', en: 'Art and craft' },
    text: {
      ta: 'தலையாட்டி பொம்மை, தஞ்சாவூர் ஓவியம், வீணை, பித்தளைத் தட்டு — கைகளில் வாழும் பாரம்பரியம்.',
      en: 'Thalaiyatti dolls, Tanjore paintings, the veena and the art plate — heritage that lives in the hands of its makers.',
    },
    photo: '',
  },
  {
    id: 'makkal',
    title: { ta: 'நம்ம மக்கள்', en: 'Our people' },
    text: {
      ta: 'பூக்கடைப் பாட்டி, நாதஸ்வர வித்வான், தேர்த் திருவிழாக் கூட்டம் — முகங்கள்தான் ஊரின் உண்மையான அழகு.',
      en: 'The flower seller, the nadaswaram player, the crowd at the temple car festival — faces are the true beauty of a town.',
    },
    photo: '',
  },
  {
    id: 'thiruvizha',
    title: { ta: 'திருவிழாக்கள்', en: 'Festivals' },
    text: {
      ta: 'பொங்கல் கோலம், கார்த்திகை தீபம், மார்கழி இசை — ஆண்டு முழுவதும் கொண்டாட்டம்.',
      en: 'Pongal kolams, Karthigai lamps and the music of Margazhi — a year that never stops celebrating.',
    },
    photo: '',
  },
  {
    id: 'theruvil',
    title: { ta: 'தெருக்களும் வாழ்வும்', en: 'Streets and everyday life' },
    text: {
      ta: 'அதிகாலை டீக்கடை, வாசல் கோலம், சைக்கிளில் பள்ளி செல்லும் பிள்ளைகள்.',
      en: 'The dawn tea stall, the kolam at the doorstep, children cycling to school.',
    },
    photo: '',
  },
];

/* ───────────── Instagram ─────────────
 * Paste links to posts / reels (e.g. 'https://www.instagram.com/p/XXXXXXXX/').
 * They are embedded lazily. While empty, a "follow us" card is shown.
 */
export const instagramPosts: string[] = [];
