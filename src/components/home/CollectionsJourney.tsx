"use client";
import Link from "next/link";
import { useRef } from "react";
import Masked from "@/components/Masked";
import Photo from "@/components/Photo";
import Tilt from "@/components/Tilt";
import { categories } from "@/data/categories";
import { curatedBySlug as productBySlug } from "@/data/curated";
import type { Counts } from "@/data/products";
import { useFilm } from "@/lib/film";

// Each room of the journey has its own proportions, so the row reads like a hung exhibition.
const HANG = [
  "lg:w-[32vw] lg:self-start lg:[--h:60vh]",
  "lg:w-[26vw] lg:self-end lg:[--h:46vh]",
  "lg:w-[29vw] lg:self-start lg:[--h:54vh]",
  "lg:w-[42vw] lg:self-end lg:[--h:56vh]",
  "lg:w-[30vw] lg:self-start lg:[--h:52vh]",
];

/**
 * On large screens, scrolling walks sideways past five tall photographs, each drifting inside
 * its frame. On phones and without motion they are simply stacked.
 */
export default function CollectionsJourney({ counts }: { counts: Counts }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const distance = () => Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth);

  useFilm(
    section,
    ({ tl, q }) => {
      tl.fromTo(track.current, { x: 0 }, { x: () => -distance(), duration: 1 }, 0)
        .fromTo(q("[data-drift]"), { xPercent: 7 }, { xPercent: -7, duration: 1 }, 0)
        .fromTo(q("[data-bar]"), { scaleX: 0.04 }, { scaleX: 1, duration: 1 }, 0);
    },
    { only: "desktop", scrub: 0.8 }
  );

  // The row moves with page scroll, so bring a keyboard-focused panel into view that way.
  const onFocus = (e: React.FocusEvent<HTMLElement>) => {
    const s = section.current;
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-panel]");
    if (!s || !el || !e.target.matches(":focus-visible") || s.offsetHeight < window.innerHeight * 2 || window.innerWidth < 1024) return;
    const p = Math.min(1, Math.max(0, (el.offsetLeft - (window.innerWidth - el.offsetWidth) / 2) / distance()));
    window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY + p * (s.offsetHeight - window.innerHeight) });
  };

  return (
    <section ref={section} data-film="collections" className="theme-ink relative film:lg:h-[330vh]" aria-labelledby="collections-h">
      <div className="overflow-clip py-24 film:lg:sticky film:lg:top-0 film:lg:h-screen film:lg:py-0">
        <div
          ref={track}
          onFocus={onFocus}
          className="flex flex-col gap-16 px-5 max-lg:landscape:grid max-lg:landscape:grid-cols-3 max-lg:landscape:gap-x-6 max-lg:landscape:gap-y-10 sm:px-8 lg:flex-row lg:flex-wrap lg:gap-10 lg:px-12 film:lg:h-full film:lg:w-max film:lg:flex-nowrap film:lg:gap-[5vw] film:lg:pb-[5vh] film:lg:pt-[calc(var(--header-h)+3vh)]"
        >
          <div className="flex flex-col justify-end max-lg:landscape:col-span-full lg:w-[34vw] film:lg:pb-[4vh]">
            <Masked id="collections-h" className="t-1" lines={["Five rooms,", "one house"]} />
            <p className="lede mt-6 max-w-sm">Walk through the collections. Each one opens onto every piece we show online.</p>
          </div>
          {categories.map((c, i) => {
            const n = counts[c.id];
            return (
              <Link key={c.id} href={c.href} data-panel className={`group block shrink-0 portrait:even:ml-[14vw] sm:portrait:even:ml-[22vw] lg:portrait:even:ml-0 ${HANG[i]}`}>
                <Tilt className="aspect-[4/5] lg:aspect-auto lg:h-[var(--h)]">
                  <div data-vt data-wipe className="relative h-full overflow-hidden">
                    <div className="h-full">
                      <div data-drift className="-mx-[8%] h-full">
                        <Photo
                          image={productBySlug(c.cover)!.images[0]}
                          sizes="(min-width: 1024px) 60vh, 90vw"
                          className="!aspect-auto h-full"
                          imgClassName="crop-foot"
                        />
                      </div>
                    </div>
                  </div>
                </Tilt>
                <div className="mt-5 flex items-baseline justify-between gap-6">
                  <h3 className="display t-2 transition-transform duration-500 ease-out fine:group-hover:translate-x-3">{c.short}</h3>
                  <span className="note shrink-0">{n} pieces</span>
                </div>
              </Link>
            );
          })}
          <Link href="/collections/" data-panel className="group flex flex-col justify-end lg:w-[25vw] film:lg:pb-[4vh]">
            <span className="display t-2">All of it, in one place</span>
            <span className="mt-5"><span className="link">See all {counts.all} pieces</span></span>
          </Link>
        </div>
        <div aria-hidden className="absolute inset-x-12 bottom-6 hidden h-px bg-fg/15 film:lg:block">
          <div data-bar className="h-full origin-left bg-fg/80" />
        </div>
      </div>
    </section>
  );
}
