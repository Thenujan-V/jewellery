import { routes, test, expect, scrollThrough, waitForImages, record, isMobileProject } from "./routes";

/**
 * Layout checks at every viewport. html/body use `overflow-x: clip`, so a page that
 * overflows never shows a horizontal scrollbar: content is silently cut off instead.
 * We therefore look for individual visible elements that stick out past the viewport.
 */
for (const route of routes) {
  test(`layout: ${route.name}`, async ({ page }, testInfo) => {
    const res = await page.goto(route.path, { waitUntil: "load" });
    expect(res?.status(), "HTTP status").toBe(route.status ?? 200);

    await scrollThrough(page);
    await waitForImages(page);
    await page.waitForTimeout(400);

    const report = await page.evaluate((mobile) => {
      const vw = document.documentElement.clientWidth;
      const clips = (el: Element | null): boolean => {
        for (let a = el?.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
          const s = getComputedStyle(a);
          if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) return true;
        }
        return false;
      };
      const visible = (el: Element) => {
        const s = getComputedStyle(el);
        if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0) return false;
        if (el.closest("[aria-hidden='true'],[inert]")) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };
      const describe = (el: Element) => {
        const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/).slice(0, 4).join(".") : "";
        const txt = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
        return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${cls ? "." + cls : ""}${txt ? ` "${txt}"` : ""}`;
      };

      // elements cut off by the viewport edge (not inside a scroller/clipper of their own)
      const overflow: { el: string; left: number; right: number }[] = [];
      for (const el of Array.from(document.body.querySelectorAll("*"))) {
        if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
        const r = el.getBoundingClientRect();
        if (r.right <= vw + 1 && r.left >= -1) continue;
        if (!visible(el) || clips(el)) continue;
        // only report the outermost offender
        const parent = el.parentElement;
        if (parent && overflow.length && parent.getBoundingClientRect().right > vw + 1 && !clips(parent) && visible(parent)) continue;
        overflow.push({ el: describe(el), left: Math.round(r.left), right: Math.round(r.right) });
      }

      // small touch targets (WCAG 2.5.8 minimum is 24px, comfortable is 44px)
      const smallTargets: { el: string; w: number; h: number }[] = [];
      if (mobile) {
        for (const el of Array.from(document.querySelectorAll("a[href],button,input,select,textarea,[role=tab],[role=button]"))) {
          if (!visible(el)) continue;
          const r = el.getBoundingClientRect();
          // inline text links inside a paragraph are exempt
          if (el.tagName === "A" && getComputedStyle(el).display === "inline" && el.closest("p,li")) continue;
          if (r.width < 32 || r.height < 32) smallTargets.push({ el: describe(el), w: Math.round(r.width), h: Math.round(r.height) });
        }
      }

      // tiny text
      const smallText = new Map<string, number>();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = n.textContent?.trim();
        const el = n.parentElement;
        if (!t || !el || !visible(el)) continue;
        const size = parseFloat(getComputedStyle(el).fontSize);
        if (size < 12) smallText.set(`${describe(el)} (${size}px)`, size);
      }

      // images rendered at a different aspect ratio than their file (stretched/squashed)
      const distorted: string[] = [];
      for (const img of Array.from(document.images)) {
        if (!img.naturalWidth || !visible(img)) continue;
        const fit = getComputedStyle(img).objectFit;
        if (fit === "cover" || fit === "contain") continue;
        const r = img.getBoundingClientRect();
        const want = img.naturalWidth / img.naturalHeight;
        const got = r.width / r.height;
        if (Math.abs(want - got) / want > 0.05) distorted.push(`${img.currentSrc.split("/").pop()} ${Math.round(r.width)}x${Math.round(r.height)}`);
      }

      const brokenImages = Array.from(document.images)
        .filter((i) => i.complete && i.naturalWidth === 0 && (i.currentSrc || i.src))
        .map((i) => i.currentSrc || i.src);

      return {
        vw,
        scrollWidth: document.documentElement.scrollWidth,
        docHeight: document.documentElement.scrollHeight,
        overflow: overflow.slice(0, 25),
        smallTargets: smallTargets.slice(0, 25),
        smallText: [...smallText.keys()].slice(0, 25),
        distorted,
        brokenImages,
      };
    }, isMobileProject(testInfo.project.name));

    record(testInfo, "layout", { route: route.path, ...report });

    await page.screenshot({
      path: `tests/__screens__/${testInfo.project.name}/${route.name}.png`,
      fullPage: true,
      animations: "disabled",
    });
    await page.screenshot({ path: `tests/__screens__/${testInfo.project.name}/${route.name}--fold.png`, animations: "disabled" });

    expect.soft(report.brokenImages, "broken images").toEqual([]);
    expect.soft(report.overflow, `elements cut off at ${report.vw}px`).toEqual([]);
    expect.soft(report.distorted, "stretched images").toEqual([]);
  });
}
