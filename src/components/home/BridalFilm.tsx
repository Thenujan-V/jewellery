"use client";
import Link from "next/link";
import { useRef } from "react";
import Photo from "@/components/Photo";
import { curatedBySlug as productBySlug } from "@/data/curated";
import { formatLKR } from "@/data/model";
import { useFilm } from "@/lib/film";

const [B, A, C] = ["necklace-33", "necklace-34", "bridal-necklace-21"].map((s) => productBySlug(s)!);

/**
 * A necklace fills the dark screen and a pool of light opens over it; the title passes; then
 * the photograph draws back to its place in the row as two more pieces arrive beside it.
 * The row is the real layout. The film only moves the pieces into it, so without motion the
 * section is simply that row.
 */
export default function BridalFilm() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useFilm(section, ({ tl, q }) => {
    const hero = q("[data-lead]")[0] as HTMLElement, slot = hero.parentElement!;
    // where the lead photograph must sit to fill the stage, measured from its resting place
    const full = () => {
      const s = stage.current!.getBoundingClientRect(), r = slot.getBoundingClientRect();
      const wide = s.width > s.height; // title beside the necklace, or beneath it
      return {
        x: s.left + s.width * (wide ? 0.69 : 0.5) - (r.left + r.width / 2),
        y: s.top + s.height * (wide ? 0.52 : 0.4) - (r.top + r.height / 2),
        k: (wide ? Math.max(s.height, s.width * 0.6) : Math.max(s.width, s.height * 0.62)) / r.width,
      };
    };
    const move = { x: () => full().x, y: () => full().y };
    tl.fromTo(hero, { ...move, scale: () => full().k * 1.16 }, { ...move, scale: () => full().k, duration: 0.46 }, 0)
      .fromTo(q("[data-veil]"), { scale: 0.24 }, { scale: 0.62, duration: 0.36, ease: "power1.inOut" }, 0)
      .to(q("[data-veil]"), { opacity: 0, duration: 0.12 }, 0.43)
      .fromTo(q("[data-title] .mask-line > span"), { yPercent: 118 }, { yPercent: 0, duration: 0.12, ease: "power3.out" }, 0.16)
      .to(q("[data-title] .mask-line > span"), { yPercent: -118, duration: 0.09, ease: "power2.in" }, 0.41)
      .to(hero, { x: 0, y: 0, scale: 1, duration: 0.24, ease: "power2.inOut" }, 0.46)
      .fromTo(q("[data-side=l]"), { x: () => -window.innerWidth * 0.62 }, { x: 0, duration: 0.2, ease: "power2.out" }, 0.53)
      .fromTo(q("[data-side=r]"), { x: () => window.innerWidth * 0.62 }, { x: 0, duration: 0.2, ease: "power2.out" }, 0.55)
      .fromTo(q("[data-caption]"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.06, stagger: 0.02 }, 0.7)
      .fromTo(q("[data-foot]"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.08, ease: "power2.out" }, 0.76)
      .set({}, {}, 1);
  });

  return (
    <section ref={section} data-film="bridal" className="theme-ink relative film:h-[360svh] film:lg:h-[440vh]" aria-labelledby="bridal-h">
      <div ref={stage} className="overflow-clip py-20 film:sticky film:top-0 film:h-[100svh] film:py-0">
        <h2
          id="bridal-h"
          data-title
          className="display shell mb-10 text-[clamp(5rem,29vw,12rem)] max-lg:landscape:text-[15.5vw] lg:text-[clamp(8rem,15.5vw,18rem)] !leading-[0.9] film:pointer-events-none film:absolute film:inset-0 film:z-30 film:mb-0 film:flex film:max-w-none film:items-end film:pb-[9svh] film:max-lg:landscape:items-center film:max-lg:landscape:pb-0 film:lg:items-center film:lg:pb-0"
        >
          <span className="mask-line">
            <span>Bridal</span>
          </span>
        </h2>
        <div
          data-veil
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[40%] z-20 hidden h-[900svh] w-[900svh] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(11,10,8,0)_0%,rgba(11,10,8,0.08)_9%,rgba(11,10,8,0.82)_16%,#0b0a08_20%)] film:block max-lg:landscape:left-[69%] max-lg:landscape:top-[52%] lg:left-[69%] lg:top-[52%] lg:h-[900vh] lg:w-[900vh]"
        />
        <div className="shell flex h-full flex-col gap-8 max-lg:landscape:gap-3 film:justify-center film:pb-5 film:pt-[var(--header-h)] film:lg:gap-[5vh] film:lg:pb-0">
          <div className="grid grid-cols-2 items-end gap-x-4 gap-y-5 max-lg:landscape:grid-cols-[1fr_auto_1fr] lg:grid-cols-[1fr_auto_1fr] lg:gap-x-8">
            <Piece p={B} side="l" />
            <Piece p={A} lead />
            <Piece p={C} side="r" />
          </div>
          <div data-foot className="flex flex-col gap-5 border-t border-fg/20 pt-5 max-lg:landscape:flex-row max-lg:landscape:items-center max-lg:landscape:justify-between max-lg:landscape:pt-3 lg:flex-row lg:items-center lg:justify-between lg:pt-7">
            <p className="display t-3 max-w-xl">For the day itself, and every anniversary after.</p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href="/collections/bridal/" className="btn-solid">View the bridal collection</Link>
              <Link href="/customize/" className="link-u text-[15px] max-sm:hidden max-lg:landscape:hidden">Plan a custom piece</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Piece({ p, lead, side }: { p: typeof A; lead?: boolean; side?: "l" | "r" }) {
  return (
  <Link
    href={`/jewellery/${p.slug}/`}
    data-side={side}
    className={`group relative block ${
      lead
        ? "z-10 col-span-2 mx-auto max-lg:portrait:order-first w-[min(64vw,31svh)] max-lg:landscape:col-span-1 max-lg:landscape:w-[36svh] lg:col-span-1 lg:mx-0 lg:w-[min(52vh,34vw)]"
        : "w-full max-w-[min(44vw,21svh)] max-lg:landscape:max-w-[31svh] lg:w-[min(40vh,24vw)] lg:max-w-none"
    } ${side === "l" ? "justify-self-end lg:justify-self-start" : ""} ${side === "r" ? "lg:justify-self-end" : ""}`}
  >
    <div>
      <div data-lead={lead || undefined} data-vt className="overflow-hidden">
        <Photo image={p.images[0]} sizes={lead ? "100vw" : "(min-width: 1024px) 26vw, 46vw"} imgClassName="crop-foot" />
      </div>
    </div>
    <div data-caption className="mt-3 max-lg:landscape:mt-1.5 lg:mt-4">
      <h3 className="font-display text-[15px] leading-tight max-lg:landscape:!text-[13px] sm:text-lg lg:text-xl">{p.title}</h3>
      <p className="note mt-0.5">{formatLKR(p.price)}</p>
    </div>
  </Link>
);
}
