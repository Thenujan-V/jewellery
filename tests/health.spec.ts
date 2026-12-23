import { routes, test, expect, scrollThrough, record } from "./routes";

// Health checks don't depend on viewport much: run them on one phone and one desktop size.
test.beforeEach(({}, testInfo) => {
  test.skip(!["mobile", "desktop"].includes(testInfo.project.name), "health runs on mobile + desktop only");
});

for (const route of routes) {
  test(`health: ${route.name}`, async ({ page, baseURL }, testInfo) => {
    const consoleErrors: string[] = [];
    const consoleWarnings: string[] = [];
    const pageErrors: string[] = [];
    const failed: string[] = [];
    const badStatus: string[] = [];

    page.on("console", (m) => {
      // a 404 page logs its own 404 status: expected, not an error
      if (m.type() === "error" && !(route.status === 404 && /status of 404/.test(m.text()))) consoleErrors.push(m.text().slice(0, 300));
      if (m.type() === "warning") consoleWarnings.push(m.text().slice(0, 300));
    });
    page.on("pageerror", (e) => pageErrors.push(`${e.name}: ${e.message}`.slice(0, 300)));
    page.on("requestfailed", (r) => {
      const err = r.failure()?.errorText ?? "";
      // aborted navigations/prefetches are normal when the page moves on
      if (/ERR_ABORTED/.test(err)) return;
      failed.push(`${r.url()} — ${err}`);
    });
    page.on("response", (r) => {
      const own = r.url().startsWith(baseURL!);
      if (r.status() >= 400 && !(own && r.url().endsWith(route.path) && route.status === 404)) badStatus.push(`${r.status()} ${r.url()}`);
    });

    await page.goto(route.path, { waitUntil: "load" });
    await scrollThrough(page);
    await page.waitForTimeout(800);

    const meta = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
      lang: document.documentElement.lang,
      viewport: document.querySelector('meta[name="viewport"]')?.getAttribute("content") ?? "",
      h1: Array.from(document.querySelectorAll("h1")).map((h) => h.textContent?.trim().replace(/\s+/g, " ")),
      imgsNoAlt: Array.from(document.images)
        .filter((i) => !i.hasAttribute("alt"))
        .map((i) => i.currentSrc || i.src),
      buttonsNoName: Array.from(document.querySelectorAll("button,a[href]"))
        .filter((b) => !(b.textContent?.trim() || b.getAttribute("aria-label") || b.getAttribute("title") || b.querySelector("img[alt]:not([alt=''])")))
        .map((b) => b.outerHTML.slice(0, 120)),
      dupIds: (() => {
        const seen = new Map<string, number>();
        document.querySelectorAll("[id]").forEach((e) => seen.set(e.id, (seen.get(e.id) ?? 0) + 1));
        return [...seen].filter(([, n]) => n > 1).map(([id]) => id);
      })(),
      internalLinks: Array.from(new Set(Array.from(document.querySelectorAll<HTMLAnchorElement>("a[href]")).map((a) => a.href)))
        .filter((h) => h.startsWith(location.origin))
        .map((h) => h.split("#")[0]),
    }));

    record(testInfo, "health", { route: route.path, consoleErrors, consoleWarnings, pageErrors, failed, badStatus, ...meta, internalLinks: meta.internalLinks.length });

    expect.soft(pageErrors, "uncaught JS errors").toEqual([]);
    expect.soft(consoleErrors, "console errors").toEqual([]);
    expect.soft(failed, "failed requests").toEqual([]);
    expect.soft(badStatus, "4xx/5xx responses").toEqual([]);
    expect.soft(meta.title, "<title>").not.toBe("");
    expect.soft(meta.h1.length, `exactly one <h1> (found: ${JSON.stringify(meta.h1)})`).toBe(1);
    expect.soft(meta.imgsNoAlt, "images without alt").toEqual([]);
    expect.soft(meta.buttonsNoName, "links/buttons without an accessible name").toEqual([]);
    expect.soft(meta.dupIds, "duplicate ids").toEqual([]);
  });
}

test("health: search-index.json", async ({ request }) => {
  const res = await request.get("/search-index.json");
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(Array.isArray(body) ? body.length : Object.keys(body).length).toBeGreaterThan(0);
});

test("health: internal links resolve", async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "once is enough");
  test.setTimeout(300_000);
  const links = new Set<string>();
  for (const p of ["/", "/collections/", "/about/", "/contact/", "/customize/"]) {
    await page.goto(p);
    const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => (a as HTMLAnchorElement).href).filter((h) => h.startsWith(location.origin)));
    hrefs.forEach((h) => links.add(h.split("#")[0]));
  }
  const broken: string[] = [];
  for (const l of links) {
    const r = await request.get(l, { maxRedirects: 3 });
    if (r.status() >= 400) broken.push(`${r.status()} ${l}`);
  }
  record(testInfo, "links", { checked: links.size, broken });
  expect(broken).toEqual([]);
});
