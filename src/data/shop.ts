/**
 * Verified shop details, taken from the live nithyakalyani.com site (December 2026).
 * Every value here appears on the existing website. Do not add details that are
 * not published by the shop (opening hours, social accounts, awards, etc.).
 */
export const shop = {
  legalName: "Wellawatta Nithyakalyani Jewellery",
  shortName: "Nithya Kalyani",
  since: 1978, // from the "SINCE 1978" mark on the shop's logo
  tagline: "Exquisite hand-crafted, quality-certified jewellery",
  siteTitle:
    "Exquisite Hand Crafted Quality Certified Jewelry From Sri Lanka's Leading Jewelry Exporter",
  address: {
    line1: "541, Galle Road",
    line2: "Wellawatta, Colombo 06",
    country: "Sri Lanka",
    full: "541, Galle Road, Wellawatta, Colombo 06, Sri Lanka.",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=541%2C%20Galle%20Road%2C%20Wellawatta%2C%20Colombo%2006%2C%20Sri%20Lanka",
    mapsEmbed:
      "https://maps.google.com/maps?q=541%2C%20Galle%20Road%2C%20Wellawatta%2C%20Colombo%2006%2C%20Sri%20Lanka.&t=m&z=16&output=embed&iwloc=near",
  },
  phones: [
    { label: "Showroom", display: "+94 11 2363392", tel: "+94112363392" },
    { label: "Mobile & WhatsApp", display: "+94 72 8363392", tel: "+94728363392" },
  ],
  // The site's own chat button opens WhatsApp with phone=94728363392.
  whatsapp: { display: "+94 72 8363392", number: "94728363392" },
  email: "inquiry@nithyakalyani.com",
  sourceSite: "https://nithyakalyani.com/",
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${shop.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

export function mailtoLink(subject: string, body: string) {
  return `mailto:${shop.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
