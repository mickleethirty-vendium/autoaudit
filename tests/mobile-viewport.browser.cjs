// AA2-07T.1: run only against isolated DEMO fixtures, never production.
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:4350';
const host = new URL(base).hostname;
assert(host === '127.0.0.1' || host === 'localhost' || /^autoaudit-aa2-07t-staging(?:-[a-z0-9-]+)?\.vercel\.app$/.test(host), 'Fictional staging only');
const out = process.env.VIEWPORT_RESULTS_DIR || path.join(process.cwd(), '.viewport-results');
fs.mkdirSync(out, { recursive: true });
const access = process.env.STAGING_ACCESS_FILE ? JSON.parse(fs.readFileSync(process.env.STAGING_ACCESS_FILE, 'utf8')).url : null;

async function measure(page) {
  return page.evaluate(() => {
    const rect = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, width: r.width }; };
    return {
      innerWidth, clientWidth: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth,
      visual: visualViewport && { width: visualViewport.width, scale: visualViewport.scale, left: visualViewport.offsetLeft },
      viewport: [...document.querySelectorAll('meta[name="viewport"]')].map(e => e.content),
      logo: rect(document.querySelector('.site-header img')), menu: rect(document.querySelector('.site-header button')),
      panel: document.querySelector('#mobile-menu-panel') && rect(document.querySelector('#mobile-menu-panel')),
      fields: [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(e => e.getBoundingClientRect().width).map(e => ({ id: e.id, font: parseFloat(getComputedStyle(e).fontSize) })),
    };
  });
}

(async () => {
  const results = [], errors = [];
  for (const [engine, launcher, executablePath] of [
    ['chromium', chromium, process.env.BROWSER_EXECUTABLE],
    ['webkit', webkit, process.env.WEBKIT_EXECUTABLE],
  ]) {
    const browser = await launcher.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
    try {
      for (const width of [320, 375, 390, 393, 430]) {
        const context = await browser.newContext({ viewport: { width, height: 568 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, serviceWorkers: 'block' });
        await context.route('**/*', route => new URL(route.request().url()).origin === new URL(base).origin ? route.continue() : route.abort());
        const page = await context.newPage();
        page.on('pageerror', e => errors.push({ engine, width, message: e.message }));
        if (access) await page.goto(access, { waitUntil: 'networkidle' });
        async function check(stage) {
          const m = await measure(page);
          // Do not compare only scrollWidth with innerWidth: mobile overflow can enlarge BOTH.
          assert(m.scrollWidth <= width + 1, `${engine}/${width}/${stage}: scroll width ${m.scrollWidth}`);
          assert(m.clientWidth <= width + 1);
          assert(m.logo.left >= -1 && m.menu.right <= width + 1);
          assert(m.logo.right <= m.menu.left + 1, `${engine}/${width}/${stage}: header overlap`);
          if (m.panel) assert(m.panel.left >= -1 && m.panel.right <= width + 1, 'Menu must fit');
          assert(m.fields.every(f => f.font >= 16), `${engine}/${width}/${stage}: focus-zoom trigger`);
          assert.equal(m.viewport.length, 1);
          assert(m.viewport[0].includes('width=device-width') && m.viewport[0].includes('initial-scale=1'));
          assert(!/maximum-scale|user-scalable\s*=\s*(?:no|0)/i.test(m.viewport[0]), 'User zoom must remain available');
          results.push({ engine, width, stage, ...m });
        }
        for (const route of ['/', '/check', '/preview/fixture-C', '/preview/fixture-D']) {
          await page.waitForLoadState('networkidle');
          await page.goto(base + route, { waitUntil: 'networkidle' });
          await check(route + ':normal');
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          await check(route + ':200%-text');
          if (route === '/') {
            await page.getByRole('button', { name: 'Menu', exact: true }).click();
            await check('menu:200%-text');
            if (width === 320) await page.screenshot({ path: path.join(out, engine + '-320-enlarged-menu.png'), fullPage: false });
          }
        }
        await page.waitForLoadState('networkidle');
        await page.goto(base + '/check?registration=DEMOC', { waitUntil: 'networkidle' });
        await page.locator('#confirm-identity').click();
        await check('details');
        await page.locator('#vehicleModel').selectOption({ label: 'Fiesta' });
        await page.locator('#mileage').focus();
        await check('input-focused');
        await page.locator('#mileage').fill('100000');
        await page.locator('#gearbox').selectOption('manual');
        await page.locator('#mileage').blur();
        await check('input-blurred');
        await page.getByRole('button', { name: 'Get my FREE snapshot →', exact: true }).click();
        await page.waitForURL(url => url.pathname === '/preview/fixture-C');
        await page.getByText('Your free snapshot', { exact: true }).waitFor();
        await check('snapshot-after-submit');
        assert((await page.locator('main').innerText()).includes('Seat belt anchorage insecure'));
        await page.screenshot({ path: path.join(out, engine + '-' + width + '-snapshot.png'), fullPage: false });
        await page.setViewportSize({ width: 568, height: width });
        assert((await measure(page)).scrollWidth <= 569, 'Landscape overflow');
        await page.setViewportSize({ width, height: 568 });
        await check('portrait-restored');
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(300);
        await context.close();
      }
    } finally { await browser.close(); }
  }
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ results, errors, nativeIphoneTested: false }, null, 2));
  const unexpected = errors.filter(e => !(e.engine === 'webkit' && /[?&]_rsc=.*due to access control checks/.test(e.message)));
  assert.deepEqual(unexpected, []);
  if (errors.length) console.log(`OBSERVATION: ${errors.length} WebKit RSC prefetch access-control errors recorded separately; no journey assertion failed. Native validation required.`);
  console.log(`PASS ${results.length} checks in Chromium and WebKit across five widths; physical iPhone verification outstanding.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
