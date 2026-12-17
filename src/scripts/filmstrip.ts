/**
 * 3D filmstrip. Underneath it is an ordinary, accessible horizontal scroller (touch, keyboard,
 * scroll-snap); on capable devices each frame is bent around a drum in 3D as it passes.
 */
import { isLite, clamp } from './util';

export default function init(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('.fs-track')!;
  const items = Array.from(track.querySelectorAll<HTMLElement>('.fs-item'));
  const bar = root.querySelector<HTMLElement>('.fs-progress i');
  const offs: (() => void)[] = [];
  let raf = 0;
  const bend = !isLite();
  if (bend) root.classList.add('is-3d');

  const update = () => {
    raf = 0;
    const mid = track.scrollLeft + track.clientWidth / 2, half = track.clientWidth / 2;
    if (bend) for (const it of items) {
      const n = clamp((it.offsetLeft + it.offsetWidth / 2 - mid) / half, -1.6, 1.6);
      const a = Math.abs(n);
      it.style.transform = `perspective(1100px) translateZ(${-a * a * 130}px) rotateY(${n * -38}deg)`;
      it.style.opacity = String(clamp(1.25 - a * 0.6, 0.2, 1));
    }
    if (bar) bar.style.transform = `scaleX(${clamp(track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth), 0.04, 1)})`;
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(update); };
  track.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  update();

  // drag with the mouse
  let down = false, moved = 0, sx = 0, sl = 0;
  const md = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; track.classList.add('is-drag'); };
  const mv = (e: PointerEvent) => { if (!down) return; moved = Math.abs(e.clientX - sx); track.scrollLeft = sl - (e.clientX - sx); };
  const up = () => { down = false; track.classList.remove('is-drag'); };
  track.addEventListener('pointerdown', md); window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  track.addEventListener('click', (e) => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } }, true);

  const step = () => (items[0]?.offsetWidth || 300) + 24;
  root.querySelectorAll<HTMLElement>('[data-fs]').forEach((b) => b.addEventListener('click', () => track.scrollBy({ left: (b.dataset.fs === 'next' ? 1 : -1) * step(), behavior: 'smooth' })));

  // start a little way in so both directions invite a swipe
  if (items[1]) track.scrollLeft = items[1].offsetLeft - (track.clientWidth - items[1].offsetWidth) / 2;

  offs.push(() => { cancelAnimationFrame(raf); window.removeEventListener('resize', req); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); });
  return () => offs.forEach((f) => f());
}
