/**
 * Sound for the site.
 *  - Ambient music: an original generative piece synthesised in the browser
 *    (tanpura-like drone + soft plucked notes in Mohanam). If public/audio/theme.mp3
 *    exists (e.g. made with ElevenLabs via `npm run audio`) that file is used instead.
 *  - Camera shutter: synthesised, or public/audio/shutter.mp3 when present.
 *  - Voiceover: public/audio/voiceover-ta.mp3 when present.
 * Nothing plays until the visitor asks for it.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let timer = 0;
let themeEl: HTMLAudioElement | null = null;
let shutterBuf: AudioBuffer | null = null;
let playing = false;

const base = () => document.body.dataset.base || '/';
const flag = (k: string) => document.body.dataset[k] === '1';

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export const isPlaying = () => playing;
export const wantsSound = () => { try { return localStorage.getItem('jpr-sound') === 'on'; } catch { return false; } };
const remember = (on: boolean) => { try { localStorage.setItem('jpr-sound', on ? 'on' : 'off'); } catch {} };

function startSynth() {
  const c = ac();
  if (!c || !master) return;
  musicGain = c.createGain();
  musicGain.gain.value = 0;
  musicGain.gain.linearRampToValueAtTime(0.5, c.currentTime + 4);

  // gentle space: two cross-fed delays
  const dl = c.createDelay(1), dr = c.createDelay(1), fb = c.createGain(), wet = c.createGain();
  dl.delayTime.value = 0.37; dr.delayTime.value = 0.53; fb.gain.value = 0.42; wet.gain.value = 0.5;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
  dl.connect(dr); dr.connect(fb); fb.connect(lp); lp.connect(dl);
  dl.connect(wet); dr.connect(wet); wet.connect(musicGain);
  musicGain.connect(master);

  // drone: Sa – Pa – Sa
  const SA = 146.83;
  [[SA, 0.05], [SA * 1.5, 0.028], [SA * 2, 0.035], [SA / 2, 0.06]].forEach(([f, g], i) => {
    [-4, 4].forEach((det) => {
      const o = c.createOscillator(); o.type = i === 3 ? 'sine' : 'sawtooth'; o.frequency.value = f; o.detune.value = det;
      const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 520; fl.Q.value = 0.6;
      const gn = c.createGain(); gn.gain.value = g;
      const lfo = c.createOscillator(); lfo.frequency.value = 0.05 + i * 0.023;
      const lg = c.createGain(); lg.gain.value = g * 0.5;
      lfo.connect(lg); lg.connect(gn.gain);
      o.connect(fl); fl.connect(gn); gn.connect(musicGain!);
      o.start(); lfo.start();
      nodes.push(o, lfo);
    });
  });

  // plucks in Mohanam (S R2 G3 P D2)
  const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19];
  let last = 4;
  const pluck = () => {
    if (!ctx || !musicGain) return;
    last = Math.max(0, Math.min(scale.length - 1, last + Math.round((Math.random() - 0.5) * 4)));
    const f = SA * 2 * Math.pow(2, scale[last] / 12), t = ctx.currentTime + 0.02;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 0.985, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.09);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.11, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t + 3.4);
    o.connect(g); g.connect(musicGain); g.connect(dl);
    o.start(t); o.stop(t + 3.6);
    timer = window.setTimeout(pluck, 1700 + Math.random() * 3600);
  };
  timer = window.setTimeout(pluck, 1500);
}
const nodes: OscillatorNode[] = [];

export function startMusic(save = true) {
  if (playing) return;
  playing = true;
  if (save) remember(true);
  if (flag('theme')) {
    themeEl = themeEl || new Audio(base() + 'audio/theme.mp3');
    themeEl.loop = true; themeEl.volume = 0.45;
    themeEl.play().catch(() => { playing = false; sync(); });
  } else startSynth();
  sync();
}

export function stopMusic(save = true) {
  if (save) remember(false);
  playing = false;
  clearTimeout(timer);
  themeEl?.pause();
  if (ctx && musicGain) {
    const g = musicGain; musicGain = null;
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
    const old = nodes.splice(0);
    setTimeout(() => { old.forEach((n) => { try { n.stop(); } catch {} }); g.disconnect(); }, 2000);
  }
  sync();
}

export function duck(on: boolean) {
  if (themeEl) themeEl.volume = on ? 0.12 : 0.45;
  if (ctx && musicGain) musicGain.gain.setTargetAtTime(on ? 0.12 : 0.5, ctx.currentTime, 0.5);
}

/** Subtle camera shutter. Only audible once the visitor has turned sound on. */
export async function shutter(force = false) {
  if (!force && !playing) return;
  const c = ac();
  if (!c || !master) return;
  if (flag('shutter')) {
    try {
      shutterBuf = shutterBuf || (await c.decodeAudioData(await (await fetch(base() + 'audio/shutter.mp3')).arrayBuffer()));
      const s = c.createBufferSource(); s.buffer = shutterBuf;
      const g = c.createGain(); g.gain.value = 0.6; s.connect(g); g.connect(master); s.start();
      return;
    } catch {}
  }
  const t = c.currentTime;
  const noise = c.createBuffer(1, c.sampleRate * 0.05, c.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.2);
  [0, 0.085].forEach((off, i) => {
    const s = c.createBufferSource(); s.buffer = noise;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = i ? 2400 : 3600; bp.Q.value = 0.9;
    const g = c.createGain(); g.gain.value = i ? 0.3 : 0.42;
    s.connect(bp); bp.connect(g); g.connect(master!); s.start(t + off);
  });
  const o = c.createOscillator(); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.07);
  const g = c.createGain(); g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.1);
}

/** Soft whoosh used for cinematic transitions. */
export function whoosh() {
  if (!playing) return;
  const c = ac();
  if (!c || !master) return;
  const t = c.currentTime, len = 1.1;
  const buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
  f.frequency.setValueAtTime(220, t); f.frequency.exponentialRampToValueAtTime(1900, t + len * 0.6); f.frequency.exponentialRampToValueAtTime(300, t + len);
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + len * 0.5); g.gain.linearRampToValueAtTime(0, t + len);
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}

function sync() {
  document.querySelectorAll<HTMLElement>('[data-sound]').forEach((b) => b.setAttribute('aria-pressed', String(playing)));
}

export function bindSoundButtons() {
  sync();
  document.querySelectorAll<HTMLElement>('[data-sound]').forEach((b) => {
    if (b.dataset.bound) return;
    b.dataset.bound = '1';
    b.addEventListener('click', () => (playing ? stopMusic() : startMusic()));
  });
}

// Be a polite guest: go quiet when the tab is hidden.
document.addEventListener('visibilitychange', () => {
  if (!playing) return;
  if (document.hidden) { themeEl?.pause(); ctx?.suspend(); } else { themeEl?.play().catch(() => {}); ctx?.resume(); }
});
