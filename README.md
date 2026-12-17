# JPR Photography — website

Tamil-first photography & videography website for **JPR Photography, Thanjavur**
(WhatsApp +91 98942 30018 · Instagram [@jprphotography_tn49](https://www.instagram.com/jprphotography_tn49/)).

Built with **Astro 7, TypeScript, Three.js and GSAP**. It is a fully static site: it runs on
GitHub Pages, Cloudflare Pages or any ordinary web host, with no server and no database.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # → dist/
npm run preview    # serve the built site
```

## What is in it

| Page | Tamil | English |
| --- | --- | --- |
| Home — aperture intro, hero, photo→film, drone reveal, 3D filmstrip | `/` | `/en/` |
| Portfolio — filterable, fullscreen gallery, shareable links | `/portfolio/` | `/en/portfolio/` |
| Films & reels — cinematic player, vertical reels | `/films/` | `/en/films/` |
| Wedding stories — one page per wedding | `/stories/…` | `/en/stories/…` |
| Services | `/services/` | `/en/services/` |
| Drone — வானிலிருந்து உங்கள் விழா, rules, drone enquiry | `/drone/` | `/en/drone/` |
| நம்ம தஞ்சை | `/thanjavur/` | `/en/thanjavur/` |
| Package builder → WhatsApp quotation request | `/book/` | `/en/book/` |
| Contact, map, FAQ | `/contact/` | `/en/contact/` |

Every page exists in both languages; the **த / EN** switch jumps to the same page in the other language.

## ⚠ Before publishing — owner checklist

Nothing on the site is invented: no prices, reviews, awards or availability. These items
are waiting for real information:

- [ ] **Logo** — `public/brand/jpr-logo.svg` is a *stand-in* gold camera mark. Replace it with the official JPR logo (same file name; an SVG or a transparent PNG renamed in `Header.astro`, `Footer.astro`, `Layout.astro`).
- [ ] **Photographs** — every picture slot currently shows a "frame awaiting photograph" placeholder. Add JPR's originals (see below).
- [ ] **Services** — confirm each one in `src/data/services.ts`; set `enabled: false` for anything not offered.
- [ ] **Wedding stories** — the two entries in `src/data/content.ts` are sample layouts (`placeholder: true`, hidden from search engines). Replace with real couples, with their permission.
- [ ] **Testimonials** — `testimonials` in `src/data/content.ts` is empty on purpose. Add only genuine customer words.
- [ ] **FAQ answers** and **budget brackets** (`src/data/booking.ts`) — confirm the wording.
- [ ] **Address, hours, e-mail** — `src/data/site.ts`. The map uses `mapsQuery`; set it to the exact Google Maps listing name.
- [ ] **Drone page** — confirm the permissions text matches how JPR operates and current DGCA / Digital Sky rules.
- [ ] **Films, reels, Instagram posts** — add links in `src/data/content.ts`.
- [ ] **Site address** — set `SITE_URL` (see Deploying) so canonical links and the sitemap are right.

## Editing content

All text and lists live in four files — no code knowledge needed, every field has `ta` and `en`:

| File | Contains |
| --- | --- |
| `src/data/site.ts` | Name, phone, WhatsApp, Instagram, address, headline, voiceover script, hero media, menu |
| `src/data/services.ts` | The services list (switch each on/off) |
| `src/data/content.ts` | Portfolio, films & reels, drone reels, ground/sky pairs, wedding stories, testimonials, FAQ, நம்ம தஞ்சை, Instagram posts |
| `src/data/booking.ts` | Options in the package builder and drone enquiry |

### Adding photographs

1. Copy the photo into `src/assets/photos/` (sub-folders are fine), e.g. `src/assets/photos/wedding/priya-01.jpg`.
2. Write the file name in the matching `photo:` field, e.g. `photo: 'wedding/priya-01.jpg'`.

On build, every photo is converted to AVIF + WebP at four sizes and lazy-loaded, so full-size
camera exports are fine. Only use JPR's own work.

### Adding films

Put `.mp4` files in `public/media/` and use `src: '/media/film.mp4'`, or paste a YouTube link.
An Instagram link becomes a "Watch on Instagram" button.

## Sound

- **Music** — an original generative piece (tanpura-style drone and soft plucked notes) is synthesised in the browser; nothing is downloaded. It only starts when the visitor chooses it.
- **Shutter and transition sounds** — also synthesised.
- **Tamil voiceover** — the script is in `src/data/site.ts` and is shown as captions in the hero. To add the spoken version, generate it with ElevenLabs:

```bash
ELEVENLABS_API_KEY=…  ELEVENLABS_VOICE_ID=<a Tamil Nadu-accent voice>  npm run audio
```

This writes `public/audio/voiceover-ta.mp3`, `shutter.mp3` and `theme.mp3`. As soon as a file
exists the site uses it (a "குரலில் கேட்க" button appears in the hero; the recorded shutter and
theme replace the synthesised ones). Delete a file to go back to the built-in version.

## Performance and accessibility

- Three.js (~140 KB gzipped) is loaded only when a 3D scene is needed, never on first paint.
- **Lite mode** switches on by itself for data-saver, 2G/3G, low-memory phones and
  "reduce motion", and can be chosen in the footer. In lite mode — and whenever WebGL is
  unavailable (some in-app browsers) — each 3D feature has a lightweight alternative:

  | Feature | Lightweight alternative |
  | --- | --- |
  | Aperture intro (shader) | CSS circular iris |
  | Drone reveal (3D scene) | Static kolam artwork, all text visible |
  | Photo → film (pinned scroll) | A card that comes alive in view |
  | 3D filmstrip | Flat swipeable strip |
  | Smooth scrolling, parallax, cursor | Native scrolling |

- Works without JavaScript (content, links and WhatsApp buttons remain).
- Keyboard and screen-reader support: skip link, focus styles, labelled controls, focus-trapped gallery, real form elements.
- Fonts (Noto Serif Tamil, Noto Sans Tamil, Cormorant Garamond) are self-hosted.

## SEO

Per-page titles and descriptions in both languages, `hreflang` pairs, canonical URLs,
`LocalBusiness` / `FAQPage` / `Service` structured data, Open Graph image
(`public/og-image.jpg`), sitemap and robots.txt.

## Deploying

**GitHub Pages** — push to `main`; `.github/workflows/deploy.yml` builds and publishes.
In the repository: *Settings → Pages → Source: GitHub Actions*. The base path
`/JPR-Photography-website` is applied automatically.

**Cloudflare Pages** — build command `npm run build`, output directory `dist`.
Set the environment variable `SITE_URL` to the final address (e.g. `https://jprphotography.in`).

**Custom domain on GitHub Pages** — set repository variables `SITE_URL=https://your-domain` and `BASE_PATH=/`
and pass them to the build step.

## Testing

`npm run test:e2e` runs `scripts/smoke-test.cjs` against the preview server on desktop and
phone viewports: every page in both languages, navigation, language switch, intro, sound
toggle, portfolio filter, gallery, package builder, WhatsApp link, drone enquiry, FAQ, map
and lite mode. It needs Playwright (`npm i -D playwright && npx playwright install chromium`).
