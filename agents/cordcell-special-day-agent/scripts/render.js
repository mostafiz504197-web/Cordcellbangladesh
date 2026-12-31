// Usage: node scripts/render.js content/<ID>
// Renders design.html at 1080x1080 (body.square) and 1080x1920 (body.vertical), and fails if text is cut off.
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

(async () => {
  const dir = path.resolve(process.argv[2] || '');
  const browser = await chromium.launch();
  let bad = 0;
  for (const [name, height] of [['square', 1080], ['vertical', 1920]]) {
    const page = await browser.newPage({ viewport: { width: 1080, height } });
    await page.goto(pathToFileURL(path.join(dir, 'design.html')).href);
    await page.evaluate((n) => { document.body.className = n; }, name);
    await page.evaluate(() => document.fonts.ready);
    const problems = await page.evaluate(() => {
      const out = [];
      for (const img of document.images) if (!img.naturalWidth) out.push('image missing: ' + img.getAttribute('src'));
      for (const f of document.fonts) if (f.status === 'error') out.push('font failed: ' + f.family);
      for (const el of document.querySelectorAll('body *')) {
        const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!text || el.closest('style,script') || !el.getClientRects().length) continue;
        const r = el.getBoundingClientRect();
        const label = el.textContent.trim().slice(0, 30);
        if (r.left < 24 || r.top < 24 || r.right > innerWidth - 24 || r.bottom > innerHeight - 24) out.push('too near the edge: ' + label);
        if (!el.closest('svg') && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') out.push('text overflows: ' + label);
        if (parseFloat(getComputedStyle(el).fontSize) < 26) out.push('text under 26px: ' + label);
      }
      return out;
    });
    await page.screenshot({ path: path.join(dir, name + '.png') });
    problems.forEach((p) => console.error(`${name}: ${p}`));
    bad += problems.length;
    await page.close();
  }
  await browser.close();
  console.log(bad ? `${bad} problem(s)` : 'rendered square.png and vertical.png');
  process.exit(bad ? 1 : 0);
})();
