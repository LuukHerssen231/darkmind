import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1366, height: 1024 } });
  for (const path of ['/learning', '/files']) {
    await page.goto('http://localhost:5173' + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    const title = await page.locator('h1').textContent();
    const cards = await page.locator('[class*="grid"] > *').count();
    console.log(path + ': h1=' + title + ', cards=' + cards);
  }
  await browser.close();
})();