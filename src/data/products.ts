/**
 * The full product catalogue: the hand-written pieces in curated.ts, then every other
 * piece the shop lists, imported by scripts/import-catalogue.mjs into catalogue.json.
 *
 * Server code only (pages, route handlers). The catalogue is several hundred KB, so
 * client components get what they need as props (`toCard`), from curated.ts, or from
 * /search-index.json.
 *
 * To add a piece by hand: add it to curated.ts, drop `<slug>-lg.webp`, `<slug>-lg.avif`,
 * `<slug>-sm.webp` and `<slug>-sm.avif` into /public/images/products, and set `w` to
 * the large image's pixel width. To pick up new pieces from the shop, re-run
 *   node scripts/import-catalogue.mjs --fetch --images
 */
import catalogue from "./catalogue.json";
import { curated } from "./curated";
import type { CategoryId, Product } from "./model";

export * from "./model";

export const products: Product[] = [...curated, ...(catalogue as unknown as Product[])];

const bySlug = new Map(products.map((p) => [p.slug, p]));
export const productBySlug = (slug: string) => bySlug.get(slug);

export const productsIn = (c: CategoryId) => products.filter((p) => p.categories.includes(c));

/** How many pieces each collection holds, and in all: small enough to pass to client components. */
export const counts = {
  all: products.length,
  ...(Object.fromEntries(
    (["gold", "gemstone", "diamond", "bridal", "baby-kids"] as CategoryId[]).map((c) => [c, productsIn(c).length])
  ) as Record<CategoryId, number>),
};
export type Counts = typeof counts;

/** Pieces from the same collection and of the same kind first, then those nearest in price. */
export function relatedTo(p: Product, n = 4) {
  const score = (q: Product) =>
    (q.categories.some((c) => p.categories.includes(c)) ? 2 : 0) + (q.type === p.type ? 1 : 0);
  return products
    .filter((q) => q.slug !== p.slug)
    .sort((a, b) => score(b) - score(a) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
    .slice(0, n);
}
