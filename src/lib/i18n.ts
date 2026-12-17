export type Lang = 'ta' | 'en';
export type L = { ta: string; en: string };

export const LANGS: Lang[] = ['ta', 'en'];

/** Tamil lives at the site root, English under /en/. */
export function langPaths() {
  return [{ params: { lang: undefined } }, { params: { lang: 'en' } }];
}

export function getLang(param: string | undefined): Lang {
  return param === 'en' ? 'en' : 'ta';
}

export const t = (l: L, lang: Lang) => l[lang];

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Build an internal URL: url('en', '/drone/') -> /<base>/en/drone/ */
export function url(lang: Lang, path = '/') {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${lang === 'en' ? '/en' : ''}${p}`;
}

/** Static file in /public */
export const asset = (path: string) => `${BASE}${path.startsWith('/') ? path : `/${path}`}`;

/** Strip base + language from a pathname so we can link to the same page in the other language. */
export function barePath(pathname: string) {
  let p = pathname;
  if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length);
  p = p.replace(/^\/en(\/|$)/, '/');
  return p || '/';
}
