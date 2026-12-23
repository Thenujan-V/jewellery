"use client";
import Link from "next/link";
import { useRef } from "react";
import Masked from "@/components/Masked";
import Photo from "@/components/Photo";
import { curatedBySlug as productBySlug } from "@/data/curated";
import { formatLKR } from "@/data/model";
import { useFilm } from "@/lib/film";

const items = ["necklace-28", "pendant-147", "pathakkam-36", "pendant-175", "pendant-177", "baby-bangle-16"].map((s) => productBySlug(s)!);

/**
 * One frame, six pieces: on large screens the photograph stays still and each new piece wipes
 * over the last as its name passes the middle of the screen. On phones it is a swipeable row.
 */
export default function FeaturedStory({ total }: { total: number }) {
  const section = useRef<HTMLDivElement>(null);
  useFilm(
    section,
    ({ tl, q }) => {
      const n = items.length - 1;
      const shots = q("[data-shot]"), names = q("[data-name]");
      names.forEach((el, i) => {
        if (i > 0) tl.fromTo(el, { opacity: 0.16 }, { opacity: 1, duration: 0.4 / n }, (i - 0.6) / n);
        if (i < n) tl.to(el, { opacity: 0.16, duration: 0.4 / n }, (i + 0.2) / n);
      });
      shots.forEach((el, i) => {
        if (i === 0) return;
        tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.44 / n, ease: "power1.inOut" }, (i - 0.72) / n)
          .fromTo(el.firstElementChild, { scale: 1.16 }, { scale: 1, duration: 0.7 / n, ease: "power1.out" }, (i - 0.72) / n)
          .to(shots[i - 1].firstElementChild, { yPercent: -9, duration: 0.44 / n, ease: "power1.inOut" }, (i - 0.72) / n);
      });
    },
    { only: "desktop", scrub: 0.5 }
  );

  return (
    <section className="theme-ivory" aria-labelledby="featured-h">
      <div className="shell pb-10 pt-24 lg:pb-0 lg:pt-40">
        <Masked id="featured-h" className="t-1" lines={["Pieces worth", "a longer look"]} />
      </div>
      <div ref={section} data-film="featured" className="relative lg:shell film:lg:grid film:lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] film:lg:gap-[6vw]">
        <div aria-hidden className="sticky top-0 hidden h-screen items-center film:lg:flex">
          <div className="relative mt-[var(--header-h)] aspect-square w-full max-w-[calc(100vh-var(--header-h)-9vh)] overflow-hidden">
            {items.map((p, i) => (
              <div key={p.slug} data-shot className={`absolute inset-0 overflow-hidden ${i ? "[clip-path:inset(100%_0%_0%_0%)]" : ""}`}>
                <div className="h-full w-full">
                  <Photo image={p.images[0]} sizes="50vw" className="h-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <ol className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-4 sm:scroll-px-8 sm:px-8 lg:grid lg:grid-cols-3 lg:gap-10 lg:overflow-visible lg:px-0 film:lg:block film:lg:py-[10vh]">
          {items.map((p, i) => (
            <li key={p.slug} className="w-[80vw] shrink-0 snap-start sm:w-[46vw] lg:w-auto film:lg:flex film:lg:h-[80vh] film:lg:items-center">
              <Link href={`/jewellery/${p.slug}/`} data-name={i} className="group block">
                <div data-vt className="mb-5 overflow-hidden film:lg:hidden">
                  <Photo image={p.images[0]} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 80vw" />
                </div>
                <h3 className="display text-[clamp(1.9rem,4.4vw,4.4rem)] !leading-[1.02]">{p.title}</h3>
                <p className="mt-4 text-fg/75 lg:mt-6 lg:max-w-sm lg:text-lg">{p.metal}</p>
                <p className="mt-1 text-fg/75 lg:text-lg">{formatLKR(p.price)}</p>
                <span className="link-u mt-5 hidden text-[15px] film:lg:inline-block">See it up close</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <div className="shell pb-28 pt-12 lg:pb-40 lg:pt-6">
        <Link href="/collections/" className="link text-lg">All {total} pieces</Link>
      </div>
    </section>
  );
}
