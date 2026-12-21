/**
 * Product catalogue for the showroom.
 *
 * Source: the shop's live WooCommerce catalogue at nithyakalyani.com (product pages
 * and its public Store API), collected December 2026. Names, SKUs, prices, metals,
 * measurements, descriptions and reference codes are the shop's own. `title` is a
 * short display name written from the shop's own description, because most of the
 * shop's product names are generic ("Pendant", "Necklace").
 *
 * Photos are the shop's own product photographs, cropped and re-encoded to
 * WebP/AVIF in /public/images/products. Each product currently has one photo on
 * the source site; `images` is an array so more angles can be added later.
 *
 * To add a product: copy an entry, set a unique `slug`, drop `<slug>-lg.webp`,
 * `<slug>-lg.avif`, `<slug>-sm.webp` and `<slug>-sm.avif` into
 * /public/images/products, and set `w` to the large image's pixel width.
 */

export type CategoryId = "gold" | "gemstone" | "diamond" | "bridal" | "baby-kids";

export type JewelleryType =
  | "Necklaces"
  | "Pendants"
  | "Earrings"
  | "Bangles & Bracelets"
  | "Rings"
  | "Chains";

export interface ProductImage {
  /** file stem inside /images/products, e.g. "pendant-177" */
  src: string;
  /** pixel width of the large rendition (square) */
  w: number;
  alt: string;
}

export interface Product {
  slug: string;
  sku: string;
  /** Name exactly as listed by the shop */
  name: string;
  /** Display title written from the shop's own description */
  title: string;
  categories: CategoryId[];
  type: JewelleryType;
  /** Listed price in LKR, shown for information only */
  price: number;
  metal: string;
  description: string;
  specs: { label: string; value: string }[];
  code?: string;
  dispatch: string;
  featured?: boolean;
  images: ProductImage[];
  sourceUrl: string;
}

const DISPATCH = "14 working days";
const SRC = "https://nithyakalyani.com/product/";
const img = (src: string, alt: string, w = 900): ProductImage[] => [{ src, alt, w }];

export const products: Product[] = [
  // ───────────────────────────── Gold
  {
    slug: "pendant-177",
    sku: "3208",
    name: "Pendant",
    title: "Vel & Peacock Pendant",
    categories: ["gold"],
    type: "Pendants",
    price: 268700,
    metal: "22kt (916) yellow gold",
    description:
      "Hindu Vel pendant design paired with a graceful peacock motif — a blend of tradition and modern style that adds a divine touch to any outfit.",
    specs: [
      { label: "Length", value: "30 mm" },
      { label: "Width", value: "21 mm" },
    ],
    code: "C.EE",
    dispatch: DISPATCH,
    featured: true,
    images: img("pendant-177", "Gold Vel pendant with a peacock wrapped around the spear, on maroon velvet"),
    sourceUrl: SRC + "pendant-177/",
  },
  {
    slug: "pendant-147",
    sku: "2445",
    name: "Pendant",
    title: "Lakshmi Pendant",
    categories: ["gold"],
    type: "Pendants",
    price: 541800,
    metal: "22kt yellow gold",
    description: "Find that divine connection with this beautiful Lakshmi pendant.",
    specs: [
      { label: "Length", value: "34 mm" },
      { label: "Width", value: "22 mm" },
    ],
    code: "TE",
    dispatch: DISPATCH,
    featured: true,
    images: img("pendant-147", "Gold pendant of Goddess Lakshmi seated on a lotus"),
    sourceUrl: SRC + "pendant-147/",
  },
  {
    slug: "necklace-28",
    sku: "2451",
    name: "Necklace",
    title: "Traditional Antique Necklace",
    categories: ["gold"],
    type: "Necklaces",
    price: 1973800,
    metal: "22kt yellow gold",
    description: "A must-have traditional gold necklace with a mesmerising antique-finish look.",
    specs: [{ label: "Length", value: '15" + 1"' }],
    code: "IA",
    dispatch: DISPATCH,
    featured: true,
    images: img("necklace-28", "Antique-finish gold necklace with paisley links and a central deity medallion"),
    sourceUrl: SRC + "necklace-28/",
  },
  {
    slug: "bangle-40",
    sku: "2454",
    name: "Bangle",
    title: "Antique Finish Bangle",
    categories: ["gold"],
    type: "Bangles & Bracelets",
    price: 1402400,
    metal: "22kt yellow gold",
    description: "An antique-finish bangle made for special occasions.",
    specs: [
      { label: "Diameter", value: "57 mm" },
      { label: "Width", value: "16 mm" },
    ],
    dispatch: DISPATCH,
    images: img("bangle-40", "Wide antique-finish gold bangle with paisley and flower openwork"),
    sourceUrl: SRC + "bangle-40/",
  },
  {
    slug: "bangle-39",
    sku: "2453",
    name: "Bangle",
    title: "Antique Finish Bangle — Swirl",
    categories: ["gold"],
    type: "Bangles & Bracelets",
    price: 1402400,
    metal: "22kt yellow gold",
    description: "An antique-finish bangle made for special occasions.",
    specs: [
      { label: "Diameter", value: "57 mm" },
      { label: "Width", value: "16 mm" },
    ],
    dispatch: DISPATCH,
    images: img("bangle-39", "Wide antique-finish gold bangle with swirl motifs"),
    sourceUrl: SRC + "bangle-39/",
  },
  {
    slug: "chain-25",
    sku: "2091",
    name: "Chain",
    title: "Designer Gold Ball Chain",
    categories: ["gold"],
    type: "Chains",
    price: 1029900,
    metal: "22kt yellow gold",
    description: "A designer chain with gold balls.",
    specs: [{ label: "Length", value: '25"' }],
    code: "RA",
    dispatch: DISPATCH,
    images: img("chain-25", "Long gold chain with fluted gold beads"),
    sourceUrl: SRC + "chain-25/",
  },
  {
    slug: "ring-31",
    sku: "2272",
    name: "Ring",
    title: "Men's Signet Ring",
    categories: ["gold"],
    type: "Rings",
    price: 211300,
    metal: "22kt yellow gold",
    description: "A stylish new-design men's signet ring that is ideal for everyday wear.",
    specs: [{ label: "Size", value: "11" }],
    code: "N",
    dispatch: DISPATCH,
    images: img("ring-31", "Gold men's signet ring with a hexagonal face"),
    sourceUrl: SRC + "ring-31/",
  },

  // ───────────────────────────── Gemstone
  {
    slug: "pathakkam-36",
    sku: "2843",
    name: "Pathakkam",
    title: "Peacock Pathakkam",
    categories: ["gemstone"],
    type: "Pendants",
    price: 1847100,
    metal: "22kt (916) yellow gold",
    description:
      "Elegant peacock-shaped pendant in gold, embellished with red onyx, green onyx and cubic zirconia stones. The intricate feather design and hanging floral motifs give it a rich, traditional appearance — perfect for festive or bridal wear.",
    specs: [
      { label: "Length", value: "60 mm" },
      { label: "Width", value: "62 mm" },
      { label: "Stones", value: "Red onyx, green onyx, cubic zirconia" },
    ],
    code: "II.EEE",
    dispatch: DISPATCH,
    featured: true,
    images: img("pathakkam-36", "Gold peacock pathakkam set with red and green onyx and white stones", 468),
    sourceUrl: SRC + "pathakkam-36/",
  },
  {
    slug: "pendant-175",
    sku: "3204",
    name: "Pendant",
    title: "Blue Pear Cluster Pendant",
    categories: ["gemstone"],
    type: "Pendants",
    price: 118300,
    metal: "22kt yellow gold",
    description: "A pear-shaped blue stone framed by a cluster of cubic zirconia.",
    specs: [
      { label: "Length", value: "12 mm" },
      { label: "Width", value: "9 mm" },
      { label: "Stones", value: "Blue stone, cubic zirconia" },
    ],
    dispatch: DISPATCH,
    featured: true,
    images: img("pendant-175", "Gold pendant with a blue pear-cut stone in a halo of white stones"),
    sourceUrl: SRC + "pendant-175/",
  },
  {
    slug: "pendant-176",
    sku: "3203",
    name: "Pendant",
    title: "Butterfly Pendant",
    categories: ["gemstone"],
    type: "Pendants",
    price: 84000,
    metal: "22kt (916) yellow gold",
    description:
      "Butterfly-shaped pendant with a unique design and decorative stonework on the wings, ideal for everyday wear.",
    specs: [
      { label: "Length", value: "20 mm" },
      { label: "Width", value: "12 mm" },
    ],
    code: "T.CE",
    dispatch: DISPATCH,
    images: img("pendant-176", "Gold butterfly pendant with lattice wings and white stones"),
    sourceUrl: SRC + "pendant-176/",
  },
  {
    slug: "pendant-3",
    sku: "1854",
    name: "Pendant",
    title: "Pear Shaped Pendant",
    categories: ["gemstone"],
    type: "Pendants",
    price: 368100,
    metal: "22kt (916) yellow gold",
    description: "A simple and attractive pear-shaped pendant that can be worn for any occasion.",
    specs: [
      { label: "Length", value: "37 mm" },
      { label: "Width", value: "26 mm" },
    ],
    code: "O.C",
    dispatch: DISPATCH,
    images: img("pendant-3", "Pear-shaped gold pendant set with blue and white stones", 468),
    sourceUrl: SRC + "pendant-3/",
  },
  {
    slug: "earstud-123",
    sku: "2741",
    name: "Earstud",
    title: "Butterfly Hanging Earstuds",
    categories: ["gemstone"],
    type: "Earrings",
    price: 225700,
    metal: "22kt yellow gold",
    description:
      "Delicate butterfly hanging earstuds — a graceful butterfly charm suspended from a sleek stud, adding a touch of elegance and charm to any outfit.",
    specs: [
      { label: "Length", value: "23 mm" },
      { label: "Width", value: "12 mm" },
    ],
    code: "N.REE",
    dispatch: DISPATCH,
    images: img("earstud-123", "Gold hoop earstuds with stone-set butterfly charms", 468),
    sourceUrl: SRC + "earstud-123/",
  },
  {
    slug: "gipsy-4",
    sku: "2744",
    name: "Gipsy",
    title: "Gipsy Basket-Set Earstuds",
    categories: ["gemstone"],
    type: "Earrings",
    price: 338700,
    metal: "22kt yellow gold",
    description:
      "A charming pair of earstuds in a classic basket setting; the stones sit securely within a fine metal frame.",
    specs: [
      { label: "Diameter", value: "12 mm" },
      { label: "Width", value: "9 mm" },
    ],
    code: "O.REE",
    dispatch: DISPATCH,
    images: img("gipsy-4", "Gold huggie earrings with three rows of white stones"),
    sourceUrl: SRC + "gipsy-4/",
  },
  {
    slug: "bracelet-27",
    sku: "2865",
    name: "Bracelet",
    title: "Cubic Zirconia Link Bracelet",
    categories: ["gemstone"],
    type: "Bangles & Bracelets",
    price: 311700,
    metal: "22kt yellow gold",
    description: "A stylish and stunning gold bracelet crafted exquisitely with cubic zirconia.",
    specs: [
      { label: "Length", value: '7"' },
      { label: "Width", value: "5 mm" },
    ],
    code: "O.EE",
    dispatch: DISPATCH,
    images: img("bracelet-27", "Gold bracelet of diamond-shaped links set with white stones"),
    sourceUrl: SRC + "bracelet-27/",
  },

  // ───────────────────────────── Diamond
  {
    slug: "ring-01",
    sku: "2857",
    name: "Rings",
    title: "Lab-Grown Diamond Solitaire Ring",
    categories: ["diamond"],
    type: "Rings",
    price: 138000,
    metal: "18kt white gold",
    description: "Chic solitaire ring featuring a lab-grown diamond, ideal for sophisticated soirées.",
    specs: [
      { label: "Diamond", value: "Lab-grown" },
      { label: "Shape", value: "Round brilliant" },
      { label: "Diameter", value: "6.5 mm" },
      { label: "Carat weight", value: "1.00 ct" },
      { label: "Colour grade", value: "E" },
      { label: "Clarity grade", value: "VVS1" },
      { label: "Certification", value: "IGI certification available" },
    ],
    code: "I.EE",
    dispatch: DISPATCH,
    featured: true,
    images: img("ring-01", "White gold solitaire ring with a crossover band, on black velvet", 409),
    sourceUrl: SRC + "ring-01/",
  },
  {
    slug: "earstud-121",
    sku: "2860",
    name: "Earring",
    title: "Lab-Grown Diamond Solitaire Studs · 0.70 ct",
    categories: ["diamond"],
    type: "Earrings",
    price: 114600,
    metal: "18kt white gold",
    description: "Sophisticated lab-grown diamond solitaire studs, perfect for classy events.",
    specs: [
      { label: "Diamond", value: "Lab-grown" },
      { label: "Shape", value: "Round brilliant" },
      { label: "Diameter", value: "5.7 mm" },
      { label: "Carat weight", value: "0.70 ct" },
      { label: "Colour grade", value: "D" },
      { label: "Clarity grade", value: "VVS1" },
      { label: "Certification", value: "IGI certification available" },
    ],
    code: "R.EEE",
    dispatch: DISPATCH,
    images: img("earstud-121", "Pair of white gold four-prong diamond stud earrings, on black velvet"),
    sourceUrl: SRC + "earstud-121/",
  },
  {
    slug: "earstud-122",
    sku: "2862",
    name: "Earring",
    title: "Lab-Grown Diamond Studs · 0.51 ct",
    categories: ["diamond"],
    type: "Earrings",
    price: 85900,
    metal: "18kt white gold",
    description: "Elegant lab-grown diamond studs — single-stone sophistication for every upscale outing.",
    specs: [
      { label: "Diamond", value: "Lab-grown" },
      { label: "Shape", value: "Round brilliant" },
      { label: "Diameter", value: "5.10 mm" },
      { label: "Carat weight", value: "0.51 ct" },
      { label: "Colour grade", value: "E" },
      { label: "Clarity grade", value: "VVS1" },
      { label: "Certification", value: "IGI certification available" },
    ],
    code: "T.LE",
    dispatch: DISPATCH,
    images: img("earstud-122", "White gold diamond stud earrings shown front and side, on black velvet"),
    sourceUrl: SRC + "earstud-122/",
  },

  // ───────────────────────────── Bridal
  {
    slug: "necklace-34",
    sku: "2540",
    name: "Necklace",
    title: "Medallion Bridal Necklace",
    categories: ["bridal", "gemstone"],
    type: "Necklaces",
    price: 1567800,
    metal: "22kt (916) yellow gold",
    description:
      "Exquisite bridal necklace embedded with cubic zirconia that will add timeless elegance to your special day.",
    specs: [
      { label: "Length", value: '14" + 1"' },
      { label: "Stones", value: "Cubic zirconia" },
    ],
    code: "IE/RA",
    dispatch: DISPATCH,
    featured: true,
    images: img("necklace-34", "Gold mesh necklace with a round stone-set medallion and pearl centre"),
    sourceUrl: SRC + "necklace-34/",
  },
  {
    slug: "necklace-33",
    sku: "2539",
    name: "Necklace",
    title: "Leaf Vine Bridal Necklace",
    categories: ["bridal", "gemstone"],
    type: "Necklaces",
    price: 1110500,
    metal: "22kt (916) yellow gold",
    description:
      "Exquisite bridal necklace embedded with cubic zirconia that will add timeless elegance to your special day.",
    specs: [
      { label: "Length", value: '14" + 1"' },
      { label: "Stones", value: "Cubic zirconia" },
    ],
    code: "TR.C/TE",
    dispatch: DISPATCH,
    featured: true,
    images: img("necklace-33", "Gold necklace of stone-set leaf and marquise links with a fan pendant"),
    sourceUrl: SRC + "necklace-33/",
  },
  {
    slug: "bridal-necklace-21",
    sku: "2442",
    name: "Bridal Necklace",
    title: "Filigree Disc Bridal Necklace",
    categories: ["bridal", "gemstone"],
    type: "Necklaces",
    price: 999400,
    metal: "22kt (916) yellow gold",
    description:
      "Exquisite bridal necklace embedded with cubic zirconia that will add timeless elegance to your special day.",
    specs: [
      { label: "Length", value: '15" + 1"' },
      { label: "Stones", value: "Cubic zirconia" },
    ],
    code: "TA",
    dispatch: DISPATCH,
    images: img("bridal-necklace-21", "Gold collar necklace with two filigree disc drops"),
    sourceUrl: SRC + "bridal-necklace-21/",
  },
  {
    slug: "ring-couple-bands-24",
    sku: "2535",
    name: "Wedding bands",
    title: "Wedding Bands",
    categories: ["bridal"],
    type: "Rings",
    price: 806000,
    metal: "22kt (916) yellow gold",
    description: "Radiate love and grace with these elegant wedding rings.",
    specs: [{ label: "Set", value: "Pair of bands" }],
    code: "TC",
    dispatch: DISPATCH,
    featured: true,
    images: img("ring-couple-bands-24", "Pair of polished gold wedding bands with inset stones", 468),
    sourceUrl: SRC + "ring-couple-bands-24/",
  },

  // ───────────────────────────── Baby & Kids
  {
    slug: "baby-bangle-16",
    sku: "2095",
    name: "Baby Bangle",
    title: "Navaratna Baby Bangles",
    categories: ["baby-kids"],
    type: "Bangles & Bracelets",
    price: 649600,
    metal: "22kt yellow gold",
    description: "An elegant and stylish adjustable baby bangle set with navaratna beads.",
    specs: [
      { label: "Width", value: "5.5 mm" },
      { label: "Fit", value: "Adjustable" },
    ],
    code: "TI",
    dispatch: DISPATCH,
    featured: true,
    images: img("baby-bangle-16", "Pair of adjustable gold baby bangles set with nine coloured beads"),
    sourceUrl: SRC + "baby-bangle-16/",
  },
  {
    slug: "baby-bangle-17",
    sku: "2096",
    name: "Baby Bangle",
    title: "Red & White Stone Baby Bangles",
    categories: ["baby-kids"],
    type: "Bangles & Bracelets",
    price: 635500,
    metal: "22kt yellow gold",
    description: "Adjustable baby bangle set with red and white stones.",
    specs: [
      { label: "Width", value: "14.5 mm" },
      { label: "Fit", value: "Adjustable" },
    ],
    code: "TR",
    dispatch: DISPATCH,
    images: img("baby-bangle-17", "Pair of gold baby bangles with lattice ovals and red and white stones"),
    sourceUrl: SRC + "baby-bangle-17/",
  },
  {
    slug: "mini-necklace-12",
    sku: "2268",
    name: "Mini Necklace",
    title: "Two-Tone Mini Necklace",
    categories: ["baby-kids", "gold"],
    type: "Necklaces",
    price: 471500,
    metal: "22kt (916) yellow gold",
    description:
      "A beautiful plain mini necklace featuring a two-toned pendant, suitable for adults and kids.",
    specs: [{ label: "Length", value: '15" + 1"' }],
    code: "L",
    dispatch: DISPATCH,
    images: img("mini-necklace-12", "Fine gold mini necklace with a two-tone leaf spray pendant", 468),
    sourceUrl: SRC + "mini-necklace-12/",
  },
  {
    slug: "gimikki-7",
    sku: "2419",
    name: "Gimikki",
    title: "Gimikki Drop Earrings",
    categories: ["baby-kids", "gold"],
    type: "Earrings",
    price: 197500,
    metal: "22kt yellow gold",
    description: "Let your little princess dazzle with these exquisite gimikki.",
    specs: [
      { label: "Length", value: "19 mm" },
      { label: "Width", value: "9 mm" },
    ],
    code: "I.C",
    dispatch: DISPATCH,
    images: img("gimikki-7", "Small gold jhumka earrings with flower tops and bead fringes"),
    sourceUrl: SRC + "gimikki-7/",
  },
  {
    slug: "earstud-101",
    sku: "2417",
    name: "Earstud",
    title: "Floral Kids Earstuds",
    categories: ["baby-kids"],
    type: "Earrings",
    price: 75700,
    metal: "22kt yellow gold",
    description: "A plain, dainty floral earstud that's suitable for kids.",
    specs: [{ label: "Diameter", value: "6.50 mm" }],
    code: "T.C",
    dispatch: DISPATCH,
    images: img("earstud-101", "Small gold flower stud earrings with screw backs"),
    sourceUrl: SRC + "earstud-101/",
  },
];

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);

export const productsIn = (c: CategoryId) => products.filter((p) => p.categories.includes(c));

export const types: JewelleryType[] = [
  "Necklaces",
  "Pendants",
  "Earrings",
  "Bangles & Bracelets",
  "Rings",
  "Chains",
];

export function relatedTo(p: Product, n = 4) {
  const score = (q: Product) =>
    (q.categories.some((c) => p.categories.includes(c)) ? 2 : 0) + (q.type === p.type ? 1 : 0);
  return products
    .filter((q) => q.slug !== p.slug)
    .sort((a, b) => score(b) - score(a) || a.price - b.price)
    .slice(0, n);
}

const words = (s: string) => s.toLowerCase().replace(/[’']/g, "").split(/[^a-z0-9.]+/).filter((w) => /[a-z0-9]/.test(w));

/**
 * Every term must start a word, so "ring" finds rings but not "earrings".
 * Compounds people search by their second half ("studs", "stone") are also split.
 */
export function searchProducts(q: string, list: Product[] = products) {
  const terms = words(q);
  if (!terms.length) return q.trim() ? [] : list;
  return list.filter((p) => {
    const text = [p.title, p.name, p.type, p.metal, p.description, p.sku, ...p.categories].join(" ");
    const hay = words(text + " " + text.replace(/earstud/gi, "ear stud").replace(/gemstone/gi, "gem stone"));
    return terms.every((t) => hay.some((w) => w.startsWith(t)));
  });
}

export const formatLKR = (n: number) => "LKR " + n.toLocaleString("en-LK", { maximumFractionDigits: 0 });
