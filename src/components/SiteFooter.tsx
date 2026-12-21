import Link from "next/link";
import { categories } from "@/data/categories";
import { shop, whatsappLink } from "@/data/shop";

const house = [
  { href: "/about/", label: "About Nithya Kalyani" },
  { href: "/customize/", label: "Customize jewellery" },
  { href: "/contact/", label: "Contact & visit" },
];

export default function SiteFooter() {
  return (
    <footer className="theme-ink relative overflow-clip border-t border-fg/15">
      <div className="shell grid gap-x-8 gap-y-12 pb-14 pt-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.4fr] lg:pt-24">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/logo-full.webp" width={1084} height={246} alt="Wellawatta Nithyakalyani Jewellery, since 1978" loading="lazy" className="h-11 w-auto" />
          <p className="note mt-6 max-w-[34ch]">
            This website is a showcase. Nothing is sold online: every piece is enquired about and purchased directly with the showroom.
          </p>
        </div>
        <nav aria-label="Collections">
          <p className="font-display text-xl">Collections</p>
          <ul className="mt-4 space-y-1 text-[15px] text-fg/80">
            {categories.map((c) => (
              <li key={c.id}><Link href={c.href} className="link-u inline-block py-1">{c.name}</Link></li>
            ))}
            <li><Link href="/collections/" className="link-u inline-block py-1">All jewellery</Link></li>
          </ul>
        </nav>
        <nav aria-label="The house">
          <p className="font-display text-xl">The house</p>
          <ul className="mt-4 space-y-1 text-[15px] text-fg/80">
            {house.map((h) => (
              <li key={h.href}><Link href={h.href} className="link-u inline-block py-1">{h.label}</Link></li>
            ))}
          </ul>
        </nav>
        <address className="not-italic">
          <p className="font-display text-xl">Showroom</p>
          <ul className="mt-4 space-y-1 text-[15px] text-fg/80">
            <li><a href={shop.address.mapsUrl} target="_blank" rel="noopener noreferrer" className="link-u inline py-1">{shop.address.full}</a></li>
            {shop.phones.map((p) => (
              <li key={p.tel}><a href={`tel:${p.tel}`} className="link-u inline-block py-1">{p.display}</a></li>
            ))}
            <li><a href={whatsappLink("Hello Nithyakalyani Jewellery,")} target="_blank" rel="noopener noreferrer" className="link-u inline-block py-1">WhatsApp {shop.whatsapp.display}</a></li>
            <li><a href={`mailto:${shop.email}`} className="link-u inline-block break-all py-1">{shop.email}</a></li>
          </ul>
        </address>
      </div>
      <p aria-hidden className="display select-none whitespace-nowrap pb-[1.5vw] text-center text-[13.6vw] !leading-[0.86] text-fg/[0.07]">Nithya Kalyani</p>
      <div className="relative border-t border-fg/15">
        <div className="shell note flex flex-col gap-1 py-6 sm:flex-row sm:justify-between sm:gap-8">
          <p>© {new Date().getFullYear()} {shop.legalName}. All rights reserved.</p>
          <p>Prices are indicative. Please confirm with the showroom.</p>
        </div>
      </div>
    </footer>
  );
}
