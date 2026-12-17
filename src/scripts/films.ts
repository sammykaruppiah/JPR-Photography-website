/**
 * Cinematic player + vertical reels.
 *  <div class="player" data-src="/media/x.mp4 | YouTube link" data-kind="film|reel">
 * Files play in place; YouTube loads only after a tap (privacy-friendly, light).
 * Reels that are .mp4 files play muted while on screen; tap for sound.
 */
import { stopMusic, isPlaying, startMusic } from './audio';

const ytId = (u: string) => u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1];

export default function init(root: HTMLElement) {
  const offs: (() => void)[] = [];
  let resume = false;
  const quiet = () => { if (isPlaying()) { resume = true; stopMusic(false); } };

  root.querySelectorAll<HTMLElement>('.player[data-src]').forEach((p) => {
    const src = p.dataset.src!;
    const btn = p.querySelector<HTMLElement>('.player-play');
    if (!src || !btn) return;
    const id = ytId(src);
    if (p.dataset.kind === 'reel' && !id) {
      // silent autoplay preview
      const v = document.createElement('video');
      Object.assign(v, { src, muted: true, loop: true, playsInline: true, preload: 'none' });
      v.setAttribute('playsinline', '');
      p.querySelector('.frame')!.appendChild(v);
      const io = new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: 0.6 });
      io.observe(p); offs.push(() => io.disconnect());
      btn.addEventListener('click', () => { v.muted = !v.muted; p.classList.toggle('is-sound', !v.muted); if (!v.muted) quiet(); v.play().catch(() => {}); });
      return;
    }
    btn.addEventListener('click', () => {
      quiet();
      const frame = p.querySelector('.frame')!;
      if (id) {
        const f = document.createElement('iframe');
        f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
        f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = p.dataset.title || 'Film';
        frame.appendChild(f);
      } else {
        const v = document.createElement('video');
        Object.assign(v, { src, controls: true, playsInline: true, autoplay: true });
        v.addEventListener('ended', () => { if (resume) { resume = false; startMusic(false); } });
        frame.appendChild(v);
        v.play().catch(() => {});
      }
      p.classList.add('is-playing');
    });
  });
  return () => offs.forEach((f) => f());
}
