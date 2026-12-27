// End-to-end check of the Inlet prototype in real Chrome.
// Run: PW=<path to playwright-core> node tests/e2e.cjs
// Walks today -> owner publish -> driver -> report -> owner reconfirm, checks
// every screen for overflow and console errors, and saves screenshots to shots/.
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PW || 'playwright-core');

const ROOT = path.resolve(__dirname, '..');
const URL = 'file://' + path.join(ROOT, 'index.html');
const SHOTS = path.join(ROOT, 'shots');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
let failures = 0;

function check(cond, msg) {
  console.log((cond ? 'PASS ' : 'FAIL ') + msg);
  if (!cond) failures++;
}

async function go(page, id) {
  await page.evaluate((h) => { location.hash = '#/' + h; }, id);
  await page.waitForFunction((h) => document.getElementById('screen').dataset.screen === h, id);
}

const text = (page) => page.locator('#screen').innerText();

// Overflow: content taller than the phone, or anything wider than the screen.
async function layout(page, name) {
  const r = await page.evaluate(() => {
    const s = document.getElementById('screen');
    const wide = [...s.querySelectorAll('*')].filter((el) => {
      const b = el.getBoundingClientRect(), sb = s.getBoundingClientRect();
      return b.width > 0 && (b.right > sb.right + 1 || b.left < sb.left - 1);
    }).map((el) => el.tagName + '.' + el.className).slice(0, 3);
    return { h: s.scrollHeight, wide };
  });
  check(r.wide.length === 0, name + ': nothing wider than the screen ' + (r.wide.length ? JSON.stringify(r.wide) : ''));
  check(r.h <= 844, name + ': fits the 844px screen without scrolling (height ' + r.h + ')');
  await page.locator('.phone').screenshot({ path: path.join(SHOTS, name + '.png') });
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 960 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errors.push(m.text()); });
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  // 1. Today, before the venue declares anything.
  await go(page, 'place');
  check(await page.locator('.pcard').count() === 0, 'today: no Inlet card before publish');
  check((await text(page)).includes('Paid parking garage'), 'today: Google parking tags shown');
  await layout(page, '01-place-today');
  await go(page, 'park'); await layout(page, '02-park-today');
  await go(page, 'nav');
  check((await text(page)).includes('No parking declared'), 'today: route goes to the front door');
  await layout(page, '03-nav-today');
  await go(page, 'arrive');
  check((await text(page)).includes('Now find parking'), 'today: arrive tells driver to find parking');
  await layout(page, '04-arrive-today');

  // 2. Owner declares parking.
  await go(page, 'owner'); await layout(page, '05-owner-before');
  await go(page, 'setup');
  check(await page.locator('[data-tag-for="facility"]').innerText() === 'From your website', 'setup: facility tagged from website');
  check(await page.locator('#f-height').inputValue() === '6\'8"', 'setup: height prefilled 6\'8" from website');
  check(await page.locator('[data-tag-for="hours"]').innerText() === 'Not on your website', 'setup: hours flagged missing');
  await layout(page, '06-setup');
  await page.locator('#f-hours').fill('6 AM to midnight');
  check(await page.locator('[data-tag-for="hours"]').innerText() === 'Edited by you', 'setup: tag updates while typing');
  await go(page, 'review');
  check(await page.locator('.notice').count() === 0, 'review: no missing-field warning once hours added');
  await layout(page, '07-review');
  await page.locator('[data-action="publish"]').click();
  check((await text(page)).includes('Live on your listing'), 'review: publish confirms live');
  check(await page.locator('[data-action="publish"]').isDisabled(), 'review: button disabled after publish');

  // 3. Driver sees the declared parking, survives a reload.
  await page.reload();
  await go(page, 'place');
  const card = await text(page);
  check(card.includes('Car entrance on 2nd Ave') && card.includes('Max height 6\'8"') && card.includes('Open 6 AM to midnight'), 'driver: card shows entrance, height, hours after reload');
  await layout(page, '08-place-declared');
  await go(page, 'park'); await layout(page, '09-park-declared');
  await go(page, 'nav');
  check((await text(page)).includes('Turn left into the garage'), 'driver: left turn from southbound 2nd Ave');
  await layout(page, '10-nav-declared');

  // 4. Driver reports a change; the note must render as text, not HTML.
  await go(page, 'arrive');
  await page.locator('#spot').fill('P2 row C');
  await page.locator('[data-value="changed"]').click();
  await page.locator('#flag-note').fill('Rate was $28 <img src=x onerror="window.__xss=1">');
  await layout(page, '11-arrive-report');
  await page.locator('[data-action="send-flag"]').click();
  check((await text(page)).includes('Sent.'), 'driver: report sent');
  await go(page, 'owner');
  check((await text(page)).includes('Rate was $28 <img'), 'owner: report visible, escaped as text');
  check(await page.evaluate(() => !window.__xss), 'owner: report HTML did not execute');
  await layout(page, '12-owner-report');
  await go(page, 'place');
  check((await text(page)).includes('1 driver reported a change'), 'driver: card shows the open report');

  // 5. Owner reconfirms, then moves the entrance to 3rd Ave.
  await go(page, 'review');
  const btn = page.locator('[data-action="publish"]');
  check(await btn.innerText() === 'Reconfirm as correct' && !(await btn.isDisabled()), 'review: reconfirm offered for open report');
  await btn.click();
  await go(page, 'place');
  check(!(await text(page)).includes('reported a change'), 'driver: report cleared after reconfirm');
  await go(page, 'setup');
  const box = await page.locator('[data-action="pick-entrance"]').boundingBox();
  await page.mouse.click(box.x + box.width * 0.9, box.y + box.height / 2);
  check((await text(page)).includes('Now: 3rd Ave'), 'setup: clicking east side moves entrance to 3rd Ave');
  await go(page, 'review'); await btn.click();
  await go(page, 'nav');
  check((await text(page)).includes('Turn right into the garage'), 'driver: right turn for a 3rd Ave entrance');

  // 6. Reset returns to today.
  await page.locator('#reset').click();
  check(await page.locator('.pcard').count() === 0, 'reset: back to today');

  // 7. Phone width: the screen becomes the page.
  await page.setViewportSize({ width: 390, height: 844 });
  await go(page, 'place');
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  check(sw <= 390, 'mobile: no horizontal scroll at 390px (scrollWidth ' + sw + ')');
  await page.screenshot({ path: path.join(SHOTS, '13-mobile.png') });

  check(errors.length === 0, 'no console or page errors ' + (errors.length ? JSON.stringify(errors) : ''));
  await browser.close();
  console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
