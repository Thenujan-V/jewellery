import type { Metadata } from "next";
import CollectionList from "@/components/CollectionList";
import Drift from "@/components/Drift";
import Masked from "@/components/Masked";
import PageHero from "@/components/PageHero";
import Photo from "@/components/Photo";
import VisitSection from "@/components/VisitSection";
import { counts, productBySlug, products } from "@/data/products";
import { shop } from "@/data/shop";

export const metadata: Metadata = {
  title: "About Nithya Kalyani",
  description: `${shop.legalName}, established ${shop.since}, at 541 Galle Road, Wellawatta, Colombo 06. Gold, gemstone, diamond, bridal and children's jewellery.`,
};

const standards = [
  { k: "Gold you can name", v: "Pieces state their metal: most in 22kt (916) yellow gold, diamond pieces in 18kt white gold." },
  { k: "Diamonds graded in the listing", v: "Lab-grown diamonds list shape, diameter, carat weight, colour and clarity, with IGI certification available." },
  { k: "Measurements up front", v: "Lengths, widths, diameters and ring sizes are given for each piece, so you know the scale before you visit." },
  { k: "Clear timing", v: "Listed pieces show their dispatch time: 14 working days across the current catalogue." },
];

export default function AboutPage() {
  const im = (s: string) => productBySlug(s)!.images[0];
  return (
    <>
      <PageHero
        lines={["The house", "on Galle Road"]}
        intro={<p>{shop.legalName}, WNJ on the gold and navy mark, has been making jewellery since {shop.since}. Today the showroom welcomes visitors at {shop.address.line1}, {shop.address.line2}.</p>}
        crumbs={[{ href: "/", label: "Home" }, { label: "About" }]}
        image={im("bangle-39")}
      />

      <section className="theme-ivory overflow-clip">
        <div className="shell py-24 lg:py-40">
          <blockquote>
            <Masked as="p" className="t-1" lines={["“Exquisite hand", "crafted, quality", "certified jewellery”"]} />
          </blockquote>
          <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-[1.35fr_1fr] lg:gap-[7vw]">
            <Drift className="aspect-[5/4]" amount={5}>
              <Photo image={im("necklace-28")} sizes="(min-width: 1024px) 60vw, 110vw" className="!aspect-auto h-full" imgClassName="crop-foot" />
            </Drift>
            <div className="flex flex-col justify-between gap-12">
              <div className="space-y-5">
                <p className="lede">
                  That line heads the Nithya Kalyani website, and the catalogue bears it out: antique-finish necklaces and bangles, a Lakshmi pendant and a peacock Vel, a
                  peacock pathakkam set with onyx, bridal necklaces embedded with cubic zirconia, lab-grown diamond solitaires and adjustable bangles for babies.
                </p>
                <p className="lede">This online showroom brings {products.length} of those pieces together with their real photographs, measurements and listed prices, so you can look closely before you visit or enquire.</p>
              </div>
              <Drift className="ml-auto aspect-square w-[62%] lg:-ml-[12vw] lg:mr-auto lg:w-[72%]" amount={9}>
                <Photo image={im("pendant-147")} sizes="(min-width: 1024px) 34vw, 70vw" className="!aspect-auto h-full" imgClassName="crop-foot" />
              </Drift>
            </div>
          </div>
        </div>
      </section>

      <section className="theme-ink" aria-labelledby="expect-h">
        <div className="shell grid gap-12 py-24 lg:grid-cols-[1fr_1.15fr] lg:gap-[8vw] lg:py-40">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+9vh)] lg:self-start">
            <Masked id="expect-h" className="t-1" lines={["Check it", "before you", "visit"]} />
          </div>
          <dl>
            {standards.map((s) => (
              <div key={s.k} className="border-t border-fg/20 py-8 first:pt-6 last:border-b lg:py-14">
                <dt className="display text-[clamp(1.6rem,2.7vw,2.6rem)]">{s.k}</dt>
                <dd className="lede mt-4 max-w-lg">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="theme-ivory" aria-labelledby="mark-h">
        <div className="shell grid items-center gap-12 py-24 lg:grid-cols-[auto_1fr] lg:gap-[8vw] lg:py-32">
          <div data-wipe className="w-44 sm:w-60">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/brand/logo-mark.webp" alt="The WNJ mark: Wellawatta Nithyakalyani Jewellery, since 1978" width={208} height={228} className="h-auto w-full" loading="lazy" />
          </div>
          <div>
            <Masked id="mark-h" className="t-2" lines={[`W, N, J, since ${shop.since}`]} />
            <p className="lede mt-6 max-w-xl">
              The yellow square carries the initials of Wellawatta Nithyakalyani Jewellery and the year the house began. You’ll find it beneath most of the product photographs
              on this site.
            </p>
          </div>
        </div>
      </section>

      <section className="theme-ink" aria-label="The five collections">
        <div className="shell pb-10 pt-24 lg:pb-16 lg:pt-36"><CollectionList counts={counts} /></div>
      </section>
      <VisitSection />
    </>
  );
}
