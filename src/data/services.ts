/**
 * SERVICES  (edit me)
 * ───────────────────
 * CONFIRM every service with the owner before publishing.
 * Set `enabled: false` to hide a service everywhere (site + enquiry form).
 * No prices are shown anywhere on the site — quotations go out on WhatsApp.
 */
import type { L } from '../lib/i18n';

export type Service = {
  id: string;
  enabled: boolean;
  group: 'wedding' | 'family' | 'pro' | 'addon';
  icon: string; // key in components/Icon.astro
  title: L;
  blurb: L;
  /** Offered as a tick-box in the package builder */
  inBuilder?: 'photo' | 'video' | 'addon';
};

export const serviceGroups: Record<Service['group'], L> = {
  wedding: { ta: 'திருமணம்', en: 'Weddings' },
  family: { ta: 'குடும்ப விழாக்கள்', en: 'Family celebrations' },
  pro: { ta: 'நிறுவனம் & நிகழ்வுகள்', en: 'Business & events' },
  addon: { ta: 'சிறப்புச் சேர்க்கைகள்', en: 'Signature add-ons' },
};

export const services: Service[] = [
  {
    id: 'traditional', enabled: true, group: 'wedding', icon: 'lamp', inBuilder: 'photo',
    title: { ta: 'பாரம்பரிய திருமணப் புகைப்படம்', en: 'Traditional wedding photography' },
    blurb: {
      ta: 'முகூர்த்தம், தாலி கட்டும் நொடி, பெரியவர்களின் ஆசீர்வாதம் — ஒவ்வொரு சடங்கும் முழுமையாக, முறையாக.',
      en: 'Muhurtham, the tying of the thaali, the elders’ blessings — every ritual covered completely and in order.',
    },
  },
  {
    id: 'candid', enabled: true, group: 'wedding', icon: 'heart', inBuilder: 'photo',
    title: { ta: 'கேண்டிட் புகைப்படம்', en: 'Candid photography' },
    blurb: {
      ta: 'போஸ் கொடுக்காத நிஜமான தருணங்கள் — சிரிப்பு, கண்ணீர், கேலி, கொண்டாட்டம்.',
      en: 'The real, unposed moments — laughter, happy tears, teasing and celebration.',
    },
  },
  {
    id: 'film', enabled: true, group: 'wedding', icon: 'film', inBuilder: 'video',
    title: { ta: 'சினிமாட்டிக் திருமணப் படம்', en: 'Cinematic wedding films' },
    blurb: {
      ta: 'உங்கள் திருமணம் ஒரு திரைப்படம் போல — இசையோடு, உணர்வோடு, மீண்டும் மீண்டும் பார்க்கத் தூண்டும் வகையில்.',
      en: 'Your wedding told like cinema — with music and feeling, made to be watched again and again.',
    },
  },
  {
    id: 'video', enabled: true, group: 'wedding', icon: 'video', inBuilder: 'video',
    title: { ta: 'பாரம்பரிய வீடியோ', en: 'Traditional videography' },
    blurb: {
      ta: 'விழா முழுவதும் தொடக்கம் முதல் முடிவு வரை — குடும்பத்தோடு அமர்ந்து பார்க்க.',
      en: 'The full ceremony from beginning to end — for the whole family to sit and watch together.',
    },
  },
  {
    id: 'prepost', enabled: true, group: 'wedding', icon: 'sun', inBuilder: 'photo',
    title: { ta: 'ப்ரீ-வெட்டிங் & போஸ்ட்-வெட்டிங் ஷூட்', en: 'Pre-wedding & post-wedding shoots' },
    blurb: {
      ta: 'திருமணத்துக்கு முன்போ பின்போ — உங்களுக்குப் பிடித்த இடத்தில், உங்கள் கதையைச் சொல்லும் ஷூட்.',
      en: 'Before or after the wedding — a shoot at a place you love, telling your own story.',
    },
  },
  {
    id: 'engagement', enabled: true, group: 'wedding', icon: 'ring', inBuilder: 'photo',
    title: { ta: 'நிச்சயதார்த்தம் & வரவேற்பு', en: 'Engagement & reception' },
    blurb: {
      ta: 'நிச்சயதார்த்தத்தின் முதல் பார்வை முதல் வரவேற்பு மேடை வரை.',
      en: 'From the first glance at the engagement to the reception stage.',
    },
  },
  {
    id: 'birthday', enabled: true, group: 'family', icon: 'cake',
    title: { ta: 'பிறந்தநாள் புகைப்படம்', en: 'Birthday photography' },
    blurb: {
      ta: 'முதல் பிறந்தநாள் முதல் அறுபதாம் கல்யாணம் வரை — வீட்டின் சந்தோஷம் அப்படியே.',
      en: 'From the first birthday to the sixtieth — the joy of the house, just as it was.',
    },
  },
  {
    id: 'baby', enabled: true, group: 'family', icon: 'baby',
    title: { ta: 'குழந்தை & குடும்பப் படங்கள்', en: 'Baby & family portraits' },
    blurb: {
      ta: 'குட்டிக் கைகள், பாட்டியின் மடி, மூன்று தலைமுறை ஒரே சட்டத்தில்.',
      en: 'Tiny hands, a grandmother’s lap, three generations in a single frame.',
    },
  },
  {
    id: 'maternity', enabled: true, group: 'family', icon: 'bangle',
    title: { ta: 'மகப்பேறு & வளைகாப்பு', en: 'Maternity & Valaikappu' },
    blurb: {
      ta: 'வளையல் ஓசையும், தாய்மையின் பொலிவும் — மென்மையான ஒளியில்.',
      en: 'The sound of bangles and the glow of motherhood — in soft, gentle light.',
    },
  },
  {
    id: 'kaathani', enabled: true, group: 'family', icon: 'earring',
    title: { ta: 'காதணி விழா & குடும்ப விழாக்கள்', en: 'Kaathani Vizha & family functions' },
    blurb: {
      ta: 'காதணி விழா, மஞ்சள் நீராட்டு விழா, புதுமனை புகுவிழா — நம் வீட்டு விழாக்கள் எல்லாமே.',
      en: 'Ear-piercing ceremonies, puberty functions, housewarmings — all the celebrations of a Tamil home.',
    },
  },
  {
    id: 'corporate', enabled: true, group: 'pro', icon: 'building',
    title: { ta: 'கார்ப்பரேட் & வணிகப் புகைப்படம்', en: 'Corporate & commercial photography' },
    blurb: {
      ta: 'கடை, நிறுவனம், தயாரிப்பு, திறப்பு விழா — உங்கள் தொழிலுக்கு ஏற்ற தரமான படங்கள்.',
      en: 'Shops, companies, products and inaugurations — polished images for your business.',
    },
  },
  {
    id: 'sports', enabled: true, group: 'pro', icon: 'trophy',
    title: { ta: 'விளையாட்டு & நிகழ்வுகள்', en: 'Sports & event coverage' },
    blurb: {
      ta: 'போட்டிகள், பள்ளி-கல்லூரி விழாக்கள், கலை நிகழ்ச்சிகள் — வேகமான தருணங்களும் தவறாது.',
      en: 'Tournaments, school and college functions, cultural shows — fast moments, never missed.',
    },
  },
  {
    id: 'reels', enabled: true, group: 'addon', icon: 'reel', inBuilder: 'addon',
    title: { ta: 'இன்ஸ்டாகிராம் ரீல்ஸ்', en: 'Instagram reels' },
    blurb: {
      ta: 'பகிர்ந்தவுடன் பேசப்படும் குறும் வீடியோக்கள் — உங்கள் விழாவின் சிறந்த நொடிகள்.',
      en: 'Short vertical films made to be shared — the best seconds of your celebration.',
    },
  },
  {
    id: 'album', enabled: true, group: 'addon', icon: 'album', inBuilder: 'addon',
    title: { ta: 'பிரீமியம் ஆல்பம்', en: 'Premium photo albums' },
    blurb: {
      ta: 'தலைமுறைகள் தாண்டி கையில் புரட்டிப் பார்க்க — நேர்த்தியாக வடிவமைக்கப்பட்ட ஆல்பங்கள்.',
      en: 'Thoughtfully designed albums to hold and turn through for generations.',
    },
  },
  {
    id: 'drone', enabled: true, group: 'addon', icon: 'drone', inBuilder: 'addon',
    title: { ta: 'ட்ரோன் புகைப்படம் & வீடியோ', en: 'Drone photography & videography' },
    blurb: {
      ta: 'மண்டபம், ஊர்வலம், ஊர் — வானிலிருந்து ஒரு பிரம்மாண்டப் பார்வை.',
      en: 'The hall, the procession, the whole town — a grand view from the sky.',
    },
  },
];

export const activeServices = () => services.filter((s) => s.enabled);
