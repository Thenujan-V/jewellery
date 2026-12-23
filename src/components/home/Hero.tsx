"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Photo from "@/components/Photo";
import type { Drive } from "@/components/three/kit";
import { curatedBySlug as productBySlug } from "@/data/curated";
import { shop } from "@/data/shop";
import { useFilm } from "@/lib/film";
import { useCan3D, useNear } from "@/lib/hooks";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false, loading: () => null });

/**
 * Opening film. The stage stays put for a few screens while scroll moves the camera from a
 * wide shot of the necklace to its centre stone, where an ivory iris opens into the next page
 * section. Without motion it is a single still screen.
 */
export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const drive = useRef<Drive>({ p: 0, x: 0, y: 0 });
  const { can, compact } = useCan3D();
  const { onScreen } = useNear(section);
  const [ready, setReady] = useState(false);
  const still = productBySlug("necklace-34")!;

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
    ({ tl, q, desktop }) => {
      const away = desktop ? 26 : 14;
      // 1. the name parts to let the camera through
      tl.to(q("[data-word=a]"), { xPercent: -away, opacity: 0, duration: 0.2 }, 0.02)
        .to(q("[data-word=b]"), { xPercent: away, opacity: 0, duration: 0.2 }, 0.02)
        .to(q("[data-poster]"), { opacity: 0, duration: 0.14 }, 0.04)
        .to(q("[data-foot]"), { yPercent: 30, autoAlpha: 0, duration: 0.12 }, 0.02);
      // 2 and 3. two passages, each rising out of its own line and leaving upwards
      const passage = (n: number, start: number, end: number) => {
        const lines = q(`[data-passage="${n}"] .mask-line > span`);
        const body = q(`[data-passage="${n}"] [data-body]`);
        tl.set(q(`[data-passage="${n}"]`), { visibility: "visible" }, start)
          .fromTo(lines, { yPercent: 115 }, { yPercent: 0, duration: 0.07, stagger: 0.014, ease: "power3.out" }, start)
          .fromTo(body, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.06, ease: "power2.out" }, start + 0.03)
          .to(lines, { yPercent: -115, duration: 0.05, stagger: 0.01, ease: "power2.in" }, end - 0.06)
          .to(body, { opacity: 0, y: -16, duration: 0.04 }, end - 0.06)
          .set(q(`[data-passage="${n}"]`), { visibility: "hidden" }, end + 0.02);
      };
      passage(1, 0.24, 0.48);
      passage(2, 0.54, 0.77);
      // 4. ivory opens from the stone
      tl.fromTo(q("[data-iris]"), { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(76% at 50% 50%)", duration: 0.13, ease: "power2.in" }, 0.87);
    },
    { onProgress: (p) => (drive.current.p = p) }
  );

  return (
    <section ref={section} data-film="hero" aria-label="Nithya Kalyani" className="theme-ink relative film:h-[300svh] film:lg:h-[380vh]">
      <div className="relative h-[100svh] min-h-[560px] overflow-hidden film:sticky film:top-0 film:min-h-0">
        {/* studio: a still of the scene's own first frame holds the stage until the live one has compiled */}
        {can !== false && (
          <picture data-poster aria-hidden className="absolute inset-0 hidden justify-center film:flex">
            <source media="(max-width: 1023.98px) and (orientation: portrait)" srcSet="/images/brand/hero-tall.webp" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/brand/hero-wide.webp" alt="" width={2560} height={1200} fetchPriority="high" className="h-full w-auto min-w-full max-w-none shrink-0 object-cover" />
          </picture>
        )}
        <div className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${ready ? "opacity-100" : "opacity-0"}`}>
          {can && <HeroScene drive={drive} active={onScreen} compact={compact} onReady={() => setReady(true)} />}
        </div>
        {can === false && (
          <div className="absolute left-1/2 top-[46%] w-[min(78vw,52vh)] -translate-x-1/2 -translate-y-1/2 overflow-hidden">
            <Photo image={still.images[0]} priority sizes="(min-width: 1024px) 40vw, 78vw" imgClassName="crop-foot" />
          </div>
        )}

        {/* title */}
        <h1 className="display t-hero pointer-events-none absolute inset-x-0 top-[calc(var(--header-h)+2vh)] flex flex-col items-center px-5 text-center max-lg:text-[clamp(3.6rem,19vw,8rem)] max-lg:leading-[0.9] max-lg:landscape:inset-y-0 max-lg:landscape:top-0 max-lg:landscape:flex-row max-lg:landscape:justify-between max-lg:landscape:text-[clamp(2.4rem,8.4vw,5.4rem)] lg:inset-y-0 lg:top-0 lg:flex-row lg:justify-between lg:px-12 lg:pb-[6vh]">
          <span data-word="a" className="nk-rise [--i:0]">Nithya</span>{" "}
          <span data-word="b" className="nk-rise [--i:1]">Kalyani</span>
        </h1>

        <div data-foot className="absolute inset-x-0 bottom-0">
          <div className="shell flex flex-col gap-6 pb-8 sm:flex-row sm:items-end sm:justify-between lg:pb-10">
            <p className="nk-rise max-w-[23rem] text-[15px] leading-relaxed text-fg/80 [--i:3] sm:text-base">
              Gold, gemstone, diamond and bridal jewellery from Galle Road, Wellawatta. Since {shop.since}.
            </p>
            <div className="nk-rise flex flex-wrap gap-x-8 gap-y-3 text-[15px] [--i:4]">
              <Link href="/collections/" className="link">Explore the collections</Link>
              <Link href="/contact/" className="link-u">Visit the showroom</Link>
            </div>
          </div>
        </div>

        {/* passages spoken over the close-ups; only part of the film */}
        <Passage n={1} side="left" lines={["Come", "closer."]}>
          Link after link, each one set with a stone and finished with a leaf of gold.
        </Passage>
        <Passage n={2} side="right" lines={["Let the light", "find it."]}>
          An original study in 3D, drawn from the temple and bridal necklaces in the showroom.
        </Passage>

        <div data-iris aria-hidden className="theme-ivory pointer-events-none absolute inset-0 hidden [clip-path:circle(0%_at_50%_50%)] film:block" />
      </div>
    </section>
  );
}

function Passage({ n, side, lines, children }: { n: number; side: "left" | "right"; lines: string[]; children: React.ReactNode }) {
  return (
    <div
      data-passage={n}
      className={`pointer-events-none invisible absolute inset-x-5 bottom-[9svh] hidden film:block sm:inset-x-8 lg:inset-x-auto lg:bottom-auto lg:top-1/2 lg:w-[36vw] lg:-translate-y-1/2 max-lg:landscape:inset-x-auto max-lg:landscape:w-[42vw] ${side === "left" ? "lg:left-12 max-lg:landscape:left-8" : "lg:right-12 max-lg:landscape:right-8"}`}
    >
      <p className="display t-1">
        {lines.map((l) => (
          <span key={l} className="mask-line">
            <span>{l}</span>
          </span>
        ))}
      </p>
      <p data-body className="lede mt-5 max-w-sm lg:mt-8">{children}</p>
    </div>
  );
}
