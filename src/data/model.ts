/**
 * Product types and the helpers that need no catalogue data, so client components
 * can import them without pulling in the catalogue.
 */

export type CategoryId = "gold" | "gemstone" | "diamond" | "bridal" | "baby-kids";

export type JewelleryType =
  | "Necklaces"
  | "Pendants"
  | "Earrings"
  | "Bangles & Bracelets"
  | "Rings"
  | "Chains"
  | "Nose Studs";

export interface ProductImage {
  /** file stem inside /images/products, e.g. "pendant-177" */
  src: string;
  /** pixel width of the large rendition (square) */
  w: number;
  alt: string;
  /** backdrop colour painted while the photo loads, for photos without a blur in blur.json */
  tone?: string;
  /** where the jewellery sits, as fractions of width and height: the piece page's "up close" views centre on it */
  focus?: { x: number; y: number };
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
  /**
   * Real 360° photographs of the piece, when the showroom has shot them: `frames` square WebP files
   * at /images/products/<src>/01.webp, 02.webp … , each `w` pixels wide. Never generated or faked.
   * No piece has them yet; the piece page offers a "360°" view only when this is set.
   */
  turntable?: Turntable;
  sourceUrl: string;
}

export interface Turntable {
  /** folder inside /images/products, e.g. "ring-01-spin" */
  src: string;
  frames: number;
  w: number;
}

/** What a catalogue grid or search result needs: a product without its specs and long text. */
export interface CardProduct {
  slug: string;
  title: string;
  type: JewelleryType;
  price: number;
  categories: CategoryId[];
  featured?: boolean;
  image: ProductImage;
  /** lower-case words to search, see searchText() */
  text: string;
}

export const types: JewelleryType[] = [
  "Necklaces",
  "Pendants",
  "Earrings",
  "Bangles & Bracelets",
  "Rings",
  "Chains",
  "Nose Studs",
];

const words = (s: string) => s.toLowerCase().replace(/[’']/g, "").split(/[^a-z0-9.]+/).filter((w) => /[a-z0-9]/.test(w));

/**
 * The distinct words a product can be found by. Compounds people search by their
 * second half ("studs", "stone") are also split.
 */
export function searchText(p: Product) {
  const text = [p.title, p.name, p.type, p.metal, p.description, p.sku, ...p.categories].join(" ");
  return [...new Set(words(text + " " + text.replace(/earstud/gi, "ear stud").replace(/nosestud/gi, "nose stud").replace(/gemstone/gi, "gem stone")))].join(" ");
}

export function toCard(p: Product): CardProduct {
  return {
    slug: p.slug,
    title: p.title,
    type: p.type,
    price: p.price,
    categories: p.categories,
    ...(p.featured ? { featured: true } : {}),
    image: p.images[0],
    text: searchText(p),
  };
}

/** Every term must start a word, so "ring" finds rings but not "earrings". */
export function searchCards<T extends { text: string }>(q: string, list: T[]) {
  const terms = words(q);
  if (!terms.length) return q.trim() ? [] : list;
  return list.filter((p) => {
    const hay = p.text.split(" ");
    return terms.every((t) => hay.some((w) => w.startsWith(t)));
  });
}

export const formatLKR = (n: number) => "LKR " + n.toLocaleString("en-LK", { maximumFractionDigits: 0 });
