import type { CategoryId, JewelleryType } from "./model";

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  href: string;
  /** product slug whose photo represents the collection */
  cover: string;
  intro: string;
  /** sub-collections the shop lists under this category on nithyakalyani.com */
  shopLists: string[];
  accent: string;
}

export const categories: Category[] = [
  {
    id: "gold",
    name: "Gold Jewellery",
    short: "Gold",
    href: "/collections/gold/",
    cover: "necklace-28",
    intro:
      "Necklaces, chains, pendants, bangles and rings in 22kt yellow gold — from antique-finish heirloom pieces to everyday signets.",
    shopLists: ["Necklaces", "Chains", "Earrings", "Pendants", "Bracelet", "Nose stud", "Rings", "Custom Order"],
    accent: "#e2b85b",
  },
  {
    id: "gemstone",
    name: "Gemstone Jewellery",
    short: "Gemstone",
    href: "/collections/gemstone/",
    cover: "pathakkam-36",
    intro:
      "Gold set with onyx, pearls, coloured stones and cubic zirconia — pathakkams, pendants, earstuds and bracelets with colour and sparkle.",
    shopLists: ["Necklaces", "Chains", "Earrings", "Bangles & Bracelets", "Pendants", "Nose studs", "Rings", "Mugappu"],
    accent: "#c2475f",
  },
  {
    id: "diamond",
    name: "Diamond Jewellery",
    short: "Diamond",
    href: "/collections/diamond/",
    cover: "ring-01",
    intro:
      "Lab-grown round brilliant diamonds in 18kt white gold, with grading details listed for every piece and IGI certification available.",
    shopLists: ["Necklaces", "Earrings", "Bangles & Bracelets", "Pendants", "Nose Pins", "Rings"],
    accent: "#dfe6ea",
  },
  {
    id: "bridal",
    name: "Bridal Collection",
    short: "Bridal",
    href: "/collections/bridal/",
    cover: "necklace-33",
    intro:
      "Bridal necklaces and wedding bands in 22kt (916) yellow gold, many embedded with cubic zirconia for the day itself.",
    shopLists: ["Necklaces", "Bangle", "Rings"],
    accent: "#f0c98a",
  },
  {
    id: "baby-kids",
    name: "Baby & Kids Jewellery",
    short: "Baby & Kids",
    href: "/collections/baby-kids/",
    cover: "baby-bangle-16",
    intro:
      "Adjustable baby bangles, mini necklaces, gimikki and dainty earstuds sized for little ones, in 22kt yellow gold.",
    shopLists: ["Necklaces", "Chains", "Earrings", "Bangles & Bracelets", "Pendants", "Waist Chain", "Rings"],
    accent: "#f2a9a0",
  },
];

export const categoryById = (id: string) => categories.find((c) => c.id === id);

export const typeOrder: JewelleryType[] = [
  "Necklaces",
  "Pendants",
  "Earrings",
  "Bangles & Bracelets",
  "Rings",
  "Chains",
  "Nose Studs",
];
