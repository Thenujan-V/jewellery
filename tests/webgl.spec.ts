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
