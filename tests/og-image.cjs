// Renders media/og-image.png (1200x627), the link-preview image for LinkedIn and others.
// Run: PW=<path to playwright-core> node tests/og-image.cjs
const path = require('path');
const { chromium } = require(process.env.PW || 'playwright-core');

(async () => {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const page = await browser.newPage({ viewport: { width: 1200, height: 627 } });
  await page.goto('file://' + path.join(root, 'index.html'));
  // Show the declared state, scaled so the guide and the phone fit one frame.
  await page.evaluate(() => {
    localStorage.clear();
    Inlet.store.setDraft({ hours: '' });
    Inlet.store.publish();
    location.hash = '#/place';
    const css = document.createElement('style');
    css.textContent = '.layout{padding:28px 48px;gap:48px;grid-template-columns:520px auto}' +
      '.device{position:static}.phone{transform:scale(.66);transform-origin:top left;margin-bottom:-300px}' +
      '#screen-list,.reset,.sources,.side h2:last-of-type,.status{display:none}.side h1{font-size:64px}.pitch{font-size:22px}';
    document.head.appendChild(css);
  });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(root, 'media', 'og-image.png') });
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
