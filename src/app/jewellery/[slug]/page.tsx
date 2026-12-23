import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import EnquiryForm from "@/components/EnquiryForm";
import Masked from "@/components/Masked";
import GalleryCard, { typeLabel } from "@/components/exhibit/GalleryCard";
import EnquireActions from "@/components/product/EnquireActions";
import EnquireBar from "@/components/product/EnquireBar";
import PieceStory from "@/components/product/PieceStory";
import SizeCompare from "@/components/product/SizeCompare";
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

/** One chapter of the piece's story: a full window tall on large screens with motion, plain flow otherwise. */
const tall = "film:lg:flex film:lg:min-h-[calc(100svh-var(--header-h)-18px)] film:lg:flex-col";
const chapter = `${tall} film:lg:justify-center film:lg:py-16`;

function SpecRows({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl className="mt-2 border-t border-fg/20">
      {rows.map((r, i) => (
        <div key={r.label} data-rise style={{ "--i": i } as React.CSSProperties} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-4 border-b border-fg/15 py-3.5 text-[15px]">
          <dt className="text-muted">{r.label}</dt>
          <dd>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) notFound();

  const primary = categoryById(p.categories[0])!;
  const related = relatedTo(p, 8);
  const price = formatLKR(p.price);
  const groups = specGroups(p);
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/collections/", label: "Collections" },
    { href: primary.href, label: primary.short },
    { label: p.title },
  ];
  const measures = groups.find((g) => g.title === "Measurements");
  const details = groups.filter((g) => g !== measures);
  // a close-up the frame can carry at its desktop size (see cropsFor in PieceStage)
  const closeUp = p.images[0].w >= 900;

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
      <section className="theme-ink" aria-labelledby="piece-h">
        <div className="shell pb-20 pt-[calc(var(--header-h)+18px)] lg:pb-32">
          {/* on large screens the trail sits in the details column, so the photograph starts where it will stay */}
          <Breadcrumbs className="lg:hidden" items={crumbs} />
          <PieceStory image={p.images[0]} title={p.title} model={hasModel(p.slug) ? p.slug : undefined} turntable={p.turntable}>
            {/* 01 · the whole piece */}
            <div data-chapter data-view="photo" className={tall}>
              <Breadcrumbs className="mb-[6vh] hidden lg:block" items={crumbs} />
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
            </div>

            {/* 02 · up close: only where the camera actually moves in (large screens, with motion, on a photo sharp enough) */}
            {closeUp && (
              <div data-chapter data-view="crop" className={`${chapter} hidden film:lg:flex`}>
                <p data-rise className="note uppercase tracking-[0.14em]">Up close</p>
                <p data-rise className="display t-3 mt-4 max-w-md [--i:1]">The same photograph, brought closer.</p>
                <p data-rise className="lede mt-5 max-w-md [--i:2]">
                  Enlarged only as far as it stays sharp. To see the finish in hand, ask the showroom for a viewing.
                </p>
              </div>
            )}

            {/* 03 · size */}
            {measures && (
              <div data-chapter data-view="photo" className={chapter}>
                <h2 className="display t-3 mt-16 film:lg:mt-0">Size</h2>
                <SpecRows rows={measures.rows} />
                <SizeCompare type={p.type} specs={measures.rows} className="mt-8" />
              </div>
            )}

            {/* 04 · the details */}
            <div data-chapter data-view="photo" className={chapter}>
              <h2 className="display t-3 mt-16 film:lg:mt-0">Specifications</h2>
              <div className="mt-5 grid gap-8">
                {details.map((g) => (
                  <div key={g.title}>
                    <h3 className="note uppercase tracking-[0.14em]">{g.title}</h3>
                    <SpecRows rows={g.rows} />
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

            <EnquireBar title={p.title} sku={p.sku} price={price} />
          </PieceStory>
        </div>
      </section>

      <section id="enquire" className="theme-ivory" aria-labelledby="enquire-h">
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
