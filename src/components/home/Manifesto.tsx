"use client";
import { useRef } from "react";
import { shop } from "@/data/shop";
import { useFilm } from "@/lib/film";

const TEXT = `Since ${shop.since}, one house on Galle Road has made gold for wedding days, for a baby’s first bangles, and for all the days in between.`;

const facts = (total: number) => [
  { k: String(shop.since), v: "The year the house was established" },
  { k: "22kt", v: "Yellow gold, across the gold, gemstone and bridal pieces" },
  { k: "IGI", v: "Certification available on lab-grown diamonds" },
  { k: String(total), v: "Pieces to look at closely in this showroom" },
];

/** The hero's ivory iris lands here. The sentence is inked in word by word as it is read. */
export default function Manifesto({ total }: { total: number }) {
  const section = useRef<HTMLElement>(null);
  useFilm(section, ({ tl, q }) => {
    tl.fromTo(q("[data-w]"), { opacity: 0.14 }, { opacity: 1, duration: 0.12, stagger: 0.034 }, 0.02).fromTo(
      q("[data-fact]"),
      { opacity: 0, y: 26 },
      { opacity: 1, y: 0, duration: 0.14, stagger: 0.05, ease: "power2.out" },
      0.72
    );
  });
  return (
    <section ref={section} data-film="manifesto" className="theme-ivory relative film:h-[190svh] film:lg:h-[210vh]" aria-label="About the house">
      <div className="shell flex flex-col justify-center gap-16 py-28 max-lg:landscape:gap-6 film:sticky film:top-0 film:h-[100svh] film:justify-between film:pb-10 film:pt-[calc(var(--header-h)+7vh)] lg:gap-24">
        <p className="display max-w-[20ch] text-[clamp(2.1rem,5.4vw,5.6rem)] !leading-[1.06] max-lg:max-w-none max-lg:landscape:text-[clamp(1.4rem,3.6vw,3rem)]">
          {TEXT.split(" ").map((w, i) => (
            <span key={i} data-w>
              {w}{" "}
            </span>
          ))}
        </p>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-7 max-lg:landscape:grid-cols-4 border-t border-fg/20 pt-6 lg:grid-cols-4 lg:gap-x-12">
          {facts(total).map((f) => (
            <div key={f.k} data-fact>
              <dt className="font-display text-[clamp(1.7rem,2.6vw,2.6rem)] leading-none">{f.k}</dt>
              <dd className="note mt-2.5 max-w-[24ch]">{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
