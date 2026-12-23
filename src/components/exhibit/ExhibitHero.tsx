"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import Breadcrumbs from "@/components/Breadcrumbs";
import Photo from "@/components/Photo";
import { IconArrow } from "@/components/icons";
import type { Drive } from "@/components/three/kit";
import { curatedBySlug } from "@/data/curated";
import type { JewelleryType } from "@/data/model";
import { useFilm } from "@/lib/film";
import { useCan3D, useNear } from "@/lib/hooks";
import { typeLabel } from "./GalleryCard";

const VitrineScene = dynamic(() => import("@/components/three/VitrineScene"), { ssr: false, loading: () => null });

// Kept in step with VitrineScene's ACTS_FROM / ACTS_TO; repeated here so the 3D code stays out of this bundle.
const FROM = 0.12, TO = 0.86;

/** The five rooms, in the vitrine's order. `still` is the catalogue photo used without live 3D. */
const ACTS: { type: JewelleryType; lines: string[]; text: string; still: string }[] = [
  { type: "Rings", lines: ["Rings,", "held close"], text: "Lab-grown diamond solitaires in white gold, everyday signets, and wedding bands made as a pair.", still: "ring-01" },
  { type: "Necklaces", lines: ["Necklaces", "for the day"], text: "Bridal collars set with stones, antique-finish heirlooms and fine mini necklaces in 22kt gold.", still: "necklace-34" },
  { type: "Earrings", lines: ["Earrings", "that move"], text: "Gimikki with their bells and bead fringes, diamond studs, and hoops that catch the light.", still: "gimikki-7" },
  { type: "Bangles & Bracelets", lines: ["Bangles &", "bracelets"], text: "Antique-finish bangles, adjustable baby bangles and stone-set link bracelets.", still: "bangle-40" },
  { type: "Pendants", lines: ["Pendants,", "worn near"], text: "Deities, peacocks and pear-cut stones: the largest room in the house.", still: "pathakkam-36" },
];

/** Choose a type in the gallery below and go there. */
function visit(type: JewelleryType) {
  window.dispatchEvent(new CustomEvent("nk:type", { detail: type }));
  const smooth = document.documentElement.classList.contains("motion-ok");
  document.getElementById("gallery")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
}

/**
 * Opening of the exhibition. The stage holds for a few screens while scroll turns a vitrine of
 * five pieces, one per room, each named as it comes forward; then an ivory floor rises into the
 * gallery. Without live 3D the same acts are told with photographs; without motion it is one
 * still screen with the five rooms as a row of photographs.
 */
export default function ExhibitHero({ total, counts }: { total: number; counts: Partial<Record<JewelleryType, number>> }) {
  const section = useRef<HTMLElement>(null);
  const drive = useRef<Drive>({ p: 0, x: 0, y: 0 });
  const { can, compact } = useCan3D();
  const { near, onScreen } = useNear(section);

  useEffect(() => {
    if (!can) return;
    const on = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      drive.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      drive.current.y = 1 - (e.clientY / window.innerHeight) * 2;
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, [can]);

  useFilm(
    section,
    ({ tl, q }) => {
      // 1. the title lifts away as the camera comes in
      tl.to(q("[data-open] h1 .mask-line > span"), { yPercent: -115, duration: 0.06, stagger: 0.012, ease: "power2.in" }, 0.03)
        .to(q("[data-open-body]"), { opacity: 0, y: -18, duration: 0.05 }, 0.03)
        .to(q("[data-crumbs]"), { opacity: 0, duration: 0.04 }, 0.03);
      // 2. one act per room, each rising out of its own line while its piece is forward
      const step = (TO - FROM) / ACTS.length;
      ACTS.forEach((_, i) => {
        const from = FROM + i * step, to = from + step;
        const act = q(`[data-act="${i}"]`), lines = q(`[data-act="${i}"] .mask-line > span`), body = q(`[data-act="${i}"] [data-body]`);
        tl.set(act, { visibility: "visible" }, from)
          .fromTo(lines, { yPercent: 115 }, { yPercent: 0, duration: 0.04, stagger: 0.01, ease: "power3.out" }, from + 0.006)
          .fromTo(body, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.04, ease: "power2.out" }, from + 0.024)
          .to(lines, { yPercent: -115, duration: 0.03, stagger: 0.008, ease: "power2.in" }, to - 0.04)
          .to(body, { opacity: 0, y: -16, duration: 0.03 }, to - 0.04)
          .set(act, { visibility: "hidden" }, to - 0.004)
          .fromTo(q(`[data-tick="${i}"]`), { scaleX: 0 }, { scaleX: 1, duration: step }, from)
          // photographs stand in for the vitrine where there is no live 3D
          .fromTo(q(`[data-still="${i}"]`), { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.05, ease: "power2.out" }, from)
          .to(q(`[data-still="${i}"]`), { opacity: 0, duration: 0.03 }, to - 0.03);
      });
      tl.fromTo(q("[data-rail]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, FROM - 0.02).to(q("[data-rail]"), { autoAlpha: 0, duration: 0.03 }, TO - 0.02);
      // 3. an ivory floor rises from the bottom edge: the gallery is next
      tl.fromTo(q("[data-handoff]"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.11, ease: "power2.inOut" }, 0.89);
      tl.set({}, {}, 1);
    },
    { onProgress: (p) => (drive.current.p = p) }
  );

  return (
    <section ref={section} data-film="exhibit" aria-labelledby="exhibit-h" className="theme-ink relative film:h-[340svh] film:lg:h-[440vh]">
      <div className="relative min-h-[100svh] overflow-hidden film:sticky film:top-0 film:h-[100svh] film:min-h-0">
        {/* the vitrine */}
        <div className="absolute inset-0 hidden film:block">{can && near && <VitrineScene drive={drive} active={onScreen} compact={compact} />}</div>

        {/* without live 3D: the five pieces' photographs, one per act */}
        {can === false && (
          <div aria-hidden className="absolute left-1/2 top-[calc(var(--header-h)+3svh)] hidden aspect-square w-[min(74vw,42svh)] -translate-x-1/2 film:block max-lg:landscape:left-auto max-lg:landscape:right-8 max-lg:landscape:top-1/2 max-lg:landscape:w-[min(42vw,62svh)] max-lg:landscape:translate-x-0 max-lg:landscape:-translate-y-1/2 lg:left-auto lg:right-[7vw] lg:top-1/2 lg:w-[min(40vw,66vh)] lg:translate-x-0 lg:-translate-y-1/2">
            {ACTS.map((a, i) => (
              <div key={a.type} data-still={i} className="absolute inset-0 overflow-hidden opacity-0">
                <Photo image={curatedBySlug(a.still)!.images[0]} sizes="(min-width: 1024px) 40vw, 74vw" className="!aspect-auto h-full" imgClassName="crop-foot" />
              </div>
            ))}
          </div>
        )}

        {/* keeps the words legible over whatever stands behind them */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-bg/90 via-bg/20 to-transparent film:block lg:bg-gradient-to-r lg:from-bg/90 lg:via-bg/55 lg:via-35%" />

        {/* opening title */}
        <div data-open className="shell relative flex min-h-[100svh] flex-col justify-between pb-10 pt-[calc(var(--header-h)+24px)] film:absolute film:inset-0 film:min-h-0 lg:pb-14">
          <div data-crumbs>
            <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Collections" }]} />
          </div>
          <div className="mt-16 film:mt-0">
            <h1 id="exhibit-h" className="display t-hero !text-[clamp(3.6rem,11vw,10.5rem)] !leading-[0.9]">
              <span className="mask-line nk-rise [--i:0]">
                <span>The</span>
              </span>{" "}
              <span className="mask-line nk-rise [--i:1] lg:pl-[0.9em]">
                <span>Exhibition</span>
              </span>
            </h1>
            <div data-open-body className="nk-rise mt-8 flex flex-col gap-5 [--i:2] sm:flex-row sm:items-end sm:justify-between">
              <p className="lede max-w-xl">
                {total} pieces in five rooms: rings, necklaces, earrings, bracelets and pendants, each in its original catalogue photograph.
              </p>
              <p className="note hidden items-center gap-3 film:flex">
                <span aria-hidden className="block h-px w-10 bg-fg/50" /> Scroll to turn the vitrine
              </p>
            </div>

            {/* without motion: the five rooms as one row of photographs */}
            <ul className="no-scrollbar -mx-5 mt-12 flex snap-x gap-4 overflow-x-auto px-5 film:hidden sm:mx-0 sm:grid sm:grid-cols-5 sm:px-0" aria-label="Rooms">
              {ACTS.map((a) => (
                <li key={a.type} className="w-[42vw] shrink-0 snap-start sm:w-auto">
                  <button type="button" onClick={() => visit(a.type)} className="press group block w-full text-left">
                    <span className="block overflow-hidden">
                      <Photo image={curatedBySlug(a.still)!.images[0]} sizes="(min-width: 640px) 20vw, 42vw" imgClassName="crop-foot" />
                    </span>
                    <span className="mt-3 flex items-baseline justify-between gap-3">
                      <span className="font-display text-xl">{typeLabel(a.type)}</span>
                      <span className="note">{counts[a.type]}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* the acts, spoken while each piece is forward; only part of the film */}
        <div className="shell pointer-events-none absolute inset-0 hidden film:block">
          <div className="relative h-full">
            {ACTS.map((a, i) => (
              <div
                key={a.type}
                data-act={i}
                className="invisible absolute inset-x-0 bottom-[11svh] max-lg:landscape:bottom-auto max-lg:landscape:top-1/2 max-lg:landscape:w-[46vw] max-lg:landscape:-translate-y-1/2 lg:bottom-auto lg:top-1/2 lg:w-[38vw] lg:max-w-[560px] lg:-translate-y-1/2"
              >
                <h2 className="display t-1 max-lg:landscape:!text-[2.4rem]">
                  {a.lines.map((l) => (
                    <span key={l} className="mask-line">
                      <span>{l}</span>{" "}
                    </span>
                  ))}
                </h2>
                <div data-body>
                  <p className="mt-4 max-w-md text-[15px] leading-relaxed text-fg/80 max-lg:landscape:mt-2 max-lg:landscape:text-[13px] lg:mt-7 lg:text-[17px]">{a.text}</p>
                  <button
                    type="button"
                    onClick={() => visit(a.type)}
                    className="press pointer-events-auto mt-5 inline-flex min-h-[48px] items-center gap-3 border-b border-fg/40 text-[15px] fine:hover:border-fg lg:mt-8"
                  >
                    See all {counts[a.type]} {typeLabel(a.type).toLowerCase()} <IconArrow className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* where you are in the vitrine */}
        <div data-rail aria-hidden className="invisible absolute inset-x-5 top-[calc(var(--header-h)+10px)] hidden gap-3 film:flex sm:inset-x-8 lg:inset-x-12 lg:bottom-8 lg:top-auto">
          {ACTS.map((a, i) => (
            <div key={a.type} className="flex-1">
              <div className="h-px bg-fg/20">
                <div data-tick={i} className="h-full origin-left scale-x-0 bg-fg/85" />
              </div>
              <p className="note mt-2 hidden lg:block">
                0{i + 1} {typeLabel(a.type)}
              </p>
            </div>
          ))}
        </div>

        <div data-handoff aria-hidden className="theme-ivory pointer-events-none absolute inset-0 hidden [clip-path:inset(100%_0_0_0)] film:block" />
      </div>
    </section>
  );
}
