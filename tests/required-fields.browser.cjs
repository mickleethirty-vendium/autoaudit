// Fictional isolated staging only; never submit a genuine registration or create a report.
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:4350';
assert(/^(127\.0\.0\.1|localhost|autoaudit-aa2-07t-staging(?:-[a-z0-9-]+)?\.vercel\.app)$/.test(new URL(base).hostname));
const out = process.env.FIELD_RESULTS_DIR || '.field-results';
fs.mkdirSync(out, { recursive: true });
const results = [];
async function state(locator, expected) {
  await locator.page().waitForTimeout(200); // Allow existing colour transitions to settle.
  const s = await locator.evaluate(e => { const c = getComputedStyle(e); return { background: c.backgroundColor, image: c.backgroundImage, color: c.color, border: c.borderTopColor, font: parseFloat(c.fontSize), invalid: e.getAttribute('aria-invalid') }; });
  if (expected === 'attention') { assert(s.image.includes('rgba(232, 168, 56, 0.25)')); assert.equal(s.color, 'rgb(11, 15, 26)'); }
  if (expected === 'neutral') { assert(!s.image.includes('rgba(232, 168, 56, 0.25)')); assert(['rgb(255, 255, 255)', 'rgb(250, 249, 246)'].includes(s.background)); }
  if (expected === 'error') { assert.equal(s.invalid, 'true'); assert(!s.image.includes('rgba(232, 168, 56, 0.25)')); assert.equal(s.border, 'rgb(185, 28, 28)'); }
  assert(s.font >= 16);
  results.push({ expected, ...s });
}
(async () => {
  for (const [name, engine, exe] of [['chromium', chromium, process.env.BROWSER_EXECUTABLE], ['webkit', webkit, process.env.WEBKIT_EXECUTABLE]]) {
    const browser = await engine.launch({ headless: true, ...(exe ? { executablePath: exe } : {}) });
    try {
      for (const width of [390, 1280]) {
        const context = await browser.newContext({ viewport: { width, height: 760 }, isMobile: width < 600, serviceWorkers: 'block' });
        let reportCalls = 0;
        await context.route('**/*', r => {
          const u = new URL(r.request().url());
          if (u.pathname === '/api/create-report') { reportCalls++; return r.abort(); }
          return u.origin === new URL(base).origin ? r.continue() : r.abort();
        });
        const p = await context.newPage();
        if (process.env.STAGING_ACCESS_FILE) await p.goto(JSON.parse(fs.readFileSync(process.env.STAGING_ACCESS_FILE, 'utf8')).url, { waitUntil: 'networkidle' });
        await p.goto(base, { waitUntil: 'networkidle' });
        await state(p.locator('input[name=registration]').first(), 'attention');
        await p.screenshot({ path: path.join(out, `${name}-${width}-home.png`) });
        await p.goto(base + '/check', { waitUntil: 'networkidle' });
        const submit = p.getByRole('button', { name: 'Get my FREE snapshot →', exact: true });
        await state(p.locator('#registration'), 'attention');
        assert((await p.locator('label[for=registration]').innerText()).includes('required'));
        await submit.click();
        await state(p.locator('#registration'), 'error');
        await p.locator('#registration').fill('DEMOC');
        await state(p.locator('#registration'), 'neutral');
        await submit.click();
        await p.locator('#confirm-identity').waitFor();
        assert((await p.locator('.aa-required-choice').evaluate(e => getComputedStyle(e).backgroundImage)).includes('rgba(232, 168, 56, 0.25)'));
        await p.screenshot({ path: path.join(out, `${name}-${width}-identity.png`) });
        await p.locator('#confirm-identity').click();
        for (const id of ['vehicleModel', 'mileage', 'gearbox']) await state(p.locator('#' + id), 'attention');
        await state(p.locator('#askingPrice'), 'neutral');
        await p.screenshot({ path: path.join(out, `${name}-${width}-incomplete.png`), fullPage: true });
        await submit.click();
        await state(p.locator('#vehicleModel'), 'error');
        await p.locator('#vehicleModel').selectOption({ label: 'Fiesta' });
        await state(p.locator('#vehicleModel'), 'neutral');
        await p.locator('#mileage').fill('100000');
        await p.locator('#gearbox').selectOption('manual');
        for (const id of ['mileage', 'gearbox']) await state(p.locator('#' + id), 'neutral');
        await p.screenshot({ path: path.join(out, `${name}-${width}-completed.png`), fullPage: true });
        await p.locator('#mileage').fill('');
        await state(p.locator('#mileage'), 'attention');
        await submit.click();
        await state(p.locator('#mileage'), 'error');
        assert.equal(await p.locator(':focus').getAttribute('id'), 'mileage');
        assert.equal(await p.locator('#mileage').evaluate(e => getComputedStyle(e).outlineStyle), 'solid');
        await p.screenshot({ path: path.join(out, `${name}-${width}-error.png`), fullPage: true });
        await p.locator('#mileage').fill('0');
        await state(p.locator('#mileage'), 'neutral'); // Existing validation accepts zero.
        assert.equal(reportCalls, 0);
        await p.goto(base + '/manual-check', { waitUntil: 'networkidle' });
        for (const id of ['make', 'model', 'year', 'fuelType', 'engineSize', 'mileage', 'gearbox']) await state(p.locator('#manual-' + id), 'attention');
        await state(p.locator('#manual-bodyType'), 'neutral');
        await p.screenshot({ path: path.join(out, `${name}-${width}-manual.png`), fullPage: true });
        await p.locator('#manual-make').selectOption('ford');
        await state(p.locator('#manual-make'), 'neutral');
        await p.locator('#manual-model').selectOption('fiesta');
        await state(p.locator('#manual-model'), 'neutral');
        await p.setViewportSize({ width: 320, height: 568 });
        await p.evaluate(() => document.documentElement.style.fontSize = '200%');
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= 321));
        await context.close();
      }
    } finally { await browser.close(); }
  }
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ results, nativeDeviceTested: false, reportCreationCalls: 0 }, null, 2));
  console.log(`PASS ${results.length} field-state assertions; Chromium/WebKit mobile/desktop, errors, correction, focus, optional controls, manual entry, no report creation.`);
})().catch(e => { console.error(e); process.exitCode = 1; });
