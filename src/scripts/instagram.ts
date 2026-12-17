/** Loads Instagram's embed script only when the section scrolls into view. */
export default function init(root: HTMLElement) {
  if (!root.querySelector('blockquote.instagram-media')) return;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const w = window as any;
    if (w.instgrm) { w.instgrm.Embeds.process(); return; }
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.instagram.com/embed.js';
    document.body.appendChild(s);
  }, { rootMargin: '300px' });
  io.observe(root);
  return () => io.disconnect();
}
