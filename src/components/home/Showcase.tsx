"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import Masked from "@/components/Masked";
import Photo from "@/components/Photo";
import type { Handle } from "@/components/three/ShowcaseScene";
import { curatedBySlug as productBySlug } from "@/data/curated";
import { formatLKR } from "@/data/model";
import { useFilm } from "@/lib/film";
import { useCan3D, useNear } from "@/lib/hooks";

const ShowcaseScene = dynamic(() => import("@/components/three/ShowcaseScene"), { ssr: false, loading: () => null });

const acts = [
  {
    slug: "ring-01",
    lines: ["A single", "stone"],
    text: "Lab-grown, round brilliant, 1.00 carat. Colour E, clarity VVS1, held in 18kt white gold that crosses over itself.",
    href: "/collections/diamond/",
    more: "Diamond collection",
  },
  {
    slug: "gimikki-7",
    lines: ["A small", "bell"],
    text: "Gimikki in 22kt gold: a flower at the ear, a bell beneath it, and a fringe of beads that never quite keeps still.",
    href: "/collections/baby-kids/",
    more: "Baby & kids collection",
  },
  {
    slug: "ring-couple-bands-24",
    lines: ["Two of", "a kind"],
    text: "Wedding bands made as a pair, in 22kt (916) yellow gold, with stones set flush so nothing catches.",
    href: "/collections/bridal/",
    more: "Bridal collection",
  },
];

/** Three catalogue pieces modelled in 3D. Drag to turn, buttons or keys to zoom, scroll for the next. */
export default function Showcase() {
  const { can, compact } = useCan3D();
  return can === false ? <ShowcaseStill /> : <ShowcaseFilm can={!!can} compact={compact} />;
}

function Info({ slug, text, href, more }: (typeof acts)[number]) {
  const p = productBySlug(slug)!;
  return (
    <>
      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-fg/80 max-lg:landscape:mt-2 max-lg:landscape:text-[13px] lg:mt-7 lg:text-[17px]">{text}</p>
      <Link href={`/jewellery/${slug}/`} className="group mt-5 flex max-w-md items-center gap-4 border-t border-fg/20 pt-5 lg:mt-9 lg:gap-5">
        <span data-vt className="block w-[68px] shrink-0 overflow-hidden lg:w-[92px]">
          <Photo image={p.images[0]} sizes="92px" />
        </span>
        <span className="min-w-0">
          <span className="block font-display text-lg leading-tight lg:text-xl">{p.title}</span>
          <span className="note mt-1 block">{formatLKR(p.price)}</span>
          <span className="link-u mt-1 inline-block text-[13px]">See the real piece</span>
        </span>
      </Link>
      <Link href={href} className="link-u mt-5 hidden text-[15px] text-fg/75 lg:inline-block">{more}</Link>
    </>
  );
}

function ShowcaseFilm({ can, compact }: { can: boolean; compact: boolean }) {
  const section = useRef<HTMLElement>(null);
  const drive = useRef<Handle>({ p: 0, x: 0, y: 0, turn: 0, tilt: 0, spin: 0, held: false, zoom: 1 });
  const last = useRef<{ id: number; x: number; y: number; t: number } | null>(null);
  const { near, onScreen } = useNear(section, "220%");
  const [held, setHeld] = useState(false);

  useFilm(
    section,
    ({ tl, q }) => {
      const n = acts.length;
      acts.forEach((_, i) => {
        const lines = q(`[data-act="${i}"] .mask-line > span`), body = q(`[data-act="${i}"] [data-body]`), act = q(`[data-act="${i}"]`);
        const from = i / n, to = (i + 1) / n;
        if (i > 0) {
          tl.set(act, { visibility: "visible" }, from + 0.01)
            .fromTo(lines, { yPercent: 115 }, { yPercent: 0, duration: 0.05, stagger: 0.012, ease: "power3.out" }, from + 0.015)
            .fromTo(body, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.05, ease: "power2.out" }, from + 0.04);
        }
        if (i < n - 1) {
          tl.to(lines, { yPercent: -115, duration: 0.04, stagger: 0.008, ease: "power2.in" }, to - 0.06)
            .to(body, { opacity: 0, y: -20, duration: 0.035 }, to - 0.055)
            .set(act, { visibility: "hidden" }, to - 0.005);
        }
      });
      tl.set({}, {}, 1);
    },
    { onProgress: (p) => (drive.current.p = p) }
  );

  const zoom = useCallback((f: number) => (drive.current.zoom = Math.min(1.9, Math.max(0.85, drive.current.zoom * f))), []);
  const end = (e: React.PointerEvent) => {
    if (last.current?.id !== e.pointerId) return;
    if (performance.now() - last.current.t > 90) drive.current.spin = 0; // held still before letting go
    last.current = null;
    drive.current.held = false;
    setHeld(false);
  };

  return (
    <section ref={section} data-film="showcase" className="theme-ink relative h-[330svh] lg:h-[430vh]" aria-label="Three pieces in 3D">
      <div className="sticky top-0 h-[100svh] overflow-clip">
        <div
          role="group"
          tabIndex={0}
          aria-label="3D view. Drag, or use the arrow keys, to turn the piece."
          className={`absolute inset-0 touch-pan-y select-none focus-visible:outline-offset-[-6px] ${held ? "cursor-grabbing" : "cursor-grab"}`}
          onPointerDown={(e) => {
            if (last.current || (e.pointerType === "mouse" && e.button !== 0)) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            last.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
            Object.assign(drive.current, { held: true, spin: 0 });
            setHeld(true);
          }}
          onPointerMove={(e) => {
            const d = drive.current, l = last.current;
            if (e.pointerType === "mouse") {
              d.x = (e.clientX / window.innerWidth) * 2 - 1;
              d.y = 1 - (e.clientY / window.innerHeight) * 2;
            }
            if (!l || l.id !== e.pointerId) return;
            const now = performance.now(), dx = e.clientX - l.x, dy = e.clientY - l.y;
            d.turn += dx * 0.009;
            d.tilt = Math.min(0.9, Math.max(-0.7, d.tilt + (e.pointerType === "mouse" ? dy * 0.006 : 0)));
            const v = (dx * 0.009) / Math.max(0.008, (now - l.t) / 1000);
            d.spin = Math.min(6, Math.max(-6, d.spin * 0.6 + v * 0.4));
            Object.assign(l, { x: e.clientX, y: e.clientY, t: now });
          }}
          onPointerUp={end}
          onPointerCancel={end}
          onKeyDown={(e) => {
            const d = drive.current;
            if (e.key === "ArrowLeft") d.turn -= 0.3;
            else if (e.key === "ArrowRight") d.turn += 0.3;
            else if (e.key === "+" || e.key === "=") zoom(1.2);
            else if (e.key === "-") zoom(1 / 1.2);
          }}
        >
          {can && near && <ShowcaseScene drive={drive} active={onScreen} compact={compact} />}
        </div>

        <div className="shell pointer-events-none relative flex h-full flex-col justify-end pb-7 lg:justify-center lg:pb-0 lg:pt-[var(--header-h)]">
          <div className="relative max-lg:landscape:w-[44vw] lg:w-[38vw] lg:max-w-[560px]">
            {acts.map((a, i) => (
              <div key={a.slug} data-act={i} className={i ? "invisible absolute inset-x-0 bottom-0 lg:bottom-auto lg:top-0" : ""}>
                <h2 className="display text-[clamp(2.7rem,6.4vw,6.4rem)] max-lg:landscape:text-[2.1rem]">
                  {a.lines.map((l) => (
                    <span key={l} className="mask-line">
                      <span>{l}</span>{" "}
                    </span>
                  ))}
                </h2>
                <div data-body className="[&_a]:pointer-events-auto">
                  <Info {...a} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute right-5 top-[calc(var(--header-h)+12px)] flex items-center gap-4 sm:right-8 lg:bottom-9 lg:right-12 lg:top-auto">
          <p className="note hidden max-w-[34ch] text-right sm:block max-lg:landscape:hidden">3D studies made for this site. The photograph shows the real piece.</p>
          <div className="flex">
            <button type="button" aria-label="Zoom out" onClick={() => zoom(1 / 1.25)} className="press grid h-12 w-12 place-items-center border border-fg/25 bg-bg/40 text-xl fine:hover:border-fg">−</button>
            <button type="button" aria-label="Zoom in" onClick={() => zoom(1.25)} className="press -ml-px grid h-12 w-12 place-items-center border border-fg/25 bg-bg/40 text-xl fine:hover:border-fg">+</button>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Without live 3D: the same three pieces, told with their photographs. */
function ShowcaseStill() {
  return (
    <section className="theme-ink py-24 lg:py-36" aria-label="Three pieces up close">
      <div className="shell space-y-24 lg:space-y-36">
        {acts.map((a, i) => (
          <div key={a.slug} className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-20 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <Photo image={productBySlug(a.slug)!.images[0]} sizes="(min-width: 1024px) 45vw, 92vw" />
            <div>
              <Masked className="t-1" lines={a.lines} />
              <Info {...a} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
