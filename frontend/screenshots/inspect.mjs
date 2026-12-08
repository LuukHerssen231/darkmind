import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1366, height: 1024 } });
  const page = await context.newPage();

  // Listen to console logs
  page.on('console', msg => console.log('BROWSER:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Get the top bar HTML
  const topBarHtml = await page.locator('header').innerHTML();
  console.log('=== TOP BAR HTML ===');
  console.log(topBarHtml.substring(0, 5000));

  // Check for specific elements
  const themeToggle = await page.locator('button[aria-label="Переключение темы оформления"]').count();
  const bell = await page.locator('button[aria-label="Уведомления"]').count();
  const settings = await page.locator('button[aria-label="Настройки"]').count();
  const userMenu = await page.locator('button[aria-label="Меню пользователя"]').count();
  console.log(`\n=== ELEMENT COUNTS ===`);
  console.log(`Theme toggle buttons: ${themeToggle}`);
  console.log(`Bell buttons: ${bell}`);
  console.log(`Settings buttons: ${settings}`);
  console.log(`User menu buttons: ${userMenu}`);

  // Check all buttons in header
  const allButtons = await page.locator('header button').count();
  console.log(`Total buttons in header: ${allButtons}`);

  // Get all SVG icons in header
  const svgCount = await page.locator('header svg').count();
  console.log(`SVG icons in header: ${svgCount}`);

  await browser.close();
})();
