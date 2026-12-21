"""Visit every route at desktop and mobile sizes, collect console errors, failed
requests and broken links/images, and save screenshots for review."""
import json, os, sys, re
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000"
OUT = Path("shots"); OUT.mkdir(exist_ok=True)
ROUTES = ["/", "/about/", "/collections/", "/collections/gold/", "/collections/gemstone/",
          "/collections/diamond/", "/collections/bridal/", "/collections/baby-kids/",
          "/customize/", "/contact/", "/jewellery/pathakkam-36/", "/jewellery/ring-01/"]
FULL = "--full" in sys.argv

report = {}
with sync_playwright() as p:
    b = p.chromium.launch(**({"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}),
                          args=["--enable-gpu", "--ignore-gpu-blocklist"] + (["--use-angle=d3d11"] if sys.platform == "win32" else []))
    for label, vp, mobile in [("desk", {"width": 1440, "height": 900}, False), ("mob", {"width": 390, "height": 844}, True)]:
        ctx = b.new_context(viewport=vp, is_mobile=mobile, has_touch=mobile, device_scale_factor=1)
        # skip intro curtain on subsequent pages, like a real session
        ctx.add_init_script("Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8})")
        page = ctx.new_page()
        errs, fails = [], []
        page.on("console", lambda m: errs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
        page.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
        page.on("requestfailed", lambda r: fails.append(f"{r.url} {r.failure}"))
        page.on("response", lambda r: fails.append(f"{r.status} {r.url}") if r.status >= 400 else None)
        for route in ROUTES:
            errs.clear(); fails.clear()
            page.goto(BASE + route, wait_until="networkidle")
            page.wait_for_timeout(1800)
            # scroll through to trigger reveals / lazy images
            h = page.evaluate("document.body.scrollHeight")
            y = 0
            while y < h:
                y += 700
                page.evaluate("window.scrollBy(0, 700)")
                page.wait_for_timeout(120)
                h = page.evaluate("document.body.scrollHeight")
            page.wait_for_timeout(600)
            broken = page.evaluate("""() => [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.currentSrc).map(i => i.currentSrc)""")
            hidden = page.evaluate("""() => [...document.querySelectorAll('[data-mask],[data-wipe]')].filter(e => !e.classList.contains('is-in')).length""")
            overflow = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
            page.evaluate("window.scrollTo(0,0)"); page.wait_for_timeout(500)
            name = route.strip("/").replace("/", "_") or "home"
            page.screenshot(path=str(OUT / f"{label}-{name}.jpg"), type="jpeg", quality=70, full_page=FULL)
            report[f"{label} {route}"] = {"errors": list(errs), "failed": list(fails), "broken_imgs": broken,
                                          "unrevealed": hidden, "h_overflow": overflow}
        ctx.close()
    b.close()

bad = {k: v for k, v in report.items() if v["errors"] or v["failed"] or v["broken_imgs"] or v["unrevealed"] or v["h_overflow"] > 0}
print(json.dumps(bad, indent=1)[:6000] if bad else "ALL CLEAN")
