import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import EnquiryForm from "@/components/EnquiryForm";
import Masked from "@/components/Masked";
import EaseBack from "@/components/exhibit/EaseBack";
import GalleryCard, { typeLabel } from "@/components/exhibit/GalleryCard";
import PieceStage from "@/components/exhibit/PieceStage";
import EnquireActions from "@/components/product/EnquireActions";
import { hasModel } from "@/components/three/models";
import { categoryById } from "@/data/categories";
import { formatLKR, productBySlug, products, relatedTo, toCard, type Product } from "@/data/products";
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

/** The listing's details, in the groups a jeweller would read them in. */
function specGroups(p: Product) {
  const stones = /stone|diamond|carat|colour|color|clarity|shape|certif|pearl|gem/i;
  const size = /length|width|diameter|size|fit|height|weight/i;
  const groups = [
    { title: "Material", rows: [{ label: "Metal", value: p.metal }] },
    { title: "Stones", rows: p.specs.filter((r) => stones.test(r.label)) },
    { title: "Measurements", rows: p.specs.filter((r) => !stones.test(r.label) && size.test(r.label)) },
    {
      title: "Reference",
      rows: [
        ...p.specs.filter((r) => !stones.test(r.label) && !size.test(r.label)),
        { label: "Type", value: p.type },
        { label: "SKU", value: p.sku },
        ...(p.code ? [{ label: "Reference code", value: p.code }] : []),
        { label: "Dispatch", value: p.dispatch },
      ],
    },
  ];
  return groups.filter((g) => g.rows.length);
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) notFound();

  const primary = categoryById(p.categories[0])!;
  const related = relatedTo(p, 8);
  const price = formatLKR(p.price);
  const groups = specGroups(p);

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
      <EaseBack className="theme-ink" aria-labelledby="piece-h">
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
              <div data-ease className="origin-top">
                <PieceStage image={p.images[0]} title={p.title} model={hasModel(p.slug) ? p.slug : undefined} />
              </div>
            </div>

            <div className="lg:pt-[5vh]">
              <p className="nk-rise note uppercase tracking-[0.14em]">
                {typeLabel(p.type)} · {primary.short}
              </p>
              <h1 id="piece-h" className="display t-2 mt-4">
                <span className="nk-rise block [--i:1]">{p.title}</span>
              </h1>
              <p className="nk-rise mt-5 text-xl [--i:2]">
                {price} <span className="note ml-2">listed price, for information</span>
              </p>
              <p className="nk-rise lede mt-6 [--i:3]">{p.description}</p>

              <div className="nk-rise mt-9 [--i:4]">
                <EnquireActions title={p.title} sku={p.sku} price={price} />
              </div>

              <h2 className="display t-3 mt-16">Specifications</h2>
              <div className="mt-5 grid gap-8">
                {groups.map((g) => (
                  <div key={g.title}>
                    <h3 className="note uppercase tracking-[0.14em]">{g.title}</h3>
                    <dl className="mt-2 border-t border-fg/20">
                      {g.rows.map((r, i) => (
                        <div key={r.label} data-rise style={{ "--i": i } as React.CSSProperties} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-4 border-b border-fg/15 py-3.5 text-[15px]">
                          <dt className="text-muted">{r.label}</dt>
                          <dd>{r.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
              <p className="note mt-6">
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
      </EaseBack>

      <section className="theme-ivory" aria-labelledby="enquire-h">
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

      <section className="theme-ink" aria-labelledby="related-h">
        <div className="py-24 lg:py-36">
          <div className="shell flex flex-wrap items-end justify-between gap-4">
            <Masked id="related-h" className="t-2" lines={["Also in the", "exhibition"]} />
            <Link href={`/collections/?type=${encodeURIComponent(p.type)}`} className="link text-[15px]">
              More {typeLabel(p.type).toLowerCase()}
            </Link>
          </div>
          <ul className="no-scrollbar mx-auto mt-12 flex max-w-site snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-4 sm:scroll-px-8 sm:px-8 lg:scroll-px-12 lg:gap-8 lg:px-12" aria-label="Related pieces">
            {related.map((r, i) => (
              <li key={r.slug} className="w-[64vw] shrink-0 snap-start sm:w-[38vw] lg:w-[calc((100%-6rem)/4)]">
                <GalleryCard product={toCard(r)} i={i % 4} sizes="(min-width: 1024px) 24vw, 64vw" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
