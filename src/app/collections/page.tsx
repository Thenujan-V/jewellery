import type { Metadata } from "next";
import CollectionList from "@/components/CollectionList";
import PageHero from "@/components/PageHero";
import ProductBrowser from "@/components/ProductBrowser";
import { counts, productBySlug, products, toCard } from "@/data/products";

export const metadata: Metadata = {
  title: "All collections",
  description:
    "Browse every piece in the Nithya Kalyani online showroom: gold, gemstone, diamond, bridal and baby & kids jewellery. Filter by type and search by name.",
};

export default function CollectionsPage() {
  return (
    <>
      <PageHero
        lines={["The whole", "showroom"]}
        intro={<p>{products.length} pieces across five collections, each shown in its original catalogue photograph. Open any piece to see it up close.</p>}
        crumbs={[{ href: "/", label: "Home" }, { label: "Collections" }]}
        image={productBySlug("pathakkam-36")!.images[0]}
      />
      <section className="theme-ink" aria-label="Collections">
        <div className="shell py-16 lg:py-28">
          <CollectionList counts={counts} />
        </div>
      </section>
      <section className="theme-ivory" aria-label="All jewellery">
        <div className="shell pb-28 pt-10 lg:pb-40 lg:pt-16">
          <ProductBrowser items={products.map(toCard)} />
        </div>
      </section>
    </>
  );
}
