import type { Metadata } from "next";
import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import Masked from "@/components/Masked";
import PageHero from "@/components/PageHero";
import Photo from "@/components/Photo";
import { productBySlug } from "@/data/products";
import { shop, whatsappLink } from "@/data/shop";

export const metadata: Metadata = {
  title: "Customize jewellery",
  description:
    "Plan a custom piece with Wellawatta Nithyakalyani Jewellery. Share your idea, reference photos and metal preference by WhatsApp, email or in the showroom.",
};

const steps = [
  { t: "Share your idea", d: "A sketch, a photograph, a family piece to rework, or simply the occasion. Reference photos are easiest to send on WhatsApp." },
  { t: "Talk it through", d: "The showroom replies to discuss the design, metal, stones and size with you, by message, phone or in person at Wellawatta." },
  { t: "Agree the details", d: "Design, price and timing are confirmed with you directly. Nothing is ordered or paid for through this website." },
  { t: "Collect your piece", d: "Your jewellery is ready at the showroom, or as arranged with the team when you confirm." },
];

const mention = ["The occasion and when you need it", "Style references or photos", "Preferred metal and any stones", "Size (ring size, length, wrist)", "A budget range, if you have one"];
const ideas = ["pathakkam-36", "necklace-33", "pendant-177", "baby-bangle-16", "ring-01", "bangle-40"];

export default function CustomizePage() {
  return (
    <>
      <PageHero
        lines={["Made to", "your design"]}
        intro={<p>The Nithya Kalyani gold range includes custom orders. Tell us what you have in mind: a variation on a piece you’ve seen here, or something entirely your own.</p>}
        crumbs={[{ href: "/", label: "Home" }, { label: "Customize" }]}
        image={productBySlug("pendant-147")!.images[0]}
      >
        <div className="nk-rise mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 [--i:3]">
          <a href="#custom-form" className="btn-solid">Start your enquiry</a>
          <a href={whatsappLink(`Hello ${shop.legalName}, I'd like to discuss a custom piece of jewellery.`)} target="_blank" rel="noopener noreferrer" className="link-u text-[15px]">
            Send photos on WhatsApp
          </a>
        </div>
      </PageHero>

      {/* the heading waits at the side while the four steps pass it */}
      <section className="theme-ivory" aria-labelledby="how-h">
        <div className="shell grid gap-12 py-24 lg:grid-cols-[1fr_1.1fr] lg:gap-[8vw] lg:py-40">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+9vh)] lg:self-start">
            <Masked id="how-h" className="t-1" lines={["From an idea", "to a finished", "piece"]} />
          </div>
          <ol>
            {steps.map((s, i) => (
              <li key={s.t} className="grid grid-cols-[3.5rem_1fr] border-t border-fg/20 pb-14 pt-6 last:pb-0 lg:grid-cols-[6rem_1fr] lg:pb-[16vh]">
                <span aria-hidden className="font-display text-[2.2rem] leading-none text-accent lg:text-[3.6rem]">{i + 1}</span>
                <div>
                  <h3 className="display text-[clamp(1.7rem,2.8vw,2.7rem)]">{s.t}</h3>
                  <p className="lede mt-4 max-w-md">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="custom-form" className="theme-ivory !bg-raise" aria-labelledby="form-h">
        <div className="shell grid gap-12 py-24 lg:grid-cols-[1fr_1.25fr] lg:gap-[8vw] lg:py-36">
          <div>
            <Masked id="form-h" className="t-2" lines={["Tell us what", "you’d like made"]} />
            <p className="lede mt-6 max-w-md">Your message opens in WhatsApp or your email app, ready to send to the showroom. Helpful things to mention:</p>
            <ul className="mt-6 max-w-md">
              {mention.map((t) => <li key={t} className="border-t border-fg/15 py-2.5 text-[15px] last:border-b">{t}</li>)}
            </ul>
          </div>
          <EnquiryForm kind="custom" />
        </div>
      </section>

      <section className="theme-ink" aria-labelledby="ideas-h">
        <div className="shell py-24 lg:py-36">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <Masked id="ideas-h" className="t-2" lines={["Ideas to start from"]} />
            <p className="lede max-w-md">Open a piece from the catalogue and mention it in your enquiry.</p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
            {ideas.map((s) => {
              const p = productBySlug(s)!;
              return (
                <Link key={s} href={`/jewellery/${s}/`} className="group">
                  <div data-vt data-wipe className="overflow-hidden">
                    <div>
                      <Photo image={p.images[0]} sizes="(min-width: 640px) 38vw, 58vw" className="transition-transform duration-700 ease-out fine:group-hover:scale-[1.04]" imgClassName="crop-foot" />
                    </div>
                  </div>
                  <h3 className="mt-3 font-display text-lg leading-tight lg:text-2xl">{p.title}</h3>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
