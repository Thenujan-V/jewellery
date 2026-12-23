"use client";
import Link from "next/link";
import { useRef } from "react";
import Masked from "@/components/Masked";
import Photo from "@/components/Photo";
import { curatedBySlug as productBySlug } from "@/data/curated";
import { useFilm } from "@/lib/film";

const rows = [
  ["Metal", "22kt (916) yellow gold and 18kt white gold"],
  ["Stones", "Onyx, pearl, cubic zirconia, coloured stones, lab-grown diamonds"],
  ["Grading", "Shape, carat, colour and clarity, listed for every diamond"],
  ["Made to order", "Listed pieces dispatch in 14 working days"],
];

/** Two photographs at different depths pass each other; a rule draws itself under each fact. */
export default function Craft() {
  const section = useRef<HTMLElement>(null);
  useFilm(
    section,
    ({ tl, q, desktop }) => {
      const d = desktop ? 1 : 0.45;
      tl.fromTo(q("[data-far]"), { yPercent: 5 * d }, { yPercent: -5 * d, duration: 1 }, 0)
        .fromTo(q("[data-far] picture"), { scale: 1.12 }, { scale: 1, duration: 1 }, 0)
        .fromTo(q("[data-near]"), { yPercent: 46 * d }, { yPercent: -46 * d, duration: 1 }, 0);
      q("[data-rule]").forEach((r, i) => tl.fromTo(r, { scaleX: 0 }, { scaleX: 1, duration: 0.2, ease: "power2.out" }, 0.3 + i * 0.05));
    },
    { pinned: false, scrub: 0.4 }
  );
  return (
    <section ref={section} data-film="craft" className="theme-ivory overflow-clip py-24 lg:py-44" aria-labelledby="craft-h">
      <div className="shell grid gap-16 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-[8vw]">
        <div className="relative pb-[16%] pr-[12%]">
          <div data-far className="overflow-hidden">
            <Photo image={productBySlug("bangle-40")!.images[0]} sizes="(min-width: 1024px) 60vw, 104vw" imgClassName="crop-foot" />
          </div>
          <div data-near className="absolute bottom-0 right-0 w-[38%]">
            <Photo image={productBySlug("pathakkam-36")!.images[0]} sizes="(min-width: 1024px) 24vw, 44vw" imgClassName="crop-foot" />
          </div>
        </div>
        <div>
          <Masked id="craft-h" className="t-2" lines={["Paisley openwork,", "onyx and pearl,", "lattice wings"]} />
          <p className="lede mt-7 max-w-lg">
            An antique-finish bangle cut through with paisley. A peacock pathakkam set with red and green onyx. Every photograph here is a real piece from the
            catalogue, and each page lets you zoom right in.
          </p>
          <dl className="mt-10">
            {rows.map(([k, v]) => (
              <div key={k} className="relative grid gap-1 py-4 sm:grid-cols-[9rem_1fr]">
                <span data-rule aria-hidden className="absolute inset-x-0 top-0 h-px origin-left bg-fg/25" />
                <dt className="font-display text-lg leading-snug">{k}</dt>
                <dd className="text-fg/75">{v}</dd>
              </div>
            ))}
          </dl>
          <Link href="/about/" className="link mt-8 inline-block">About Nithya Kalyani</Link>
        </div>
      </div>
    </section>
  );
}
