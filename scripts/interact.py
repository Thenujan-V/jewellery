"""Interaction checks: search, filters, lightbox zoom, mobile menu, enquiry links, nav links."""
import os, sys, re, json
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000"
results, console = [], []

def until(page, js, arg=None, timeout=30000):
    """Wait for a condition instead of a fixed time: software-rendered browsers can be very slow."""
    try:
        page.wait_for_function(js, arg=arg, timeout=timeout)
        return True
    except Exception:
        return False

def ok(name, cond, extra=""):
    results.append(("PASS" if cond else "FAIL", name, extra))

with sync_playwright() as p:
    b = p.chromium.launch(**({"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}),
                          args=["--enable-gpu", "--ignore-gpu-blocklist"] + (["--use-angle=d3d11"] if sys.platform == "win32" else []))
    ctx = b.new_context(viewport={"width": 1440, "height": 900})
    ctx.add_init_script("Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8})")
    pg = ctx.new_page()
    pg.on("console", lambda m: console.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: console.append(f"pageerror: {e}"))

    # Home without screenshots: console must be clean
    pg.goto(BASE + "/", wait_until="networkidle"); pg.wait_for_timeout(3500)
    ok("home: live 3D, or the photograph on a machine without a graphics card", until(pg, "() => !!document.querySelector('canvas, [data-film=hero] img.crop-foot')"))
    ok("home: no console errors/warnings", not console, "; ".join(console[:4]))
    console.clear()

    # No cart / checkout / login anywhere on home
    txt = pg.inner_text("body").lower()
    ok("no commerce wording", not re.search(r"add to cart|buy now|checkout|my account|log ?in|wishlist", txt))

    # Search overlay via button
    pg.click("button[aria-label='Search jewellery']")
    pg.wait_for_timeout(300)
    pg.fill("input[aria-label='Search by jewellery name']", "bangle")
    pg.wait_for_timeout(300)
    n = pg.locator("#search-results li a").count()
    ok("search 'bangle' finds results", n >= 3, f"{n} results")
    pg.keyboard.press("Enter"); pg.wait_for_url(re.compile(r"/jewellery/"), timeout=8000)
    ok("search Enter opens a product", "/jewellery/" in pg.url, pg.url)

    # Keyboard shortcut opens search
    pg.goto(BASE + "/about/", wait_until="networkidle"); pg.wait_for_timeout(500)
    pg.keyboard.press("/"); pg.wait_for_timeout(150)
    ok("'/' opens search", pg.locator("[role=dialog][aria-label='Search jewellery'][aria-hidden=false]").count() == 1)
    pg.keyboard.press("Escape"); pg.wait_for_timeout(250)
    ok("Esc closes search", pg.locator("[role=dialog][aria-label='Search jewellery'][aria-hidden=true]").count() == 1)

    # Collections filters + search + URL sync
    pg.goto(BASE + "/collections/", wait_until="networkidle"); pg.wait_for_timeout(800)
    total = pg.locator("a[href^='/jewellery/']").count()
    total_all = pg.locator("section[aria-label='All jewellery'] a[href^='/jewellery/']").count()
    pg.click("button[aria-pressed]:has-text('Diamond')"); pg.wait_for_timeout(500)
    d = pg.locator("section[aria-label='All jewellery'] a[href^='/jewellery/']").count()
    ok("collection chip filters to diamond (3)", d == 3, f"{d} of {total}")
    pg.click("button[aria-pressed]:has-text('Earrings')"); pg.wait_for_timeout(500)
    e = pg.locator("section[aria-label='All jewellery'] a[href^='/jewellery/']").count()
    ok("type chip filters diamond earrings (2)", e == 2, str(e))
    pg.wait_for_timeout(500)
    ok("filters mirrored to URL", "c=diamond" in pg.url and "type=Earrings" in pg.url, pg.url)
    pg.click("text=Clear filters"); pg.wait_for_timeout(400)
    pg.fill("input[type=search]", "pendant"); pg.wait_for_timeout(500)
    s = pg.locator("section[aria-label='All jewellery'] a[href^='/jewellery/']").count()
    ok("search-by-name 'pendant'", s >= 5, str(s))
    pg.select_option("select", "price-desc"); pg.wait_for_timeout(400)
    prices = pg.locator("section[aria-label='All jewellery'] a[href^='/jewellery/'] p span:first-child").all_inner_texts()
    nums = [int(re.sub(r"\D", "", x)) for x in prices]
    ok("sort price high→low", nums == sorted(nums, reverse=True) and len(nums) > 1, str(nums[:4]))

    # Category page deep link with query
    pg.goto(BASE + "/collections/gold/?type=Pendants", wait_until="networkidle"); pg.wait_for_timeout(600)
    g = pg.locator("section[aria-label='Gold Jewellery pieces'] a[href^='/jewellery/']").count()
    ok("gold ?type=Pendants deep link", g == 2, str(g))

    # Product page: lightbox + zoom + enquiry links
    pg.goto(BASE + "/jewellery/necklace-33/", wait_until="networkidle"); pg.wait_for_timeout(800)
    wa = pg.locator("a:has-text('Enquire about this jewellery')").get_attribute("href")
    ok("WhatsApp enquiry link prefilled", wa.startswith("https://wa.me/94728363392?text=") and "2539" in wa, wa[:90])
    ok("call link", pg.locator("a[href='tel:+94112363392']").count() >= 1)
    ok("email link", pg.locator("a[href^='mailto:inquiry@nithyakalyani.com']").count() >= 1)
    pg.click("button[aria-label='View full screen']"); pg.wait_for_timeout(500)
    ok("lightbox opens", pg.locator("[role=dialog][aria-label$='full screen photo'][aria-hidden=false]").count() == 1)
    pg.click("button[aria-label='Zoom in']"); pg.wait_for_timeout(350)
    z = pg.locator("[role=dialog][aria-label$='full screen photo'] span[aria-live]").inner_text()
    ok("zoom in to 150%", z.strip() == "150%", z)
    tr = pg.locator("[role=dialog][aria-label$='full screen photo'] img").evaluate("e => e.style.transform")
    ok("image transformed", "scale(1.5)" in tr, tr)
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    ok("Esc closes lightbox", pg.locator("[role=dialog][aria-label$='full screen photo'][aria-hidden=true]").count() == 1)
    # hover magnifier
    box = pg.locator("button[aria-label^='Open'][aria-label$='full screen']").bounding_box()
    pg.mouse.move(box["x"] + box["width"] * 0.3, box["y"] + box["height"] * 0.4)
    ok("hover magnifier shows", until(pg, "() => getComputedStyle(document.querySelector(\"button[aria-label^='Open'] div[aria-hidden]\")).opacity > 0.9"))

    # Enquiry form validation then compose
    pg.click("form button[type=submit]"); pg.wait_for_timeout(200)
    ok("form asks for name", pg.locator("form [role=alert]").count() == 1)

    # Regressions: leaving the pinned home page, search precision, filters following the URL
    console.clear()
    pg.goto(BASE + "/", wait_until="networkidle"); pg.wait_for_timeout(1500)
    pg.click("nav[aria-label=Main] >> text=About"); pg.wait_for_url(re.compile("/about/")); pg.wait_for_timeout(800)
    ok("leaving home does not crash", "Galle Road" in pg.locator("h1").inner_text() and not any("pageerror" in c for c in console), "; ".join(console[:2]))
    pg.goto(BASE + "/collections/?c=bogus", wait_until="networkidle"); pg.wait_for_timeout(500)
    cards = pg.locator("section[aria-label='All jewellery'] a[href^='/jewellery/']")
    ok("unknown filter in URL is ignored", cards.count() == total_all, str(cards.count()))
    pg.keyboard.press("/"); pg.fill("input[aria-label='Search by jewellery name']", "ring"); pg.wait_for_timeout(200)
    hits = pg.locator("#search-results a").evaluate_all("a => a.map(e => e.getAttribute('href'))")
    ok("'ring' does not match earrings", bool(hits) and all("/ring" in h for h in hits), str(hits))
    pg.fill("input[aria-label='Search by jewellery name']", "zzz"); pg.keyboard.press("Enter"); pg.wait_for_timeout(1000)
    ok("filters follow a URL change on the same page", cards.count() == 0, pg.url)

    # All internal links resolve (crawl)
    seen, todo, bad = set(), ["/"], []
    while todo:
        u = todo.pop()
        if u in seen: continue
        seen.add(u)
        r = pg.request.get(BASE + u)
        if r.status != 200: bad.append((u, r.status)); continue
        for h in re.findall(r'href="(/[^"#?]*)', r.text()):
            if h.startswith("/_next") or h.startswith("/images"): continue
            if h not in seen: todo.append(h)
    ok("all internal links return 200", not bad, f"{len(seen)} pages crawled; bad={bad[:5]}")
    ctx.close()

    # Mobile menu
    m = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    mp = m.new_page()
    mp.goto(BASE + "/", wait_until="networkidle"); mp.wait_for_timeout(1500)
    mp.click("button[aria-label='Open menu']"); mp.wait_for_timeout(500)
    ok("mobile menu opens", mp.locator("#mobile-menu[aria-hidden=false]").count() == 1)
    mp.click("#mobile-menu >> text=Bridal"); mp.wait_for_url(re.compile("/collections/bridal/"), timeout=8000)
    ok("mobile menu navigates", "/collections/bridal/" in mp.url, mp.url)
    m.close()

    # Reduced motion: content visible without animation, no 3D
    r = b.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    rp = r.new_page()
    rp.goto(BASE + "/", wait_until="networkidle"); rp.wait_for_timeout(1500)
    ok("reduced motion: no motion-ok class", "motion-ok" not in (rp.evaluate("document.documentElement.className") or ""))
    ok("reduced motion: no WebGL canvas", rp.locator("canvas").count() == 0)
    r.close()
    b.close()

for s, n, e in results:
    print(f"{s}  {n}  {e}")
print("console:", console[:6])
