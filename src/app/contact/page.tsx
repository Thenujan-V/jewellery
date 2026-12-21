import type { Metadata } from "next";
import EnquiryForm from "@/components/EnquiryForm";
import MapEmbed from "@/components/MapEmbed";
import Masked from "@/components/Masked";
import PageHero from "@/components/PageHero";
import { productBySlug } from "@/data/products";
import { mailtoLink, shop, whatsappLink } from "@/data/shop";

export const metadata: Metadata = {
  title: "Contact us",
  description: `Contact ${shop.legalName}: ${shop.address.full} · ${shop.phones.map((p) => p.display).join(" · ")} · ${shop.email}`,
};

const ways = [
  { label: "WhatsApp", value: shop.whatsapp.display, href: whatsappLink(`Hello ${shop.legalName},`), external: true, note: "Fastest for photos and quick questions" },
  { label: shop.phones[0].label, value: shop.phones[0].display, href: `tel:${shop.phones[0].tel}`, note: "Call the showroom" },
  { label: "Mobile", value: shop.phones[1].display, href: `tel:${shop.phones[1].tel}`, note: "Calls and WhatsApp" },
  { label: "Email", value: shop.email, href: mailtoLink("Jewellery enquiry", `Hello ${shop.legalName},\n\n`), note: "For detailed enquiries" },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        lines={["Talk to the", "showroom"]}
        intro={<p>Enquire about any piece you’ve seen here, ask about a custom design, or plan a visit to Wellawatta.</p>}
        crumbs={[{ href: "/", label: "Home" }, { label: "Contact" }]}
        image={productBySlug("gimikki-7")!.images[0]}
      />

      <section className="theme-ivory" aria-label="Contact details">
        <ul className="shell pt-16 lg:pt-28">
          {ways.map((w) => (
            <li key={w.label} className="border-t border-fg/20 last:border-b">
              <a href={w.href} {...(w.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group grid gap-x-8 gap-y-1 py-6 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline lg:py-7">
                <span className="text-muted">{w.label}</span>
                <span className="display break-words text-[clamp(1.45rem,3.6vw,3.2rem)] transition-transform duration-300 ease-out fine:group-hover:translate-x-3">{w.value}</span>
                <span className="note">{w.note}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="shell grid gap-10 py-24 lg:grid-cols-[1fr_1.25fr] lg:gap-[8vw] lg:py-36">
          <div>
            <Masked id="contact-form-h" className="t-2" lines={["Send an", "enquiry"]} />
            <p className="lede mt-6 max-w-sm">Nothing is stored on this website. Your message opens in WhatsApp or email, ready to send.</p>
          </div>
          <EnquiryForm kind="general" />
        </div>
      </section>

      <section className="theme-ink" aria-labelledby="showroom-h">
        <div className="grid lg:grid-cols-2">
          <div className="px-5 py-20 sm:px-8 lg:px-12 lg:py-32 2xl:pl-[calc((100vw-1440px)/2+48px)]">
            <Masked id="showroom-h" className="t-2" lines={["The showroom"]} />
            <address className="mt-8 text-xl not-italic leading-relaxed">
              {shop.address.line1}
              <br />
              {shop.address.line2}
              <br />
              {shop.address.country}
            </address>
            <p className="note mt-6 max-w-sm">Opening hours aren’t listed online. Please call <span className="whitespace-nowrap">{shop.phones[0].display}</span> before visiting.</p>
          </div>
          <MapEmbed />
        </div>
      </section>
    </>
  );
}
