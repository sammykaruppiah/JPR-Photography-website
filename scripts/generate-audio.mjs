/**
 * Generates the site's optional audio with ElevenLabs and saves it to public/audio/.
 *
 *   ELEVENLABS_API_KEY=…  npm run audio            → voiceover + shutter + theme music
 *   ELEVENLABS_API_KEY=…  npm run audio -- voice   → only the Tamil voiceover
 *   (also: shutter, music)
 *
 * Optional:  ELEVENLABS_VOICE_ID=<id of a natural Tamil-Nadu-accent voice from your Voice Library>
 *            ELEVENLABS_MODEL=eleven_v3   (default; eleven_multilingual_v2 also speaks Tamil)
 *
 * The website works without these files: it falls back to on-screen captions,
 * a synthesised shutter and generative ambient music. As soon as a file exists
 * the site uses it automatically on the next build.
 */
import fs from 'node:fs/promises';

const KEY = process.env.ELEVENLABS_API_KEY;
const API = process.env.ELEVENLABS_API_BASE || 'https://api.elevenlabs.io';
const OUT = new URL('../public/audio/', import.meta.url);
const only = process.argv[2];

// The script, with pauses a human narrator would take.
const VOICEOVER = [
  'அம்மாவின் கண்களில் ஒரு துளி ஆனந்தக் கண்ணீர்.',
  'அப்பாவின் முகத்தில் ஒரு சின்னச் சிரிப்பு.',
  'அந்த நொடிக்கு மீண்டும் போகலாமா?',
  'ஜே பி ஆர் போட்டோகிராஃபி, தஞ்சாவூர்.',
].join('\n\n');

async function call(path, body) {
  const res = await fetch(API + path, { method: 'POST', headers: { 'xi-api-key': KEY || 'set-by-proxy', 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`${path} → ${res.status} ${(await res.text()).slice(0, 300)}`);
  return Buffer.from(await res.arrayBuffer());
}
async function save(name, buf) {
  await fs.mkdir(OUT, { recursive: true });
  await fs.writeFile(new URL(name, OUT), buf);
  console.log(`✓ public/audio/${name}  (${(buf.length / 1024).toFixed(0)} KB)`);
}

async function pickVoice() {
  if (process.env.ELEVENLABS_VOICE_ID) return process.env.ELEVENLABS_VOICE_ID;
  // Prefer a Tamil voice already saved in the account; otherwise look in the shared library.
  const h = { 'xi-api-key': KEY || 'set-by-proxy' };
  try {
    const mine = await (await fetch(`${API}/v2/voices?search=tamil&page_size=20`, { headers: h })).json();
    const v = mine.voices?.find((x) => /tamil/i.test(JSON.stringify(x.labels || {}) + x.name + (x.description || '')));
    if (v) { console.log(`Using your voice: ${v.name}`); return v.voice_id; }
    const lib = await (await fetch(`${API}/v1/shared-voices?language=ta&page_size=10&sort=trending`, { headers: h })).json();
    if (lib.voices?.length) console.log('Tamil voices in the library (add one to your account and set ELEVENLABS_VOICE_ID):\n' + lib.voices.map((x) => `  ${x.voice_id}  ${x.name} — ${x.accent || ''} ${x.descriptive || ''}`).join('\n'));
  } catch {}
  throw new Error('No Tamil voice found. Set ELEVENLABS_VOICE_ID to a Tamil (Tamil Nadu accent) voice.');
}

const jobs = {
  async voice() {
    const voice = await pickVoice();
    const buf = await call(`/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
      text: VOICEOVER, model_id: process.env.ELEVENLABS_MODEL || 'eleven_v3', language_code: 'ta',
      voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.35, speed: 0.92 },
    });
    await save('voiceover-ta.mp3', buf);
  },
  async shutter() {
    await save('shutter.mp3', await call('/v1/sound-generation', { text: 'A single soft mechanical DSLR camera shutter click, close and clean, no background noise', duration_seconds: 0.6, prompt_influence: 0.6 }));
  },
  async music() {
    await save('theme.mp3', await call('/v1/music', {
      prompt: 'Original instrumental. Slow, emotional South Indian cinematic underscore for a wedding film: solo veena and soft flute over a warm tanpura drone and gentle strings, raga Mohanam mood, tender and nostalgic, no vocals, no percussion, seamless loop feel.',
      music_length_ms: 60000,
    }));
  },
};

for (const [name, job] of Object.entries(jobs)) {
  if (only && only !== name) continue;
  try { await job(); } catch (e) { console.error(`✗ ${name}: ${e.message}`); process.exitCode = 1; }
}
