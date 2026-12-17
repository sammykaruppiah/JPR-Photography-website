/**
 * End-to-end smoke test (desktop + phone). Needs Playwright:  npm i -D playwright && npx playwright install chromium
 *   npm run build && npm run preview &     then     npm run test:e2e
 */
const { chromium, devices } = require('playwright');
const BASE = process.env.TEST_URL || 'http://localhost:4321';
const PAGES = ['/', '/services/', '/portfolio/', '/films/', '/stories/', '/stories/sample-wedding-story/', '/drone/', '/thanjavur/', '/book/', '/contact/'];
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? '  ✓' : '  ✗'} ${msg}`); if (!cond) failed++; };

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  for (const mode of ['desktop', 'mobile']) {
    console.log(`\n── ${mode} ──`);
    const ctx = await browser.newContext(mode === 'mobile' ? { ...devices['Pixel 5'], userAgent: devices['Pixel 5'].userAgent.replace(/Headless/i, '') } : { viewport: { width: 1366, height: 800 }, userAgent: UA });
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon|maps|instagram|ERR_/.test(m.text())) errors.push(m.text()); });
    page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(BASE)) errors.push(`${r.status()} ${r.url()}`); });

    // every page, both languages: loads, has one h1, no horizontal overflow, no broken internal links
    const seen = new Set();
    for (const lang of ['', '/en']) for (const p of PAGES) {
      await page.goto(BASE + lang + p, { waitUntil: 'networkidle' });
      const info = await page.evaluate(() => ({
        h1: document.querySelectorAll('h1').length, lang: document.documentElement.lang,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        links: [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href').split('#')[0].split('?')[0]),
        title: document.title, desc: document.querySelector('meta[name=description]')?.content.length || 0,
        alt: document.querySelector('link[hreflang="en-IN"]')?.href || '',
      }));
      info.links.forEach((l) => seen.add(l));
      ok(info.h1 === 1 && info.lang === (lang ? 'en' : 'ta') && info.overflow <= 0 && info.desc > 50 && info.alt.includes('/en/'), `${lang + p}  (h1=${info.h1}, lang=${info.lang}, overflow=${info.overflow}px)`);
    }
    let broken = [];
    for (const l of seen) { const r = await page.request.get(BASE + l); if (r.status() !== 200) broken.push(`${r.status()} ${l}`); }
    ok(broken.length === 0, `all ${seen.size} internal links resolve ${broken.join(', ')}`);

    // intro: aperture opens and gets out of the way
    await ctx.clearCookies();
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
    await page.reload({ waitUntil: 'networkidle' });
    ok(await page.locator('#intro').isVisible(), 'aperture intro is shown on first visit');
    await page.click('[data-intro="sound"]');
    await page.waitForTimeout(3200);
    ok((await page.locator('#intro').count()) === 0, 'intro opens and is removed');
    ok((await page.getAttribute('[data-sound]', 'aria-pressed')) === 'true', 'music is on after "enter with sound"');
    await page.evaluate(() => document.querySelector('[data-sound]').click());
    ok((await page.getAttribute('[data-sound]', 'aria-pressed')) === 'false', 'sound toggle switches music off');

    // language switch keeps the same page
    await page.goto(BASE + '/drone/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.querySelector('.lang-switch').click());
    await page.waitForURL('**/en/drone/');
    await page.waitForTimeout(800);
    ok((await page.evaluate(() => document.documentElement.lang)) === 'en' && /From Above/i.test(await page.title()), 'language switch: /drone/ → /en/drone/');
    ok(await page.evaluate(() => !!document.querySelector('.dr.is-live, .dr.is-static')), 'drone scene initialised after in-site navigation');

    // mobile menu / desktop nav
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    if (mode === 'mobile') {
      await page.click('[data-menu]'); await page.waitForTimeout(600);
      ok(await page.locator('#menu a').first().isVisible(), 'mobile menu opens');
      await page.click('#menu a[href$="/portfolio/"]'); await page.waitForURL('**/portfolio/');
      ok(true, 'menu link navigates');
      ok(await page.locator('.sticky-bar').isVisible(), 'sticky booking bar visible on mobile');
      ok((await page.getAttribute('.sticky-bar a[href^="tel:"]', 'href')) === 'tel:+919894230018', 'click-to-call number');
    } else {
      await page.click('.hdr-nav a[href$="/portfolio/"]'); await page.waitForURL('**/portfolio/');
      ok(true, 'desktop nav navigates');
    }
    await page.waitForTimeout(700);

    // portfolio filter + lightbox + deep link
    const total = await page.locator('.pt-grid .shot').count();
    await page.click('[data-filter="drone"]'); await page.waitForTimeout(300);
    const vis = await page.locator('.pt-grid .shot:visible').count();
    ok(vis > 0 && vis < total && page.url().includes('cat=drone'), `filter shows ${vis}/${total} and updates the URL`);
    await page.locator('.pt-grid .shot:visible').first().click(); await page.waitForTimeout(600);
    ok(await page.locator('#lightbox.is-open').isVisible() && page.url().includes('#photo='), 'lightbox opens with a shareable link');
    const c1 = await page.textContent('.lb-count'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(200);
    ok((await page.textContent('.lb-count')) !== c1, 'lightbox next (keyboard)');
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    ok(await page.locator('#lightbox').isHidden(), 'lightbox closes with Escape');
    await page.goto(BASE + '/portfolio/#photo=w2', { waitUntil: 'networkidle' }); await page.waitForTimeout(900);
    ok(await page.locator('#lightbox.is-open').isVisible(), 'deep link #photo=w2 opens that photo');

    // package builder → WhatsApp
    await page.goto(BASE + '/book/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.querySelector('[data-send]').click());
    ok(await page.locator('[data-error]').isVisible(), 'empty enquiry is not sent (validation)');
    await page.locator('input[name="event"][value="wedding"]').check({ force: true });
    await page.selectOption('.day [data-f="occasion"]', { index: 4 });
    await page.fill('.day [data-f="date"]', '2027-02-14');
    await page.fill('.day [data-f="venue"]', 'ABC மஹால்');
    await page.fill('.day [data-f="town"]', 'கும்பகோணம்');
    await page.click('[data-day-add]');
    ok((await page.locator('.day').count()) === 2, 'multi-day: second day added');
    await page.locator('.day').nth(1).locator('[data-f="occasion"]').selectOption({ index: 5 });
    await page.locator('input[name="photo"][value="candid"]').check({ force: true });
    await page.locator('input[name="video"][value="film"]').check({ force: true });
    await page.locator('input[name="addon"][value="drone"]').check({ force: true });
    await page.selectOption('select[name="album"]', { index: 2 });
    await page.locator('input[name="budget"]').nth(3).check({ force: true });
    await page.fill('input[name="name"]', 'சோதனை');
    const ta = await page.textContent('[data-preview]');
    ok(/திருமணம்/.test(ta) && /முகூர்த்தம்/.test(ta) && /2027/.test(ta) && /கும்பகோணம்/.test(ta) && /ட்ரோன்/.test(ta) && /சோதனை/.test(ta), 'Tamil WhatsApp message contains event, days, venue, services and name');
    await page.locator('input[name="msglang"][value="en"]').check({ force: true });
    const en = await page.textContent('[data-preview]');
    ok(/Wedding/.test(en) && /Muhurtham/.test(en) && /Candid/.test(en) && /Drone/.test(en) && /14 February 2027/.test(en), 'English message generated from the same answers');
    const href = await page.getAttribute('[data-send]', 'href');
    ok(href.startsWith('https://wa.me/919894230018?text=') && decodeURIComponent(href).includes('Muhurtham'), 'send button carries the message to wa.me/919894230018');
    await page.reload({ waitUntil: 'networkidle' });
    ok((await page.inputValue('input[name="name"]')) === 'சோதனை' && (await page.locator('.day').count()) === 2, 'draft survives a reload');
    await page.evaluate(() => document.querySelector('[data-reset]').click());
    ok((await page.inputValue('input[name="name"]')) === '' && (await page.locator('.day').count()) === 1, 'clear button resets the form');

    // drone enquiry + compare slider
    await page.goto(BASE + '/en/drone/', { waitUntil: 'networkidle' });
    await page.locator('#drone-enquiry input[name="event"]').first().check({ force: true });
    await page.fill('#drone-enquiry input[name="place"]', 'Test Hall, Thanjavur');
    await page.fill('#drone-enquiry input[name="name"]', 'Tester');
    const dm = await page.textContent('#drone-enquiry [data-preview]');
    ok(/drone/i.test(dm) && /Test Hall/.test(dm) && /Wedding/.test(dm), 'drone enquiry message generated');
    await page.evaluate(() => { const r = document.querySelector('.cmp input'); r.value = 20; r.dispatchEvent(new Event('input', { bubbles: true })); });
    ok((await page.evaluate(() => document.querySelector('.cmp').style.getPropertyValue('--pos'))) === '20%', 'ground/sky comparison slider moves');
    await page.evaluate(() => localStorage.clear());

    // contact: FAQ, map, directions
    await page.goto(BASE + '/contact/', { waitUntil: 'networkidle' });
    await page.locator('details[data-faq] summary').nth(1).click();
    ok(await page.locator('details[data-faq]').nth(1).evaluate((d) => d.open), 'FAQ opens');
    ok((await page.getAttribute('a[href*="google.com/maps/dir"]', 'href')).includes('Thanjavur'), 'Google Maps directions link');
    await page.click('[data-map] button'); await page.waitForTimeout(300);
    ok((await page.locator('[data-map] iframe').count()) === 1, 'map loads on demand');

    // home: scroll scenes initialise
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    ok(await page.evaluate(() => !!document.querySelector('.dr.is-live')), 'Three.js drone scene is live');
    ok(await page.evaluate(() => document.querySelector('.fs').classList.contains('is-3d')), '3D filmstrip active');
    const sl = await page.evaluate(() => document.querySelector('.fs-track').scrollLeft);
    await page.evaluate(() => document.querySelector('[data-fs="next"]').click()); await page.waitForTimeout(900);
    ok((await page.evaluate(() => document.querySelector('.fs-track').scrollLeft)) > sl, 'filmstrip arrows scroll the strip');

    // lite mode: no WebGL, static alternatives
    await page.evaluate(() => localStorage.setItem('jpr-lite', '1'));
    await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(800);
    ok(await page.evaluate(() => document.documentElement.classList.contains('lite') && !!document.querySelector('.dr.is-static') && !document.querySelector('.fs').classList.contains('is-3d')), 'lite mode uses lightweight alternatives');
    await page.evaluate(() => localStorage.clear());

    ok(errors.length === 0, `no console / network errors ${errors.slice(0, 5).join(' | ')}`);
    await ctx.close();
  }
  await browser.close();
  console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
  process.exit(failed ? 1 : 0);
})();
