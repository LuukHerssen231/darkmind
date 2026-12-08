import { chromium } from 'playwright';

const routes = [
  { name: 'dashboard', path: '/' },
  { name: 'workspace', path: '/workspace' },
  { name: 'darkmind-task', path: '/darkmind' },
  { name: 'darkmind-hub', path: '/darkmind/hub' },
  { name: 'mode-developer', path: '/mode/developer' },
  { name: 'projects', path: '/projects' },
  { name: 'knowledge', path: '/knowledge' },
  { name: 'settings', path: '/settings' },
  { name: 'profile', path: '/profile' },
  { name: 'plugins', path: '/plugins' },
  { name: 'help', path: '/help' },
  { name: 'analytics', path: '/analytics' },
  { name: 'not-found', path: '/nonexistent' },
];

const viewports = [
  { name: 'desktop', width: 1366, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];

const validDir = 'screenshots/valid';

(async () => {
  const browser = await chromium.launch();
  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    for (const route of routes) {
      await page.goto(`http://localhost:5173${route.path}`, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(1000);
      const file = `${validDir}/${route.name}-${vp.name}.png`;
      await page.screenshot({ path: file, fullPage: true });
      console.log(`Captured: ${file}`);
    }
    await context.close();
  }
  await browser.close();
  console.log('Done capturing all screenshots.');
})();
