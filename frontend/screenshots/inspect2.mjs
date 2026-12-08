import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1366, height: 1024 } });
  const page = await context.newPage();

  page.on('console', msg => console.log('BROWSER:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Check sidebar nav items
  const navItems = await page.locator('aside nav a').allTextContents();
  console.log('=== SIDEBAR NAV ITEMS ===');
  navItems.forEach((item, i) => console.log(`${i+1}. ${item.trim()}`));

  // Check subscription card button text
  const subCard = await page.locator('aside .border-t:last-of-type button, aside .border-t:last-of-type').allTextContents();
  console.log('\n=== SUBSCRIPTION CARD ===');
  console.log(subCard.join(' | '));

  // Check top bar right side buttons
  const topBarRight = await page.locator('header .flex.items-center.gap-1.ml-4').innerHTML();
  console.log('\n=== TOP BAR RIGHT SECTION ===');
  console.log(topBarRight.substring(0, 3000));

  await browser.close();
})();
