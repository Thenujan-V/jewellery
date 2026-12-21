import { shop, whatsappLink } from "@/data/shop";
import MapEmbed from "./MapEmbed";
import Masked from "./Masked";

export default function VisitSection({ lines = ["541, Galle Road,", "Wellawatta"] }: { lines?: string[] }) {
  return (
    <section className="theme-ink" aria-label="Visit the showroom">
      <div className="shell grid gap-14 py-24 lg:grid-cols-[1.1fr_1fr] lg:gap-[7vw] lg:py-36">
        <div>
          <Masked className="t-1" lines={lines} />
          <p className="lede mt-7 max-w-md">
            See a piece in person, ask about sizing or a custom order, or simply enquire about anything you’ve seen here.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a href={whatsappLink("Hello Nithyakalyani Jewellery, I would like to visit the showroom.")} target="_blank" rel="noopener noreferrer" className="btn-solid">
              WhatsApp us
            </a>
            <a href={`tel:${shop.phones[0].tel}`} className="link-u text-[15px]">Call the showroom</a>
          </div>
          <dl className="mt-14 grid gap-x-10 gap-y-7 border-t border-fg/20 pt-7 sm:grid-cols-2">
            <div>
              <dt className="note">Address</dt>
              <dd className="mt-1">
                {shop.address.line1}
                <br />
                {shop.address.line2}, {shop.address.country}
                <br />
                <a href={shop.address.mapsUrl} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-block text-[15px]">Get directions</a>
              </dd>
            </div>
            <div className="space-y-4">
              {shop.phones.map((p) => (
                <div key={p.tel}>
                  <dt className="note">{p.label}</dt>
                  <dd className="mt-0.5"><a href={`tel:${p.tel}`} className="link-u">{p.display}</a></dd>
                </div>
              ))}
              <div>
                <dt className="note">Email</dt>
                <dd className="mt-0.5"><a href={`mailto:${shop.email}`} className="link-u break-all">{shop.email}</a></dd>
              </div>
            </div>
          </dl>
        </div>
        <MapEmbed />
      </div>
    </section>
  );
}
