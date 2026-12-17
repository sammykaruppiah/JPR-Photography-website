/** "A photograph becomes a film": a still print grows into a moving, letterboxed frame as you scroll. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isLite } from './util';
import { shutter } from './audio';

export default function init(root: HTMLElement) {
  const print = root.querySelector<HTMLElement>('.pf-print')!;
  const video = root.querySelector<HTMLVideoElement>('video');
  const tc = root.querySelector<HTMLElement>('[data-tc]');
  let film = false, t0 = 0, raf = 0;
  const tick = () => {
    if (!film) return;
    const s = (performance.now() - t0) / 1000, f = Math.floor((s % 1) * 24);
    if (tc) tc.textContent = `00:00:${String(Math.floor(s) % 60).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
    raf = requestAnimationFrame(tick);
  };
  const setFilm = (on: boolean) => {
    if (on === film) return;
    film = on;
    root.classList.toggle('is-film', on);
    if (on) { t0 = performance.now(); tick(); shutter(); video?.play().catch(() => {}); } else { cancelAnimationFrame(raf); video?.pause(); }
  };

  if (isLite()) {
    const io = new IntersectionObserver(([e]) => setFilm(e.isIntersecting), { threshold: 0.5 });
    io.observe(print);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }

  const tl = gsap.timeline({
    scrollTrigger: { trigger: root, start: 'top top', end: '+=220%', pin: root.querySelector('.pf-pin'), scrub: 0.5, onUpdate: (s) => setFilm(s.progress > 0.5 && s.progress < 0.995) },
  });
  tl.fromTo(print, { scale: 0.44, yPercent: 8, rotate: -5, borderWidth: 16, borderBottomWidth: 54, borderRadius: 4 }, { scale: 1, yPercent: 0, rotate: 0, borderWidth: 0, borderBottomWidth: 0, borderRadius: 0, duration: 1, ease: 'power2.inOut' }, 0)
    .to(root.querySelector('.pf-a'), { opacity: 0, y: -40, duration: 0.3 }, 0.1)
    .to(root.querySelector('.pf-sign'), { opacity: 0, duration: 0.2 }, 0.15)
    .fromTo(root.querySelectorAll('.pf-bar'), { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: 'power2.out' }, 0.8)
    .fromTo(root.querySelector('.pf-hud'), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.95)
    .fromTo(root.querySelector('.pf-b'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35 }, 1.0)
    .to({}, { duration: 0.6 });
  return () => { cancelAnimationFrame(raf); tl.scrollTrigger?.kill(); tl.kill(); ScrollTrigger.refresh(); };
}
