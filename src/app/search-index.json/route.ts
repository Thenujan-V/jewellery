import { products, toCard } from "@/data/products";

// Built once into a static file (also under `next export`); the search overlay fetches it when first opened.
export const dynamic = "force-static";

export function GET() {
  return Response.json(products.map(toCard));
}
