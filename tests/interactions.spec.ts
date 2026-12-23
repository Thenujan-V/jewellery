import { test, expect, productPath, record, isMobileProject } from "./routes";

test.describe("intro curtain", () => {
  test.use({ skipIntro: false });
  test("first visit: curtain shows and lifts within ~1.6s + exit animation", async ({ page }, testInfo) => {
    test.skip(!["mobile", "desktop"].includes(testInfo.project.name));
    const t0 = Date.now();
    await page.goto("/", { waitUntil: "commit" });
    await expect(page.locator(".nk-curtain")).toBeAttached({ timeout: 5000 });
    await expect(page.locator(".nk-curtain")).toHaveCount(0, { timeout: 6000 });
    const ms = Date.now() - t0;
    record(testInfo, "intro", { curtainGoneAfterMs: ms });
    expect(ms, "curtain gone (cap 1.6s + 0.9s exit, plus page load)").toBeLessThan(5000);
  });
});

test("mobile menu: open, scroll lock, focus trap, escape, navigate", async ({ page }, testInfo) => {
  test.skip(!isMobileProject(testInfo.project.name), "drawer exists below lg only");
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open menu" });
  await expect(toggle).toBeVisible();
  await toggle.click();
  const menu = page.locator("#mobile-menu");
  await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
  await expect(menu).not.toHaveAttribute("aria-hidden", "true");
  expect(await page.evaluate(() => document.body.style.overflow), "scroll lock").toBe("hidden");

  // focus stays inside header + drawer while tabbing
  for (let i = 0; i < 25; i++) await page.keyboard.press("Tab");
  const inside = await page.evaluate(() => {
    const a = document.activeElement;
    return !!a && (!!a.closest("#mobile-menu") || !!a.closest("header"));
  });
  expect(inside, "focus trapped in menu").toBe(true);

  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-hidden", "true");
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");

  // open again and navigate via a link
  await page.getByRole("button", { name: "Open menu" }).click();
  const link = menu.locator('a[href="/about/"]').first();
  await link.click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(menu).toHaveAttribute("aria-hidden", "true");

  // the menu itself must fit the viewport
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `tests/__screens__/${testInfo.project.name}/menu-open.png` });
});

test("desktop collections dropdown", async ({ page }, testInfo) => {
  test.skip(isMobileProject(testInfo.project.name), "dropdown exists at lg and up");
  await page.goto("/");
  const btn = page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: /Collections/ });
  await btn.click();
  await expect(btn).toHaveAttribute("aria-expanded", "true");
  const menu = page.locator("#collections-menu");
  await expect(menu).toBeVisible();
  expect(await menu.locator("a[href^='/collections/']").count()).toBeGreaterThanOrEqual(4);
  await page.screenshot({ path: `tests/__screens__/${testInfo.project.name}/dropdown-open.png` });
  await page.keyboard.press("Escape");
});

test("search: open, query, results, navigate", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search jewellery" }).click();
  // closed dialogs are aria-hidden (out of the a11y tree), so locate by attribute, not role
  const dialog = page.locator("[role=dialog][aria-label=\"Search jewellery\"]");
  await expect(dialog).not.toHaveAttribute("aria-hidden", "true");
  const input = page.getByRole("combobox", { name: "Search by jewellery name" });
  await expect(input).toBeVisible();
  await input.fill("necklace");
  const options = page.locator("#search-results [role=option]");
  await expect(options.first()).toBeVisible({ timeout: 10_000 });
  const count = await options.count();
  await page.screenshot({ path: `tests/__screens__/${testInfo.project.name}/search-results.png` });
  record(testInfo, "search", { query: "necklace", results: count });
  await options.first().locator("a").click();
  await expect(page).toHaveURL(/\/jewellery\/[^/]+\/$/);

  // a query with no match shows a helpful message rather than an empty box
  await page.getByRole("button", { name: "Search jewellery" }).click();
  await input.fill("zzzzqqq");
  await expect(dialog.getByText(/ask the showroom/i)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveAttribute("aria-hidden", "true");
});

test("piece views + lightbox", async ({ page }, testInfo) => {
  await page.goto(productPath);
  const tabs = page.getByRole("tablist", { name: "Views" }).getByRole("tab");
  if ((await tabs.count()) > 1) {
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    // arrow keys move between views
    await page.keyboard.press("ArrowLeft");
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
    await tabs.nth(1).click();
  }
  await page.getByRole("button", { name: "View full screen" }).click();
  const lb = page.locator("[role=dialog][aria-label$=\"full screen photo\"]");
  await expect(lb).not.toHaveAttribute("aria-hidden", "true");
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: "Zoom in" }).click();
  await page.screenshot({ path: `tests/__screens__/${testInfo.project.name}/lightbox.png` });
  await page.keyboard.press("Escape");
  await expect(lb).toHaveAttribute("aria-hidden", "true");
});

test("collections: type tabs, More menu, URL", async ({ page }, testInfo) => {
  await page.goto("/collections/");
  await page.locator("#gallery").scrollIntoViewIfNeeded();
  const types = page.getByRole("group", { name: "Jewellery type" });
  const rings = types.getByRole("button", { name: /^Rings/ });
  await rings.click();
  await expect(rings).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/type=Rings/);
  await page.waitForTimeout(1200); // old grid out, new grid in
  const labels = await page.locator("#gallery a[href^='/jewellery/'] h3 + p span:last-child").allTextContents();
  expect(labels.length).toBeGreaterThan(0);
  expect(new Set(labels)).toEqual(new Set(["Rings"]));

  const more = types.getByRole("button", { name: "More", exact: true });
  await more.click();
  await expect(more).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await more.click();
  await page.getByRole("menuitemradio", { name: /Chains/ }).click();
  await expect(page).toHaveURL(/type=Chains/);
  await expect(types.getByRole("button", { name: /Chains/ })).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: `tests/__screens__/${testInfo.project.name}/collections-tabs.png` });
});

test("enquiry form: validation + well-formed WhatsApp link (nothing sent)", async ({ page }, testInfo) => {
  test.skip(!["mobile", "desktop"].includes(testInfo.project.name));
  // capture window.open instead of opening WhatsApp
  await page.addInitScript(() => {
    (window as unknown as { __opened: string[] }).__opened = [];
    window.open = ((url: string) => {
      (window as unknown as { __opened: string[] }).__opened.push(String(url));
      return null;
    }) as typeof window.open;
  });
  await page.goto("/contact/");
  const form = page.locator("form").filter({ has: page.locator("button[type=submit]") }).first();
  await form.scrollIntoViewIfNeeded();
  await form.locator("button[type=submit]").click();
  await expect(form.getByRole("alert")).toBeVisible();

  await form.locator('input[id$="-name"]').fill("Playwright Test");
  await form.locator("textarea").fill("Testing the enquiry form layout.");
  await form.locator("button[type=submit]").click();
  const opened = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);
  record(testInfo, "enquiry", { opened });
  expect(opened).toHaveLength(1);
  expect(opened[0]).toMatch(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//);
  expect(decodeURIComponent(opened[0])).toContain("Playwright Test");
});
