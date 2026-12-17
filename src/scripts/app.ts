/**
 * Site controller. Runs on every page (and again after each in-site navigation).
 * Heavy pieces (Three.js scenes, booking form…) are loaded only on pages that use them.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { bindSoundButtons, wantsSound, startMusic, isPlaying, whoosh } from './audio';
import { initIntro } from './intro';
import { initLightbox } from './lightbox';
import { isLite, shareOrCopy, copyText, toast, tr } from './util';

gsap.registerPlugin(ScrollTrigger);

type Cleanup = void | (() => void);
const modules: Record<string, () => Promise<{ default: (el: HTMLElement) => Cleanup | Promise<Cleanup> }>> = {
  hero: () => import('./hero'),
  photofilm: () => import('./photofilm'),
  drone: () => import('./drone-scene'),
  filmstrip: () => import('./filmstrip'),
  portfolio: () => import('./portfolio'),
  booking: () => import('./booking'),
  films: () => import('./films'),
  compare: () => import('./compare'),
  instagram: () => import('./instagram'),
};
let cleanups: (() => void)[] = [];
let lenis: any = null;
let firstLoad = true;

function header() {
  const hdr = document.getElementById('hdr');
  const menu = document.getElementById('menu');
  const btn = document.querySelector<HTMLElement>('[data-menu]');
  if (!hdr) return;
  let last = 0;
  const onScroll = () => {
    const y = window.scrollY;
    hdr.classList.toggle('is-scrolled', y > 30);
    hdr.classList.toggle('is-hidden', y > 500 && y > last && !menu?.classList.contains('is-open'));
    last = y;
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  cleanups.push(() => window.removeEventListener('scroll', onScroll));

  const setMenu = (open: boolean) => {
    if (!menu || !btn) return;
    btn.setAttribute('aria-expanded', String(open));
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open')); hdr.classList.add('is-scrolled'); }
    else { menu.classList.remove('is-open'); setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 400); onScroll(); }
    document.documentElement.style.overflow = open ? 'hidden' : '';
    open ? lenis?.stop() : lenis?.start();
  };
  btn?.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  menu?.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) setMenu(false); });
  const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); };
  document.addEventListener('keydown', esc);
  cleanups.push(() => { document.removeEventListener('keydown', esc); document.documentElement.style.overflow = ''; });

  document.querySelectorAll<HTMLElement>('[data-set-lang]').forEach((a) =>
    a.addEventListener('click', () => { try { localStorage.setItem('jpr-lang', a.dataset.setLang!); } catch {} }));
}

function reveals() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach((e) => io.observe(e));
  cleanups.push(() => io.disconnect());

  if (!isLite()) {
    // subtle parallax:  data-parallax="0.15"
    document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
      const amt = parseFloat(el.dataset.parallax || '0.1');
      gsap.fromTo(el, { yPercent: -amt * 100 }, { yPercent: amt * 100, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }
}

async function smoothScroll() {
  if (isLite() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const { default: Lenis } = await import('lenis');
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  (window as any).__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  cleanups.push(() => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null; (window as any).__lenis = null; });
}

function cursor() {
  const c = document.querySelector<HTMLElement>('.kolam-cursor');
  if (!c || isLite() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const move = (e: MouseEvent) => {
    c.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    const hot = (e.target as HTMLElement).closest?.('.shot, [data-cursor]');
    c.classList.toggle('is-on', !!hot);
    c.classList.toggle('is-hover', !!hot);
  };
  window.addEventListener('mousemove', move, { passive: true });
  cleanups.push(() => window.removeEventListener('mousemove', move));
}

function misc() {
  // share buttons:  <button data-share data-share-title="…">
  document.querySelectorAll<HTMLElement>('[data-share]').forEach((b) =>
    b.addEventListener('click', () => shareOrCopy({ title: b.dataset.shareTitle || document.title, text: b.dataset.shareTitle || document.title, url: b.dataset.share || location.href })));
  document.querySelectorAll<HTMLElement>('[data-copy]').forEach((b) =>
    b.addEventListener('click', async () => { await copyText(b.dataset.copy || location.href); toast(tr('நகலெடுக்கப்பட்டது', 'Copied')); }));
  // lite-mode switch in the footer
  const lt = document.querySelector<HTMLElement>('[data-lite-toggle]');
  if (lt) {
    lt.textContent = isLite() ? lt.dataset.on! : lt.dataset.off!;
    lt.addEventListener('click', () => { try { localStorage.setItem('jpr-lite', isLite() ? '0' : '1'); } catch {} location.reload(); });
  }
  // FAQ: one open at a time
  document.querySelectorAll<HTMLDetailsElement>('details[data-faq]').forEach((d) =>
    d.addEventListener('toggle', () => { if (d.open) document.querySelectorAll<HTMLDetailsElement>('details[data-faq][open]').forEach((o) => { if (o !== d) o.open = false; }); }));
  // click-to-load map
  document.querySelectorAll<HTMLElement>('[data-map]').forEach((m) =>
    m.querySelector('button')?.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = m.dataset.map!; f.loading = 'lazy'; f.title = 'Google Maps'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
      m.innerHTML = ''; m.appendChild(f);
    }));
}

async function pageLoad() {
  header();
  bindSoundButtons();
  reveals();
  initLightbox();
  cursor();
  misc();
  await smoothScroll();

  for (const el of Array.from(document.querySelectorAll<HTMLElement>('[data-mod]'))) {
    const load = modules[el.dataset.mod!];
    if (!load) continue;
    load().then(async (m) => { const c = await m.default(el); if (typeof c === 'function') cleanups.push(c); })
      .catch((err) => console.warn('[JPR] module failed', el.dataset.mod, err));
  }

  if (firstLoad) {
    firstLoad = false;
    initIntro();
    // Returning visitor who chose sound earlier: resume on their first tap (browsers require a gesture).
    if (wantsSound() && !document.documentElement.classList.contains('intro')) {
      const resume = () => { if (!isPlaying()) startMusic(false); };
      window.addEventListener('pointerdown', resume, { once: true });
    }
  }
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

document.addEventListener('astro:page-load', pageLoad);
// Without the view-transition router (e.g. a static preview build) start on DOM ready instead.
if (!document.querySelector('meta[name="astro-view-transitions-enabled"]')) {
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', pageLoad) : pageLoad();
}
document.addEventListener('astro:before-preparation', () => whoosh());
document.addEventListener('astro:before-swap', () => {
  cleanups.forEach((c) => { try { c(); } catch {} });
  cleanups = [];
  ScrollTrigger.getAll().forEach((s) => s.kill());
});
