/**
 * Fullscreen gallery. Any <button class="shot" data-lb-group="x" data-shot="id"> on the page
 * opens it. Supports keyboard, swipe, fullscreen, sharing and deep links (#photo=id).
 */
import { shutter } from './audio';
import { toast } from './util';

let items: HTMLElement[] = [];
let index = 0;
let lastFocus: HTMLElement | null = null;
const lb = () => document.getElementById('lightbox')!;

function show(i: number) {
  const box = lb();
  index = (i + items.length) % items.length;
  const el = items[index];
  const stage = box.querySelector('.lb-stage')!;
  const img = el.querySelector<HTMLImageElement>('img');
  stage.innerHTML = '';
  if (img) {
    const big = new Image();
    big.alt = img.alt;
    // largest candidate from the responsive set
    const set = (img.srcset || '').split(',').map((s) => s.trim().split(' ')[0]).filter(Boolean);
    big.src = set.length ? set[set.length - 1] : img.currentSrc || img.src;
    stage.appendChild(big);
  } else {
    const svg = el.querySelector('svg.ph');
    if (svg) stage.appendChild(svg.cloneNode(true));
  }
  box.querySelector('.lb-cap')!.textContent = el.dataset.caption || '';
  box.querySelector('.lb-count')!.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
  if (el.dataset.shot) try { history.replaceState(null, '', `#photo=${el.dataset.shot}`); } catch {}
}

export function openLightbox(el: HTMLElement) {
  const group = el.dataset.lbGroup;
  items = Array.from(document.querySelectorAll<HTMLElement>(`[data-lb-group="${group}"]`)).filter((n) => !n.closest('[hidden]') && !n.hidden);
  const box = lb();
  lastFocus = document.activeElement as HTMLElement;
  box.hidden = false;
  requestAnimationFrame(() => box.classList.add('is-open'));
  document.documentElement.style.overflow = 'hidden';
  (window as any).__lenis?.stop();
  shutter();
  show(Math.max(0, items.indexOf(el)));
  box.querySelector<HTMLElement>('[data-lb="close"]')?.focus();
}

function close() {
  const box = lb();
  if (box.hidden) return;
  box.classList.remove('is-open');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  setTimeout(() => { box.hidden = true; }, 350);
  document.documentElement.style.overflow = '';
  (window as any).__lenis?.start();
  try { history.replaceState(null, '', location.pathname + location.search); } catch {}
  lastFocus?.focus();
}

async function share() {
  const el = items[index];
  const data = { title: document.title, text: el?.dataset.caption || document.title, url: location.href };
  try {
    if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(location.href); toast(document.body.dataset.lang === 'ta' ? 'இணைப்பு நகலெடுக்கப்பட்டது' : 'Link copied'); }
  } catch {}
}

let bound = false;
export function initLightbox() {
  const box = document.getElementById('lightbox');
  if (!box) return;
  // (the lightbox element is re-created on each page navigation, document listeners are bound once)
  box.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-lb]');
    if (!b) { if ((e.target as HTMLElement).classList.contains('lb-stage')) close(); return; }
    const a = b.dataset.lb;
    if (a === 'close') close();
    if (a === 'prev') show(index - 1);
    if (a === 'next') show(index + 1);
    if (a === 'share') share();
    if (a === 'full') { document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen?.().catch(() => {}); }
  });
  let x0 = 0, y0 = 0;
  box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    else if (dy > 110 && Math.abs(dy) > Math.abs(dx)) close();
  }, { passive: true });

  if (!bound) {
    bound = true;
    document.addEventListener('click', (e) => {
      const s = (e.target as HTMLElement).closest<HTMLElement>('[data-lb-group]');
      if (s) { e.preventDefault(); openLightbox(s); }
    });
    document.addEventListener('keydown', (e) => {
      const b = document.getElementById('lightbox');
      if (!b || b.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
      if (e.key === 'Tab') { // keep focus inside the dialog
        const f = Array.from(b.querySelectorAll<HTMLElement>('button'));
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
  // deep link:  …/portfolio/#photo=w1
  const m = location.hash.match(/photo=([\w-]+)/);
  if (m) {
    const el = document.querySelector<HTMLElement>(`[data-shot="${m[1]}"]`);
    if (el) setTimeout(() => openLightbox(el), 400);
  }
}
