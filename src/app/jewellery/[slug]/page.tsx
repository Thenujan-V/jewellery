import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import EnquiryForm from "@/components/EnquiryForm";
import Masked from "@/components/Masked";
import ProductCard from "@/components/ProductCard";
import EnquireActions from "@/components/product/EnquireActions";
import ProductGallery from "@/components/product/ProductGallery";
import { categoryById } from "@/data/categories";
import { formatLKR, productBySlug, products, relatedTo, toCard } from "@/data/products";
import { shop } from "@/data/shop";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: `${p.description} ${p.metal}. Enquire with ${shop.legalName}, Colombo 06.`,
    openGraph: { images: [`/images/products/${p.images[0].src}-lg.webp`] },
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) notFound();

  const primary = categoryById(p.categories[0])!;
  const related = relatedTo(p, 4);
  const price = formatLKR(p.price);
  const rows = [
    { label: "Metal", value: p.metal },
    ...p.specs,
    { label: "Type", value: p.type },
    { label: "Dispatch", value: p.dispatch },
    { label: "SKU", value: p.sku },
    ...(p.code ? [{ label: "Reference code", value: p.code }] : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    sku: p.sku,
    description: p.description,
    material: p.metal,
    image: new URL(`/images/products/${p.images[0].src}-lg.webp`, shop.sourceSite).href,
    brand: { "@type": "Brand", name: shop.legalName },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="theme-ivory">
        <div className="shell pb-20 pt-[calc(var(--header-h)+18px)] lg:pb-32">
          <Breadcrumbs
            items={[
              { href: "/", label: "Home" },
              { href: "/collections/", label: "Collections" },
              { href: primary.href, label: primary.short },
              { label: p.title },
            ]}
          />
          <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,1.32fr)_minmax(0,1fr)] lg:gap-[5vw]">
            <div className="-mx-5 sm:mx-0 lg:sticky lg:top-[calc(var(--header-h)+18px)] lg:self-start">
              <ProductGallery images={p.images} title={p.title} />
            </div>

            <div className="lg:pt-[7vh]">
              <h1 className="display t-2">
                <span className="nk-rise block">{p.title}</span>
              </h1>
              <p className="nk-rise mt-5 text-xl [--i:1]">{price}</p>
              <p className="nk-rise lede mt-6 [--i:2]">{p.description}</p>

              <div className="mt-9">
                <EnquireActions title={p.title} sku={p.sku} price={price} />
              </div>

              <h2 className="display t-3 mt-14">Specifications</h2>
              <dl className="mt-4 border-t border-fg/20">
                {rows.map((r) => (
                  <div key={r.label} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-4 border-b border-fg/15 py-3.5 text-[15px]">
                    <dt className="text-muted">{r.label}</dt>
                    <dd>{r.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="note mt-5">
                Listed by the showroom as “{p.name}”. The price is for information only: gold prices move, so the showroom will confirm the current price and availability.
                There is no online checkout.
              </p>
              <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
                {p.categories.map((c) => {
                  const cat = categoryById(c)!;
                  return (
                    <Link key={c} href={cat.href} className="link">
                      {cat.name}
                    </Link>
                  );
                })}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="theme-ink" aria-labelledby="enquire-h">
        <div className="shell grid gap-12 py-24 lg:grid-cols-[1fr_1.2fr] lg:gap-[8vw] lg:py-36">
          <div>
            <Masked id="enquire-h" className="t-2" lines={["Ask about", "this piece"]} />
            <p className="lede mt-6 max-w-md">
              Ask about sizing, availability, a viewing at the showroom or a variation of this design. Your message opens in WhatsApp or email, addressed to the showroom.
            </p>
          </div>
          <EnquiryForm kind="product" product={{ title: p.title, sku: p.sku }} />
        </div>
      </section>

      <section className="theme-ivory" aria-labelledby="related-h">
        <div className="shell py-24 lg:py-36">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Masked id="related-h" className="t-2" lines={["You may also admire"]} />
            <Link href={primary.href} className="link text-[15px]">More {primary.short.toLowerCase()} jewellery</Link>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
            {related.map((r) => (
              <ProductCard key={r.slug} product={toCard(r)} sizes="(min-width: 1024px) 28vw, 58vw" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
