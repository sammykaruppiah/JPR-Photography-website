/** Home hero: drifting bokeh light, headline entrance, caption lines and optional voiceover. */
import gsap from 'gsap';
import { isLite } from './util';
import { duck } from './audio';

export default function init(root: HTMLElement) {
  const offs: (() => void)[] = [];

  // entrance (waits for the aperture to open on a first visit)
  const enter = () => {
    gsap.fromTo(root.querySelectorAll('[data-hero-in]'), { opacity: 0, y: 46, filter: 'blur(10px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.6, ease: 'expo.out', stagger: 0.13, delay: 0.1, clearProps: 'filter' });
  };
  if (document.documentElement.classList.contains('intro')) {
    gsap.set(root.querySelectorAll('[data-hero-in]'), { opacity: 0 });
    const onOpen = () => enter();
    document.addEventListener('jpr:intro-done', onOpen, { once: true });
    // start a touch early so the text rises while the blades are still moving
    const early = setInterval(() => { if (document.documentElement.classList.contains('intro-opening')) { clearInterval(early); setTimeout(() => { document.removeEventListener('jpr:intro-done', onOpen); enter(); }, 900); } }, 100);
    offs.push(() => clearInterval(early));
  } else enter();

  // caption lines (the voiceover script) — gentle rotation
  const lines = Array.from(root.querySelectorAll<HTMLElement>('.vo-line'));
  let li = 0, voPlaying = false;
  const showLine = (i: number) => lines.forEach((l, k) => l.classList.toggle('is-on', k === i));
  showLine(0);
  const rot = window.setInterval(() => { if (!voPlaying) { li = (li + 1) % lines.length; showLine(li); } }, 4200);
  offs.push(() => clearInterval(rot));

  // voiceover (button is only rendered when the audio file exists)
  const btn = root.querySelector<HTMLButtonElement>('[data-vo-play]');
  let vo: HTMLAudioElement | null = null;
  if (btn) {
    const stop = () => { voPlaying = false; btn.setAttribute('aria-pressed', 'false'); duck(false); };
    btn.addEventListener('click', () => {
      if (!vo) {
        vo = new Audio(btn.dataset.voPlay!);
        // spread the four lines across the recording in proportion to their length
        const w = lines.map((l) => (l.textContent || '').length + 14), total = w.reduce((a, b) => a + b, 0);
        const ends = w.map(((s) => (x: number) => (s += x) / total)(0));
        vo.addEventListener('timeupdate', () => { const p = vo!.currentTime / (vo!.duration || 1); showLine(Math.max(0, ends.findIndex((e) => p < e))); });
        vo.addEventListener('ended', stop);
      }
      if (voPlaying) { vo.pause(); stop(); return; }
      vo.currentTime = 0; voPlaying = true; btn.setAttribute('aria-pressed', 'true'); duck(true);
      vo.play().catch(stop);
    });
    offs.push(() => { vo?.pause(); duck(false); });
  }

  // bokeh
  const canvas = root.querySelector<HTMLCanvasElement>('.hero-bokeh');
  if (canvas && !isLite()) {
    const g = canvas.getContext('2d')!;
    let w = 0, h = 0, raf = 0, on = true;
    const dots = Array.from({ length: innerWidth < 760 ? 16 : 30 }, () => ({
      x: Math.random(), y: Math.random(), r: 0.03 + Math.random() * 0.09, vx: (Math.random() - 0.5) * 0.00018, vy: -0.00006 - Math.random() * 0.00022,
      a: 0.05 + Math.random() * 0.16, hue: Math.random() < 0.72 ? 38 + Math.random() * 10 : 350, ph: Math.random() * 6.28,
    }));
    const size = () => { w = canvas.width = canvas.clientWidth / 2; h = canvas.height = canvas.clientHeight / 2; }; // half-res: soft and cheap
    size();
    window.addEventListener('resize', size);
    let mx = 0, my = 0;
    const mm = (e: MouseEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    window.addEventListener('mousemove', mm, { passive: true });
    const draw = (t: number) => {
      raf = 0;
      if (!on) return;
      g.clearRect(0, 0, w, h);
      g.globalCompositeOperation = 'lighter';
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        if (d.y < -0.2) { d.y = 1.2; d.x = Math.random(); }
        if (d.x < -0.2) d.x = 1.2; if (d.x > 1.2) d.x = -0.2;
        const x = (d.x + mx * d.r * 0.6) * w, y = (d.y + my * d.r * 0.6) * h, r = d.r * Math.min(w, h) * 1.4;
        const a = d.a * (0.7 + 0.3 * Math.sin(t / 1400 + d.ph));
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, `hsla(${d.hue},70%,70%,${a})`); gr.addColorStop(0.7, `hsla(${d.hue},70%,60%,${a * 0.55})`); gr.addColorStop(1, `hsla(${d.hue},70%,60%,0)`);
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(draw); });
    io.observe(canvas);
    offs.push(() => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', size); window.removeEventListener('mousemove', mm); });
  }

  // hero drifts back as you scroll away
  if (!isLite()) gsap.to(root.querySelector('.hero-in'), { yPercent: 22, opacity: 0, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } });

  return () => offs.forEach((f) => f());
}
