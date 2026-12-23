import type { Metadata } from "next";
import CollectionList from "@/components/CollectionList";
import Masked from "@/components/Masked";
import ProductBrowser from "@/components/ProductBrowser";
import ExhibitHero from "@/components/exhibit/ExhibitHero";
import { counts, products, toCard, type JewelleryType } from "@/data/products";

export const metadata: Metadata = {
  title: "All collections",
  description:
    "Browse every piece in the Nithya Kalyani online showroom: gold, gemstone, diamond, bridal and baby & kids jewellery. Filter by type and search by name.",
};

export default function CollectionsPage() {
  const typeCounts: Partial<Record<JewelleryType, number>> = {};
  for (const p of products) typeCounts[p.type] = (typeCounts[p.type] ?? 0) + 1;

  return (
    <>
      <ExhibitHero total={products.length} counts={typeCounts} />
      <section id="gallery" className="theme-ivory" aria-labelledby="gallery-h">
        <div className="shell pb-28 pt-16 lg:pb-40 lg:pt-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 lg:mb-14">
            <Masked id="gallery-h" className="t-1" lines={["Every piece,", "in the light"]} />
            <p className="lede max-w-sm">Choose a room, or search by name. Open any piece to see it up close.</p>
          </div>
          <ProductBrowser items={products.map(toCard)} />
        </div>
      </section>
      <section className="theme-ink" aria-labelledby="by-collection-h">
        <div className="shell py-20 lg:py-28">
          <Masked id="by-collection-h" className="t-2 mb-10 lg:mb-14" lines={["Browse by collection"]} />
          <CollectionList counts={counts} />
        </div>
      </section>
    </>
  );
}
