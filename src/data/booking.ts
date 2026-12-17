/**
 * ENQUIRY FORM OPTIONS  (edit me)
 * CONFIRM the budget brackets with the owner. They describe the CUSTOMER'S budget only,
 * so that JPR can suggest a suitable package — they are not a price list.
 */
import type { L } from '../lib/i18n';

export const eventTypes: { id: string; label: L }[] = [
  { id: 'wedding', label: { ta: 'திருமணம்', en: 'Wedding' } },
  { id: 'engagement', label: { ta: 'நிச்சயதார்த்தம்', en: 'Engagement' } },
  { id: 'reception', label: { ta: 'வரவேற்பு', en: 'Reception' } },
  { id: 'prewedding', label: { ta: 'ப்ரீ / போஸ்ட்-வெட்டிங் ஷூட்', en: 'Pre / post-wedding shoot' } },
  { id: 'valaikappu', label: { ta: 'வளைகாப்பு / மகப்பேறு', en: 'Valaikappu / maternity' } },
  { id: 'kaathani', label: { ta: 'காதணி விழா', en: 'Kaathani vizha' } },
  { id: 'birthday', label: { ta: 'பிறந்தநாள்', en: 'Birthday' } },
  { id: 'family', label: { ta: 'குழந்தை / குடும்பப் படங்கள்', en: 'Baby / family portraits' } },
  { id: 'function', label: { ta: 'மற்ற குடும்ப விழா', en: 'Other family function' } },
  { id: 'corporate', label: { ta: 'கார்ப்பரேட் / வணிகம்', en: 'Corporate / commercial' } },
  { id: 'sports', label: { ta: 'விளையாட்டு / நிகழ்வு', en: 'Sports / event' } },
];

/** Names for each day of a multi-day celebration. */
export const occasions: L[] = [
  { ta: 'நிச்சயதார்த்தம்', en: 'Engagement' },
  { ta: 'பந்தக்கால் / நலங்கு', en: 'Panthakaal / Nalangu' },
  { ta: 'மாப்பிள்ளை அழைப்பு', en: 'Mappillai azhaippu' },
  { ta: 'முகூர்த்தம்', en: 'Muhurtham' },
  { ta: 'வரவேற்பு', en: 'Reception' },
  { ta: 'ப்ரீ-வெட்டிங் ஷூட்', en: 'Pre-wedding shoot' },
  { ta: 'போஸ்ட்-வெட்டிங் ஷூட்', en: 'Post-wedding shoot' },
  { ta: 'விழா நாள்', en: 'Function day' },
  { ta: 'மற்றவை', en: 'Other' },
];

export const dayParts: L[] = [
  { ta: 'அதிகாலை / காலை', en: 'Early morning / morning' },
  { ta: 'மதியம்', en: 'Afternoon' },
  { ta: 'மாலை / இரவு', en: 'Evening / night' },
  { ta: 'முழு நாள்', en: 'Full day' },
];

export const albumOptions: L[] = [
  { ta: 'ஆல்பம் வேண்டாம்', en: 'No album' },
  { ta: '1 ஆல்பம்', en: '1 album' },
  { ta: '2 ஆல்பங்கள் (இரு வீட்டாருக்கும்)', en: '2 albums (one for each family)' },
  { ta: '3 அல்லது அதற்கு மேல்', en: '3 or more' },
];

export const guestOptions: L[] = [
  { ta: '200-க்குள்', en: 'Under 200' },
  { ta: '200 – 500', en: '200 – 500' },
  { ta: '500 – 1000', en: '500 – 1000' },
  { ta: '1000-க்கு மேல்', en: 'More than 1000' },
];

export const budgets: L[] = [
  { ta: 'இன்னும் முடிவு செய்யவில்லை', en: 'Not decided yet' },
  { ta: '₹50,000-க்குள்', en: 'Under ₹50,000' },
  { ta: '₹50,000 – ₹1 லட்சம்', en: '₹50,000 – ₹1 lakh' },
  { ta: '₹1 – 2 லட்சம்', en: '₹1 – 2 lakh' },
  { ta: '₹2 – 4 லட்சம்', en: '₹2 – 4 lakh' },
  { ta: '₹4 லட்சத்துக்கு மேல்', en: 'Above ₹4 lakh' },
];

/* Drone enquiry */
export const droneShootTypes: L[] = [
  { ta: 'திருமணம் / மண்டபம்', en: 'Wedding / venue' },
  { ta: 'வெளிப்புற நிகழ்வு', en: 'Outdoor event' },
  { ta: 'நிலக்காட்சி / சுற்றுலா', en: 'Landscape / travel' },
  { ta: 'வணிகக் கட்டடம் / ரியல் எஸ்டேட்', en: 'Commercial property / real estate' },
  { ta: 'கட்டுமானப் பணி / நிலம்', en: 'Construction site / land' },
  { ta: 'மற்றவை', en: 'Other' },
];
export const droneOutputs: L[] = [
  { ta: 'வான்வழிப் புகைப்படங்கள்', en: 'Aerial photographs' },
  { ta: 'வான்வழி வீடியோ', en: 'Aerial video' },
  { ta: 'ரீல்ஸ்', en: 'Reels' },
];
export const permissionStates: L[] = [
  { ta: 'அனுமதி பெற்றுவிட்டோம்', en: 'We already have permission' },
  { ta: 'இன்னும் கேட்கவில்லை', en: 'Not asked yet' },
  { ta: 'தெரியவில்லை — உதவி தேவை', en: 'Not sure — please guide us' },
];
