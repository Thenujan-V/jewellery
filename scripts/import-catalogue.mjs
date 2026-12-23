// Import the shop's full catalogue from nithyakalyani.com (WooCommerce Store API).
//
//   node scripts/import-catalogue.mjs            parse the cached API pages, write src/data/catalogue.json
//   node scripts/import-catalogue.mjs --fetch    refresh the cached API pages first
//   node scripts/import-catalogue.mjs --images   also download photos and encode the missing renditions
//
// Products already written by hand in src/data/curated.ts are skipped: their entries win.
// Display titles come from scripts/catalogue-titles.json (slug → title); a product without
// one falls back to the shop's own name and is listed at the end of the run.
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = path.join(ROOT, ".cache", "catalogue");
const OUT_IMG = path.join(ROOT, "public", "images", "products");
const API = "https://nithyakalyani.com/wp-json/wc/store/v1/products";
const UA = { "User-Agent": "Mozilla/5.0 (catalogue import)" };
const LG = 900;
const SM = 480;

const args = new Set(process.argv.slice(2));

// ─────────────────────────────────────────────── fetch

async function fetchPages() {
  await mkdir(CACHE, { recursive: true });
  let page = 1;
  let pages = 1;
  do {
    const res = await fetch(`${API}?per_page=100&page=${page}`, { headers: UA });
    if (!res.ok) throw new Error(`Store API page ${page}: HTTP ${res.status}`);
    pages = Number(res.headers.get("x-wp-totalpages") ?? 1);
    await writeFile(path.join(CACHE, `page-${page}.json`), await res.text());
    console.log(`fetched page ${page}/${pages}`);
  } while (++page <= pages);
}

async function loadPages() {
  const all = [];
  for (let i = 1; existsSync(path.join(CACHE, `page-${i}.json`)); i++) {
    all.push(...JSON.parse(await readFile(path.join(CACHE, `page-${i}.json`), "utf8")));
  }
  if (!all.length) throw new Error("No cached pages: run with --fetch first");
  return all;
}

// ─────────────────────────────────────────────── parse

const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

// Block tags end a line; inline tags (span, strong…) sit mid-sentence and are dropped.
const lines = (html) =>
  decode(html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/?(p|div|li|ul|ol|h\d|table|tr|td)\b[^>]*>/gi, "\n").replace(/<[^>]+>/g, ""))
    .split("\n")
    .map((l) => l.replace(/[\s\u00a0]+/g, " ").trim())
    .filter(Boolean);

const TOP = ["gold", "gemstone", "diamond", "bridal", "baby-kids"];

/** The shop's product name and sub-categories decide which kind of jewellery it is. */
function jewelleryType(name, cats) {
  const n = name.toLowerCase();
  const has = (re) => cats.some((c) => re.test(c));
  if (/nose/.test(n) || has(/^nose/)) return "Nose Studs";
  if (/chain/.test(n)) return "Chains";
  if (/bangle|brac?elet|braelet/.test(n)) return "Bangles & Bracelets";
  if (/ring|band/.test(n) && !/ear/.test(n)) return "Rings";
  if (/necklace|attiyal|aaram/.test(n)) return "Necklaces";
  if (/ear|gimikki|jimikki|gipsy|hoop/.test(n)) return "Earrings";
  if (/pendant|pathakkam|panchayutha|mugappu/.test(n)) return "Pendants";
  if (has(/^pendants|^pathakam|^religious|^mugappu/)) return "Pendants";
  if (has(/^necklaces|^mini-necklace/)) return "Necklaces";
  if (has(/^earrings|^gimikki|^hoops|^mens-earrings/)) return "Earrings";
  if (has(/^bangles/)) return "Bangles & Bracelets";
  if (has(/^rings|^couple|^her$/)) return "Rings";
  if (has(/^chains/)) return "Chains";
  return null;
}

/** "13mm" → "13 mm", "15″+1″" → '15" + 1"', "15 inches + 1 inch" → '15" + 1"'. */
function tidyValue(v) {
  return v
    .replace(/[″”“]|''|inch(es)?\b/gi, '"')
    .replace(/[′’]/g, "'")
    .replace(/\s+"/g, '"')
    .replace(/\s*\+\s*/g, " + ")
    .replace(/^(\d+(?:\.\d+)?) \+ (\d+(?:\.\d+)?)"$/, '$1" + $2"') // "16+1 inches"
    .replace(/(\d)\s*mm\b/gi, "$1 mm")
    .replace(/\s*carats?\b/i, " ct")
    .replace(/[.\s]+$/, "")
    .trim();
}

const SPEC_LABELS = {
  length: "Length",
  width: "Width",
  diameter: "Diameter",
  "inner diameter": "Inner diameter",
  height: "Height",
  size: "Size",
  shape: "Shape",
  "carat weight": "Carat weight",
  "color grade": "Colour grade",
  "colour grade": "Colour grade",
  "clarity grade": "Clarity grade",
};
const LABEL_RE = /(inner diameter|carat weight|colou?r grade|clarity grade|length|width|diameter|height|size|shape)\s*[–—:-]\s*/gi;

/** Every "Label – value" pair on a line, e.g. "Length – 13mm , Width – 8.50mm". */
function specsFrom(line) {
  const hits = [...line.matchAll(LABEL_RE)];
  if (!hits.length || hits[0].index > 2) return null;
  return hits.map((m, i) => {
    const end = i + 1 < hits.length ? hits[i + 1].index : line.length;
    const raw = line.slice(m.index + m[0].length, end).replace(/[,\s–-]+$/, "");
    let value = tidyValue(raw);
    const label = SPEC_LABELS[m[1].toLowerCase()];
    if (label === "Shape") value = value.replace(/brillian(t)?$/i, "brilliant").replace(/^\w/, (c) => c.toUpperCase());
    if (label === "Clarity grade") value = value.replace(/\s+/g, "");
    return { label, value };
  });
}

function metalFrom(text) {
  const m = text.match(/(\d{2})\s*kt\s*(\(\s*916\s*\))?\s*(yellow|white|rose)\s*gold/i);
  return m ? `${m[1]}kt${m[2] ? " (916)" : ""} ${m[3].toLowerCase()} gold` : null;
}

const STONE_NAMES = {
  "cubic zirconia": "cubic zirconia",
  onex: "onyx",
  navaratnam: "navaratna stones",
  "navaratnam beads": "navaratna beads",
  ruby: "ruby",
  "blue sapphire": "blue sapphire",
  beads: "beads",
  pearl: "pearl",
  "c pearl": "pearl",
  "red synthetic": "red synthetic stone",
  emerald: "emerald",
  "synthetic stone": "synthetic stone",
  "black beads": "black beads",
  "multi colour stone": "multi-colour stones",
};

const STONES_ONLY =
  /^(?:(?:ruby|rubies|sapphire|blue sapphire|emerald|pearls?|onyx|cubic zirconia|navaratna|navaratnam)\s*(?:,|&|\band\b)?\s*)+\.?$/i;

const sentence = (s) => {
  let t = s.replace(/\s+([,.])/g, "$1").replace(/\s{2,}/g, " ").trim();
  t = (t.charAt(0).toUpperCase() + t.slice(1)).replace(/\. ([a-z])/g, (_, c) => ". " + c.toUpperCase());
  return /[.!?]$/.test(t) ? t : t + ".";
};

function parse(p) {
  const cats = p.categories.map((c) => c.slug);
  let categories = TOP.filter((c) => cats.includes(c));
  // filed under a gold sub-category only
  if (!categories.length && cats.some((c) => ["earrings", "pendants", "rings", "chains", "necklaces", "bangles-bracelets"].includes(c)))
    categories = ["gold"];
  const name = decode(p.name).trim();
  const type = jewelleryType(name, cats);

  const short = lines(p.short_description);
  const long = lines(p.description);
  const text = [];
  const specs = [];
  const issues = [];
  let metal = null;
  let dispatch = null;
  let code = null;
  let diamond = false;
  let igi = false;
  const lineStones = [];

  for (const l of [...short, ...long]) {
    if (/^made in/i.test(l) || /^\d{2}\s*kt.*gold\.?$/i.test(l)) {
      metal ??= metalFrom(l);
      continue;
    }
    const d = l.match(/days? to dispatch\s*[–—:-]?\s*(\d+\s*working\s*days?)\.?\s*(.*)$/i);
    if (d) {
      dispatch ??= d[1].replace(/\s+/g, " ").trim();
      if (d[2]) code ??= d[2].trim(); // "14 working days R.C": the code on the same line
      continue;
    }
    if (STONES_ONLY.test(l)) {
      lineStones.push(...l.replace(/\.$/, "").split(/\s*(?:,|&|\band\b)\s*/i).filter(Boolean).map((s) => s.toLowerCase()));
      continue;
    }
    const c = l.match(/^code\s*[–—:-]\s*(.+)$/i);
    if (c) {
      code ??= c[1].trim();
      continue;
    }
    if (/^diamond\s*\(lab grown\)/i.test(l)) {
      diamond = true;
      continue;
    }
    if (/^igi certification/i.test(l)) {
      igi = true;
      continue;
    }
    if (/^cubic zirconia\.?$/i.test(l)) continue; // listed again under Stones
    const s = specsFrom(l);
    if (s) {
      specs.push(...s);
      continue;
    }
    if (/^[\d.\s]+$/.test(l)) continue; // stray numbers
    if (/^[–—-]+$/.test(l)) continue;
    text.push(l);
  }

  // Duplicate labels (a few listings repeat "Width"): keep the first.
  const seen = new Set();
  const uniqueSpecs = specs.filter((s) => (seen.has(s.label) ? false : (seen.add(s.label), true)));

  const attr = (n) => p.attributes.find((a) => a.name === n)?.terms.map((t) => t.name) ?? [];
  metal ??= attr("Metal Type")[0]?.toLowerCase() ?? null;
  if (!metal) issues.push("no metal");
  if (!type) issues.push("no type");
  if (!categories.length) issues.push("no category");
  if (!text.length) issues.push("no description");

  const stones = [
    ...new Set([...attr("Gem Type"), ...lineStones].map((g) => STONE_NAMES[g.toLowerCase()] ?? g.toLowerCase())),
  ];
  if (diamond) uniqueSpecs.unshift({ label: "Diamond", value: "Lab-grown" });
  if (igi) uniqueSpecs.push({ label: "Certification", value: "IGI certification available" });
  if (stones.length && !diamond) {
    const list = stones.join(", ");
    uniqueSpecs.push({ label: "Stones", value: list.charAt(0).toUpperCase() + list.slice(1) });
  }

  return {
    product: {
      slug: p.slug,
      sku: p.sku,
      name,
      title: name,
      categories,
      type,
      price: Math.round(Number(p.prices.price) / 10 ** p.prices.currency_minor_unit),
      metal,
      description: text.map(sentence).join(" "),
      specs: uniqueSpecs,
      ...(code ? { code } : {}),
      dispatch: dispatch ?? "14 working days",
      images: p.images.filter((im, i, a) => a.findIndex((x) => x.src === im.src) === i).map((im) => ({ src: im.src })),
      sourceUrl: p.permalink,
    },
    issues,
  };
}

// ─────────────────────────────────────────────── images

/** The 1024px rendition WordPress already made, or the original when there is none. */
function sourceUrl(src, srcset = "") {
  const m = srcset.match(/(\S+-1024x1024\.\w+) 1024w/);
  return m ? m[1] : src;
}

const toHex = (n) => Math.round(n).toString(16).padStart(2, "0");

async function encode(stem, url, referer) {
  const files = ["lg.webp", "lg.avif", "sm.webp", "sm.avif"].map((s) => path.join(OUT_IMG, `${stem}-${s}`));
  const tonePath = path.join(CACHE, "tones", `${stem}.txt`);
  if (files.every(existsSync) && existsSync(tonePath)) return { w: LG, tone: (await readFile(tonePath, "utf8")).trim() };

  const rawPath = path.join(CACHE, "photos", `${stem}${path.extname(new URL(url).pathname) || ".jpg"}`);
  if (!existsSync(rawPath)) {
    // the shop blocks image requests that do not come from its own pages
    const res = await fetch(url, { headers: { ...UA, Referer: referer } });
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    await writeFile(rawPath, Buffer.from(await res.arrayBuffer()));
  }
  const input = sharp(rawPath).rotate();
  const { width = LG } = await input.metadata();
  const w = Math.min(LG, width);
  const lg = input.clone().resize(w, w, { fit: "cover" });
  const sm = input.clone().resize(SM, SM, { fit: "cover" });
  await Promise.all([
    lg.clone().webp({ quality: 74, effort: 5 }).toFile(files[0]),
    lg.clone().avif({ quality: 50, effort: 4 }).toFile(files[1]),
    sm.clone().webp({ quality: 74, effort: 5 }).toFile(files[2]),
    sm.clone().avif({ quality: 50, effort: 4 }).toFile(files[3]),
  ]);
  // average colour of the backdrop, painted behind the photo while it loads
  const { dominant } = await sharp(rawPath).resize(32, 32).stats();
  const tone = `#${toHex(dominant.r)}${toHex(dominant.g)}${toHex(dominant.b)}`;
  await writeFile(tonePath, tone);
  return { w, tone };
}

async function pool(items, n, fn) {
  let i = 0;
  const run = async () => {
    while (i < items.length) {
      const k = i++;
      await fn(items[k], k);
    }
  };
  await Promise.all(Array.from({ length: n }, run));
}

// ─────────────────────────────────────────────── alt text

const STONE_ALT = (specs) => specs.find((s) => s.label === "Stones")?.value.toLowerCase();
function altFor(p) {
  const metal = p.metal.replace(/^(\d+kt)( \(916\))? /, "$1 ");
  const stones = STONE_ALT(p.specs);
  return `${p.title} in ${metal}${stones ? `, set with ${stones.replace(/, ([^,]+)$/, " and $1")}` : ""}`;
}

// ─────────────────────────────────────────────── main

if (args.has("--fetch")) await fetchPages();
const raw = await loadPages();

const { curated } = await import(new URL("../src/data/curated.ts", import.meta.url).href);
const curatedSlugs = new Set(curated.map((p) => p.slug));
const titles = JSON.parse(await readFile(path.join(ROOT, "scripts", "catalogue-titles.json"), "utf8").catch(() => "{}"));

const skipped = [];
const problems = [];
const untitled = [];
const imported = [];
const rawBySlug = new Map(raw.map((p) => [p.slug, p]));

for (const p of raw) {
  if (curatedSlugs.has(p.slug)) continue;
  if (/^test\b/i.test(decode(p.name)) || p.categories.every((c) => c.slug === "custom-order")) {
    skipped.push(`${p.slug} (${decode(p.name)})`);
    continue;
  }
  const { product, issues } = parse(p);
  if (issues.length) problems.push(`${p.slug}: ${issues.join(", ")}`);
  if (titles[p.slug]) product.title = titles[p.slug];
  else untitled.push(p.slug);
  imported.push(product);
}

const missingCurated = [...curatedSlugs].filter((s) => !rawBySlug.has(s));

// --dump <file>: write the parsed listings for review and stop
const dumpAt = process.argv.indexOf("--dump");
if (dumpAt > 0) {
  await writeFile(process.argv[dumpAt + 1], JSON.stringify({ imported, problems, skipped }, null, 1));
  console.log(`dumped ${imported.length} listings, ${problems.length} with problems`);
  process.exit(0);
}

if (args.has("--images")) {
  await mkdir(path.join(CACHE, "photos"), { recursive: true });
  await mkdir(path.join(CACHE, "tones"), { recursive: true });
  await mkdir(OUT_IMG, { recursive: true });
  let done = 0;
  const failures = [];
  await pool(imported, 3, async (p) => {
    const rawImages = rawBySlug.get(p.slug).images;
    const out = [];
    for (let i = 0; i < p.images.length; i++) {
      const stem = i === 0 ? p.slug : `${p.slug}-${i + 1}`;
      const r = rawImages.find((x) => x.src === p.images[i].src);
      try {
        const { w, tone } = await encode(stem, sourceUrl(r.src, r.srcset), p.sourceUrl);
        out.push({ src: stem, w, alt: altFor(p) + (i ? ` (view ${i + 1})` : ""), tone });
      } catch (e) {
        failures.push(`${p.slug}: ${e.message}`);
      }
    }
    p.images = out;
    if (++done % 50 === 0) console.log(`images ${done}/${imported.length}`);
  });
  if (failures.length) console.log("image failures:\n  " + failures.join("\n  "));
} else {
  // keep what a previous --images run produced
  for (const p of imported) {
    p.images = p.images.map((_, i) => {
      const stem = i === 0 ? p.slug : `${p.slug}-${i + 1}`;
      const tonePath = path.join(CACHE, "tones", `${stem}.txt`);
      const ok = existsSync(path.join(OUT_IMG, `${stem}-lg.webp`)) && existsSync(tonePath);
      return ok ? { src: stem, w: LG, alt: altFor(p), tone: "" } : null;
    });
    for (const im of p.images) if (im) im.tone = (await readFile(path.join(CACHE, "tones", `${im.src}.txt`), "utf8")).trim();
    p.images = p.images.filter(Boolean);
  }
}

const withImages = imported.filter((p) => p.images.length);
const noImages = imported.filter((p) => !p.images.length).map((p) => p.slug);

await writeFile(path.join(ROOT, "src", "data", "catalogue.json"), JSON.stringify(withImages, null, 1) + "\n");

console.log(`\n${raw.length} listings: ${curated.length} hand-written, ${withImages.length} imported, ${skipped.length} skipped`);
if (skipped.length) console.log("skipped:", skipped.join(", "));
if (missingCurated.length) console.log("hand-written products no longer listed by the shop:", missingCurated.join(", "));
if (noImages.length) console.log(`${noImages.length} left out for want of photos (run with --images)`);
if (problems.length) console.log(`problems (${problems.length}):\n  ` + problems.join("\n  "));
if (untitled.length) console.log(`${untitled.length} without a display title in scripts/catalogue-titles.json`);
