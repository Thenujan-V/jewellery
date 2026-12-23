import { routes, test, expect, record } from "./routes";

/**
 * Load metrics per page. "mobile" runs throttled (Fast 4G + 4x CPU, like Lighthouse mobile),
 * "desktop" runs unthrottled. Budgets are reported as warnings, not failures.
 */
const BUDGET = { lcp: 2500, cls: 0.1, fcp: 1800, jsKB: 300 };
const perfRoutes = routes.filter((r) => !r.status);

// run with --workers=1 (npm run test:perf) so timings are not skewed by parallel tests

for (const route of perfRoutes) {
  test(`perf: ${route.name}`, async ({ page, context }, testInfo) => {
    test.skip(!["mobile", "desktop"].includes(testInfo.project.name), "perf runs on mobile (throttled) + desktop");
    const throttled = testInfo.project.name === "mobile";

    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    if (throttled) {
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 150,
        downloadThroughput: (1.6 * 1024 * 1024) / 8,
        uploadThroughput: (750 * 1024) / 8,
      });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    }

    // encoded (on-the-wire) bytes per request
    const sizes = new Map<string, { url: string; type: string; bytes: number }>();
    cdp.on("Network.responseReceived", (e) => sizes.set(e.requestId, { url: e.response.url, type: e.type, bytes: 0 }));
    cdp.on("Network.loadingFinished", (e) => {
      const s = sizes.get(e.requestId);
      if (s) s.bytes = e.encodedDataLength;
    });

    await page.addInitScript(() => {
      const w = window as unknown as { __lcp: number; __cls: number; __lcpEl: string };
      w.__lcp = 0;
      w.__cls = 0;
      w.__lcpEl = "";
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as (PerformanceEntry & { element?: Element; url?: string })[]) {
          w.__lcp = e.startTime;
          const el = e.element;
          w.__lcpEl = el ? `${el.tagName.toLowerCase()} ${(e.url || el.textContent || "").slice(0, 80)}` : "";
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) w.__cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });

    const t0 = Date.now();
    await page.goto(route.path, { waitUntil: "load", timeout: 120_000 });
    const loadWall = Date.now() - t0;
    await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
    await page.waitForTimeout(1500);

    const m = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
      const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
      const w = window as unknown as { __lcp: number; __cls: number; __lcpEl: string };
      return {
        ttfb: Math.round(nav.responseStart),
        fcp: Math.round(fcp),
        lcp: Math.round(w.__lcp),
        lcpElement: w.__lcpEl,
        cls: Number(w.__cls.toFixed(3)),
        domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
        load: Math.round(nav.loadEventEnd),
        domNodes: document.getElementsByTagName("*").length,
      };
    });

    const all = [...sizes.values()];
    const kb = (n: number) => Math.round(n / 1024);
    const sum = (f: (s: { type: string; url: string }) => boolean) => kb(all.filter(f).reduce((a, s) => a + s.bytes, 0));
    const resources = {
      requests: all.length,
      totalKB: sum(() => true),
      jsKB: sum((s) => s.type === "Script"),
      cssKB: sum((s) => s.type === "Stylesheet"),
      imageKB: sum((s) => s.type === "Image"),
      fontKB: sum((s) => s.type === "Font"),
      thirdParty: [...new Set(all.filter((s) => !s.url.startsWith(new URL(page.url()).origin) && !s.url.startsWith("data:")).map((s) => new URL(s.url).host))],
      largest: all
        .sort((a, b) => b.bytes - a.bytes)
        .slice(0, 8)
        .map((s) => `${kb(s.bytes)}KB ${s.type} ${s.url.replace(/^https?:\/\/[^/]+/, "")}`),
    };

    const warnings: string[] = [];
    if (m.lcp > BUDGET.lcp) warnings.push(`LCP ${m.lcp}ms > ${BUDGET.lcp}ms`);
    if (m.fcp > BUDGET.fcp) warnings.push(`FCP ${m.fcp}ms > ${BUDGET.fcp}ms`);
    if (m.cls > BUDGET.cls) warnings.push(`CLS ${m.cls} > ${BUDGET.cls}`);
    if (resources.jsKB > BUDGET.jsKB) warnings.push(`JS ${resources.jsKB}KB > ${BUDGET.jsKB}KB`);
    for (const w of warnings) testInfo.annotations.push({ type: "perf-warning", description: w });

    record(testInfo, "perf", { route: route.path, throttled, loadWall, ...m, ...resources, warnings });
    expect(m.fcp).toBeGreaterThan(0);
  });
}
