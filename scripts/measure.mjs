import { chromium } from "@playwright/test";

const base = process.env.AUDIT_URL ?? "http://localhost:3100";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

try {
  for (const [screen, options] of [
    ["desktop 1440 × 900", { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }],
    ["mobile emulado 390 × 844", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }],
  ]) {
    const runs = [];
    for (let index = 0; index < 3; index++) {
      const context = await browser.newContext(options);
      try {
        const page = await context.newPage();
        await page.addInitScript(() => {
          window.mimoLab = { lcp: null, cls: 0 };
          new PerformanceObserver((list) => {
            for (const { startTime } of list.getEntries()) window.mimoLab.lcp = startTime;
          }).observe({ type: "largest-contentful-paint", buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) window.mimoLab.cls += entry.value;
            }
          }).observe({ type: "layout-shift", buffered: true });
        });

        await page.goto(base, { waitUntil: "load" });
        await page.locator('.story[data-renderer="webgl"]').waitFor({ timeout: 16000 });
        const ready = await page.evaluate(() => performance.now());
        await page.waitForTimeout(1000);

        const metrics = await page.evaluate(async () => {
          const framesPerSecond = await new Promise((resolve) => {
            let ticks = 0;
            const start = performance.now();
            const sample = (now) => {
              ticks++;
              const elapsed = now - start;
              if (elapsed < 1600) requestAnimationFrame(sample);
              else resolve(ticks * 1000 / elapsed);
            };
            requestAnimationFrame(sample);
          });

          const canvas = document.querySelector(".story-stage canvas");
          const navigation = performance.getEntriesByType("navigation")[0];
          const resources = performance.getEntriesByType("resource");
          return {
            ttfb: Math.round(navigation.responseStart),
            lcp: Math.round(window.mimoLab.lcp),
            cls: +window.mimoLab.cls.toFixed(4),
            fps: +framesPerSecond.toFixed(1),
            dpr: +(canvas.width / canvas.clientWidth).toFixed(2),
            transferredKiB: Math.round((navigation.transferSize + resources.reduce((sum, entry) => sum + entry.transferSize, 0)) / 1024),
          };
        });
        runs.push({ ...metrics, webglReady: Math.round(ready) });
      } finally {
        await context.close();
      }
    }
    const median = Object.fromEntries(Object.keys(runs[0]).map((metric) => [
      metric,
      runs.map((run) => run[metric]).sort((a, b) => a - b)[1],
    ]));
    console.log(JSON.stringify({ screen, runs, median }));
  }
} finally {
  await browser.close();
}
