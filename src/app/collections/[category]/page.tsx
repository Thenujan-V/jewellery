import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CollectionCard from "@/components/CollectionCard";
import Masked from "@/components/Masked";
import PageHero from "@/components/PageHero";
import ProductBrowser from "@/components/ProductBrowser";
import { categories, categoryById } from "@/data/categories";
import { productBySlug, productsIn, toCard } from "@/data/products";
import { whatsappLink } from "@/data/shop";

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.id }));
}

type Params = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category } = await params;
  const c = categoryById(category);
  if (!c) return {};
  return { title: c.name, description: c.intro };
}

export default async function CategoryPage({ params }: Params) {
  const { category } = await params;
  const c = categoryById(category);
  if (!c) notFound();
  const others = categories.filter((o) => o.id !== c.id);
  const last = c.name.lastIndexOf(" ");

  return (
    <>
      <PageHero
        lines={[c.name.slice(0, last), c.name.slice(last + 1)]}
        intro={<p>{c.intro}</p>}
        crumbs={[{ href: "/", label: "Home" }, { href: "/collections/", label: "Collections" }, { label: c.short }]}
        image={productBySlug(c.cover)!.images[0]}
      >
        <p className="nk-rise note mt-8 max-w-md [--i:3]">
          In the showroom’s {c.short.toLowerCase()} range: {c.shopLists.join(", ").toLowerCase()}.
        </p>
      </PageHero>

      <section className="theme-ivory" aria-label={`${c.name} pieces`}>
        <div className="shell pb-28 pt-10 lg:pb-40 lg:pt-16">
          <ProductBrowser items={productsIn(c.id).map(toCard)} lockCategory={c.id} />
        </div>
      </section>

      <section className="theme-ink !bg-velvet" aria-labelledby="ask-h">
        <div className="shell grid gap-8 py-24 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:py-32">
          <Masked id="ask-h" className="t-2" lines={["Looking for something", "not shown here?"]} />
          <div>
            <p className="lede !text-fg/85">Ask about other sizes, a piece you saw in the showroom, or a custom {c.short.toLowerCase()} design.</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a
                href={whatsappLink(`Hello Nithyakalyani Jewellery, I'm interested in your ${c.name.toLowerCase()}. Could you share more pieces?`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-solid"
              >
                Ask on WhatsApp
              </a>
              <Link href="/customize/" className="link-u text-[15px]">Plan a custom piece</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="theme-ink" aria-labelledby="more-collections">
        <div className="shell py-24 lg:py-32">
          <Masked id="more-collections" className="t-2" lines={["More collections"]} />
          <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-8">
            {others.map((o, i) => (
              <CollectionCard key={o.id} category={o} className={i % 2 ? "lg:mt-16" : ""} sizes="(min-width: 1024px) 28vw, 56vw" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
