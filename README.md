# Nithya Kalyani — 3D jewellery showroom

A frontend-only showcase website for **Wellawatta Nithyakalyani Jewellery** (541, Galle Road, Wellawatta, Colombo 06). Visitors browse collections, open any piece up close and enquire directly by WhatsApp, phone or email.

There is **no backend, database, login, cart, checkout, payment or order handling**. Everything is static and can be hosted anywhere that serves Next.js or plain HTML.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 3 · Three.js / React Three Fiber / drei · GSAP ScrollTrigger · Framer Motion · self-hosted fonts (Bodoni Moda, Manrope)

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start   # production server
npm run export       # fully static site in ./out (any static host)
npm run typecheck
```

Node 18.18 or newer.

## Pages

| Route | Page |
| --- | --- |
| `/` | Home, told as one scroll film: 3D necklace, statement, collections walk, featured pieces, 3D showcase, bridal, craft, custom orders, visit |
| `/about/` | About Nithya Kalyani |
| `/collections/` | All collections, with collection/type filters, name search and sort (synced to the URL) |
| `/collections/gold/` `/gemstone/` `/diamond/` `/bridal/` `/baby-kids/` | One page per collection |
| `/customize/` | Custom jewellery: how it works + enquiry form |
| `/jewellery/[slug]/` | Product detail: hover magnifier, full-screen viewer with pinch/wheel zoom, specs, listed price, enquiry |
| `/contact/` | Verified contact details, enquiry form, map on request |

Press **/** (or Ctrl/⌘ + K) anywhere to search.

## Managing content

All content lives in typed local files:

- `src/data/products.ts` — every product (name, SKU, listed price in LKR, metal, measurements, description, reference code, photos, categories).
- `src/data/categories.ts` — the five collections.
- `src/data/shop.ts` — contact details and WhatsApp/mailto helpers.

To add a product: copy an entry in `products.ts`, give it a unique `slug`, and add four files to `public/images/products/`: `<slug>-lg.webp`, `<slug>-lg.avif`, `<slug>-sm.webp`, `<slug>-sm.avif` (square; `lg` up to 900 px, `sm` 480 px). Set `w` to the large file's width. More photos per product: add more entries to `images` — the gallery shows thumbnails automatically.

## Where the content comes from

Collected from the live nithyakalyani.com in December 2026:

- **Products:** 26 real pieces (product pages and the site's public WooCommerce Store API). Names, SKUs, prices, metals, measurements, descriptions and codes are the shop's own. `title` is a short display name written from the shop's own description, because most listings are named generically ("Pendant"). The original listing name is shown on each product page.
- **Photos:** the shop's own product photographs, captured from the site, cropped (the site's zoom icon removed) and re-encoded to AVIF + WebP. Each listing on the source site has a single photo.
- **Contact:** phones +94 11 2363392 and +94 72 8363392, email inquiry@nithyakalyani.com and the address are from the site's header/footer. The WhatsApp number (94728363392) is the one the site's own chat button opens.
- **Brand:** the logo and "since 1978" come from the site's header mark.
- Not published by the shop, so **not invented here**: opening hours, social accounts, history, awards. The source site's "Customize" category currently has no products, so the Customize page is an enquiry page rather than a product list.

## Design system

- **Colour:** two themes, `.theme-ink` and `.theme-ivory`, set CSS variables that Tailwind reads as `bg`, `raise`, `fg`, `muted` and `accent`. A component works on either by using those names. `src/app/globals.css` holds the tokens and type classes (`display`, `t-hero`, `t-1`, `t-2`, `t-3`, `lede`, `note`).
- **Scroll scenes:** `useFilm()` in `src/lib/film.ts` builds a scroll-driven GSAP timeline for a tall section whose stage is `position: sticky`. The browser does the pinning, so React's DOM is never moved. The `film:` Tailwind variant applies only when motion is allowed; without it, every section is a normal readable layout.
- **3D:** `src/components/three/`. All jewellery is original geometry built in code, with no model files. `kit.tsx` holds the metals, stones and studio lighting; `Necklace.tsx` and `pieces.tsx` hold the models. Scroll and pointer values go through a ref, never React state. To replace a piece with a real GLB model later, swap the component inside `ShowcaseScene.tsx`.
- **One-off reveals:** `data-mask` (headings, via `<Masked>`) and `data-wipe` (photos), played by `MotionProvider`.
- **Page changes:** `PageTransitions` uses the browser's View Transitions. Mark a photo in a link with `data-vt` and its destination with `data-vt-target`.

The 3D pieces are artistic studies and are labelled as such, next to the photograph of the real piece.

`Warm.tsx` prepares each scene's shaders in the background, so the page never freezes on a first visit. Until the hero is ready, a still of its own first frame is shown (`public/images/brand/hero-wide.webp` and `hero-tall.webp`). If you change the necklace, its lighting or the opening camera position, take new stills.

## Performance & accessibility

- Photos: AVIF → WebP via `<picture>` with explicit sizes, `srcset`, lazy loading below the fold and a tiny inline blurred placeholder (no layout shift).
- 3D: loaded with `next/dynamic` (no SSR), procedural lighting (no HDR downloads), capped pixel ratio, paused when off-screen or the tab is hidden. Phones get a lighter scene without shadows. Photographs are used instead when there is no graphics card, on Save-Data, on low-core devices or with reduced motion.
- `prefers-reduced-motion`: no 3D, no scroll pinning/parallax, no reveal animations; content is visible immediately.
- Hover effects are gated to fine pointers; pressable elements give `scale(0.97)` feedback; animations use transform/opacity with custom ease-out curves.
- Google Maps loads only when the visitor asks for it.

## Verification

`scripts/check_site.py` and `scripts/interact.py` (Python Playwright + Chrome) visit every route at 1440 px and 390 px, check console errors, failed requests, broken images and horizontal overflow, and exercise search, filters, URL sync, sorting, the lightbox zoom, the hover magnifier, enquiry links, form validation, the mobile menu, an internal-link crawl and reduced-motion behaviour.

```bash
pip install playwright && playwright install chromium
npm run build && npm start &
python3 scripts/check_site.py http://localhost:3000
python3 scripts/interact.py http://localhost:3000
```
