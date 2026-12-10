// Builds are served via vite preview; screenshots go to screenshots/.
// Browser: CHROME_PATH (cloud) or Chromium from `npx playwright-core install chromium` (local).
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const server = await preview({ preview: { port: 4173 } });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  channel: process.env.CHROME_PATH ? undefined : 'chromium', // full Chromium, headless shell flakes on screenshots
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

const views = [
  ['phone-landscape', 844, 390, true],
  ['phone-portrait', 390, 844, true],
  ['desktop', 1280, 720, false],
];
let errors = 0;
for (const [name, width, height, isMobile] of views) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile, hasTouch: isMobile });
  page.on('console', (m) => m.type() === 'error' && (errors++, console.log(`[${name}] console error: ${m.text()}`)));
  page.on('pageerror', (e) => (errors++, console.log(`[${name}] page error: ${e.message}`)));
  await page.goto(url);
  await page.waitForTimeout(1500);
  const stats = await page.evaluate(() => new Promise((done) => {
    let frames = 0;
    const start = performance.now();
    const tick = () => performance.now() - start < 1000 ? (frames++, requestAnimationFrame(tick))
      : done({ fps: frames, calls: window.__renderer?.info.render.calls, size: window.__renderer?.domElement.width + 'x' + window.__renderer?.domElement.height });
    requestAnimationFrame(tick);
  }));
  await page.screenshot({ path: `screenshots/${name}.png`, animations: 'disabled' });
  console.log(`${name} ${width}x${height}: render ${stats.size}, draw calls ${stats.calls}, ~${stats.fps} FPS (headless)`);
  await page.close();
}

await browser.close();
server.httpServer.close();
console.log(errors ? `${errors} console error(s)` : 'Console: no errors');
process.exit(errors ? 1 : 0);
