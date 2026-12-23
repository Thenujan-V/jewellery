import { mailtoLink, shop, whatsappLink } from "@/data/shop";

/**
 * The enquiry about one piece, as sent by WhatsApp or email. One wording everywhere it is offered
 * (the piece's main actions and the bar that follows the page), so the showroom always gets the same.
 */
export function pieceEnquiry({ title, sku, price, url }: { title: string; sku: string; price: string; url?: string }) {
  const msg = `Hello ${shop.legalName}, I'd like to enquire about this jewellery:\n${title} (SKU ${sku}) — listed at ${price}.${
    url ? `\n${url}` : ""
  }\n\nIs it available to view?`;
  return {
    whatsapp: whatsappLink(msg),
    email: mailtoLink(`Enquiry: ${title} (SKU ${sku})`, msg),
  };
}
