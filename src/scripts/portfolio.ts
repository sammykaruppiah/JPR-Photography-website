/** Filterable portfolio. The chosen filter lives in the URL (?cat=wedding) so a filtered gallery can be shared. */
import gsap from 'gsap';

export default function init(root: HTMLElement) {
  const chips = Array.from(root.querySelectorAll<HTMLElement>('[data-filter]'));
  const items = Array.from(root.querySelectorAll<HTMLElement>('[data-cat]'));
  const empty = root.querySelector<HTMLElement>('[data-empty]');
  const apply = (cat: string, animate = true) => {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === cat)));
    const shown: HTMLElement[] = [];
    items.forEach((it) => { const ok = cat === 'all' || it.dataset.cat === cat; it.hidden = !ok; if (ok) shown.push(it); });
    if (empty) empty.hidden = shown.length > 0;
    if (animate) gsap.fromTo(shown, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.04, clearProps: 'transform,opacity' });
    const u = new URL(location.href);
    cat === 'all' ? u.searchParams.delete('cat') : u.searchParams.set('cat', cat);
    try { history.replaceState(null, '', u.pathname + u.search + u.hash); } catch {}
  };
  chips.forEach((c) => c.addEventListener('click', () => apply(c.dataset.filter!)));
  const initial = new URL(location.href).searchParams.get('cat');
  if (initial && chips.some((c) => c.dataset.filter === initial)) apply(initial, false);
}
