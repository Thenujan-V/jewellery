import fs from "node:fs";
import path from "node:path";
import { test as base, expect, type Page, type TestInfo } from "@playwright/test";
import catalogue from "../src/data/catalogue.json";
import { categories } from "../src/data/categories";

const products = catalogue as Array<{ slug: string; images: unknown[] }>;
// two different products (a multi-photo one when the catalogue has any: today every piece has one photo)
const single = products.find((p) => p.images.length === 1) ?? products[0];
const multi = products.find((p) => p.images.length > 1) ?? products.find((p) => p !== single && p.slug.startsWith("necklace")) ?? products[1];

export interface Route {
  name: string;
  path: string;
  /** expected HTTP status */
  status?: number;
}

export const routes: Route[] = [
  { name: "home", path: "/" },
  { name: "collections", path: "/collections/" },
  ...categories.map((c) => ({ name: `collection-${c.id}`, path: c.href })),
  { name: "product-single", path: `/jewellery/${single.slug}/` },
  { name: "product-2", path: `/jewellery/${multi.slug}/` },
  { name: "about", path: "/about/" },
  { name: "contact", path: "/contact/" },
  { name: "customize", path: "/customize/" },
  { name: "not-found", path: "/this-page-does-not-exist/", status: 404 },
];

export const productPath = `/jewellery/${multi.slug}/`;

/**
 * Test fixture that skips the first-visit intro curtain (see IntroCurtain.tsx):
 * the head script only adds html.nk-intro when sessionStorage has no flag.
 */
export const test = base.extend<{ skipIntro: boolean }>({
  skipIntro: [true, { option: true }],
  page: async ({ page, skipIntro }, use) => {
    if (skipIntro) {
      await page.addInitScript(() => {
        try {
          sessionStorage.setItem("nk-intro-seen", "1");
        } catch {}
      });
    }
    await use(page);
  },
});
export { expect };

/** Scroll the whole page in steps so lazy images, reveals and ScrollTriggers fire, then return to top. */
export async function scrollThrough(page: Page, maxSteps = 80) {
  await page.evaluate(async (maxSteps) => {
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    let last = -1;
    for (let i = 0; i < maxSteps; i++) {
      window.scrollBy(0, Math.round(window.innerHeight * 0.85));
      await wait(120);
      const y = window.scrollY;
      if (y === last) break;
      last = y;
    }
    await wait(300);
    window.scrollTo(0, 0);
    await wait(300);
  }, maxSteps);
}

/** Wait until every <img> currently in the document has finished loading (or failed). */
export async function waitForImages(page: Page, timeout = 15_000) {
  await page
    .waitForFunction(() => Array.from(document.images).every((i) => i.complete), null, { timeout })
    .catch(() => {});
}

/** Write structured findings for the summary report (one file per test, so workers never collide). */
export function record(testInfo: TestInfo, kind: string, data: unknown) {
  const dir = path.join(process.cwd(), "tests", "__screens__", "_findings");
  fs.mkdirSync(dir, { recursive: true });
  const file = `${kind}__${testInfo.project.name}__${testInfo.title.replace(/[^a-z0-9-]+/gi, "_")}.json`;
  fs.writeFileSync(path.join(dir, file), JSON.stringify({ kind, project: testInfo.project.name, test: testInfo.title, data }, null, 2));
}

export const isMobileProject = (name: string) => name === "mobile-s" || name === "mobile" || name === "tablet";
