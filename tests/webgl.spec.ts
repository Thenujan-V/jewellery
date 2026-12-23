import { test, expect, record } from "./routes";

// the site deliberately skips 3D on software renderers (webglAvailable in src/lib/hooks.ts),
// so run on the real GPU; on a machine without one this test reports the poster fallback instead
test.use({ channel: "chromium", launchOptions: { args: ["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist"] } });
test("home: WebGL scenes render without errors", async ({ page }, testInfo) => {
  test.skip(!["mobile", "laptop"].includes(testInfo.project.name));
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/");
  await page.waitForTimeout(2500);
  const hero = await page.evaluate(() => {
    const c = document.querySelector("canvas");
    if (!c) return null;
    const r = c.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), webgl: !!(c.getContext("webgl2") || c.getContext("webgl")) };
  });
  record(testInfo, "webgl", { hero, errors });
  expect(hero, "hero canvas present").not.toBeNull();
  expect(hero!.w).toBeGreaterThan(0);
  expect(errors.filter((e) => /webgl|three|THREE|shader/i.test(e))).toEqual([]);
});

test("collections + piece page: vitrine and 3D view render without errors", async ({ page }, testInfo) => {
  test.skip(!["mobile", "laptop"].includes(testInfo.project.name));
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/collections/");
  await page.waitForTimeout(2500);
  const vitrine = await page.locator("[data-film=exhibit] canvas").count();
  await page.goto("/jewellery/gimikki-7/");
  const tabs = page.getByRole("tablist", { name: "Views" }).getByRole("tab");
  await expect(tabs.first()).toBeVisible();
  await page.waitForTimeout(500); // the 3D tab appears once the graphics check has run
  const has3d = (await tabs.last().getAttribute("aria-label")) === "Turn in 3D";
  if (has3d) {
    await tabs.last().click();
    await expect(page.locator("#piece-view canvas")).toHaveCount(1, { timeout: 10_000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `tests/__screens__/${testInfo.project.name}/piece-3d.png` });
  }
  record(testInfo, "webgl-exhibit", { vitrine, has3d, errors });
  // without a usable graphics card both pages fall back to photographs, which is also a pass
  expect(vitrine === 0 || has3d, "3D available on one page but not the other").toBe(true);
  expect(errors.filter((e) => /webgl|three|THREE|shader/i.test(e))).toEqual([]);
});
