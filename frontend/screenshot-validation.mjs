import { chromium } from 'playwright';

const BASE = 'http://localhost:5173';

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
  { name: 'not-found', path: '/no-such-page' },
];

const DESKTOP = { width: 1366, height: 1024 };
const MOBILE = { width: 390, height: 844 };

(async () => {
  const browser = await chromium.launch();
  for (const mode of ['desktop', 'mobile']) {
    const viewport = mode === 'desktop' ? DESKTOP : MOBILE;
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    for (const r of routes) {
      await page.goto(`${BASE}${r.path}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1200); // let animations settle
      const file = `screenshots/valid/${r.name}-${mode}.png`;
      await page.screenshot({ path: file, fullPage: true });
      console.log(`OK ${file} (${viewport.width}x${viewport.height})`);
    }
    await context.close();
  }
  await browser.close();
  console.log('Done');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
