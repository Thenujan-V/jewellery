"use client";
import { useEffect, useState } from "react";
import { IconWhatsApp } from "@/components/icons";
import { mailtoLink, shop, whatsappLink } from "@/data/shop";

/** The primary "Enquire about this jewellery" actions — no cart, no checkout. */
export default function EnquireActions({ title, sku, price }: { title: string; sku: string; price: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(window.location.href.split("#")[0]), []);

  const msg = `Hello ${shop.legalName}, I'd like to enquire about this jewellery:\n${title} (SKU ${sku}) — listed at ${price}.${
    url ? `\n${url}` : ""
  }\n\nIs it available to view?`;

  return (
    <div>
      <a href={whatsappLink(msg)} target="_blank" rel="noopener noreferrer" className="btn-solid w-full !min-h-[60px] text-base">
        <IconWhatsApp className="h-5 w-5" /> Enquire about this jewellery
      </a>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <a href={`tel:${shop.phones[0].tel}`} className="btn-line w-full">Call</a>
        <a href={mailtoLink(`Enquiry: ${title} (SKU ${sku})`, msg)} className="btn-line w-full">Email</a>
      </div>
      <p className="note mt-4">
        WhatsApp {shop.whatsapp.display}, showroom {shop.phones[0].display}, or {shop.email}
      </p>
    </div>
  );
}
