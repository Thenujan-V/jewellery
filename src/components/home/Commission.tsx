"use client";
import Link from "next/link";
import { useRef } from "react";
import Masked from "@/components/Masked";
import { useFilm } from "@/lib/film";

const polar = (r: number, deg: number) => [200 + r * Math.cos((deg * Math.PI) / 180), 190 + r * Math.sin((deg * Math.PI) / 180)].map((n) => n.toFixed(1)).join(" ");
const petal = (a: number, r0: number, r1: number, w: number) => `M${polar(r0, a)} Q${polar((r0 + r1) / 2, a - w)} ${polar(r1, a)} Q${polar((r0 + r1) / 2, a + w)} ${polar(r0, a)}`;
const ring = (r: number) => `M${polar(r, -90)} A${r} ${r} 0 1 1 ${polar(r, 90)} A${r} ${r} 0 1 1 ${polar(r, -90)}`;
const around = (n: number, f: (a: number) => string, from = -90) => Array.from({ length: n }, (_, i) => f(from + (i * 360) / n));

// a pendant drawing: setting-out lines first, then outline, petals, stones and drops
const guides = ["M200 8 V470", "M28 190 H372", ring(150)];
const strokes = [
  ring(34),
  ring(48),
  ...around(8, (a) => petal(a, 50, 104, 20)),
  ...around(8, (a) => petal(a, 62, 128, 11), -67.5),
  ring(136),
  ...around(16, (a) => { const [x, y] = polar(143, a).split(" ").map(Number); return `M${x - 5} ${y} a5 5 0 1 1 10 0 a5 5 0 1 1 -10 0`; }),
  "M188 40 C188 18 212 18 212 40",
  ...[-62, 0, 62].map((x) => { const l = x ? 30 : 48, y = x ? 318 : 334; return `M${200 + x} ${y} v${l} c-16 22 -16 42 0 42 c16 0 16 -20 0 -42`; }),
];

/** Custom orders. The drawing is made by scrolling, line by line, the way a commission starts. */
export default function Commission() {
  const section = useRef<HTMLElement>(null);
  useFilm(
    section,
    ({ tl, q }) => {
      tl.fromTo(q("[data-guide]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.14, stagger: 0.03 }, 0.08)
        .fromTo(q("[data-line]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.09, stagger: 0.0058 }, 0.15);
    },
    { pinned: false, scrub: 0.5 }
  );
  return (
    <section ref={section} data-film="commission" className="theme-ink !bg-velvet py-24 lg:py-40" aria-labelledby="commission-h">
      <div className="shell grid items-center gap-14 lg:grid-cols-[1.25fr_1fr] lg:gap-[6vw]">
        <div>
          <Masked id="commission-h" className="t-1" lines={["Something", "particular", "in mind?"]} />
          <p className="lede mt-8 max-w-lg !text-fg/85">
            Bring a sketch, a photograph or a family piece. Tell us what you’d like made and we’ll take it from there with you, by WhatsApp, phone, email or in the
            showroom.
          </p>
          <Link href="/customize/" className="btn-solid mt-10">Start a custom enquiry</Link>
        </div>
        <svg aria-hidden viewBox="0 0 400 480" fill="none" strokeWidth="1.1" className="mx-auto w-full max-w-[300px] text-champagne lg:max-w-[460px]">
          {guides.map((d) => <path key={d} data-guide d={d} pathLength={1} strokeDasharray="1" stroke="currentColor" strokeOpacity=".3" strokeWidth=".7" />)}
          {strokes.map((d) => <path key={d} data-line d={d} pathLength={1} strokeDasharray="1" stroke="currentColor" />)}
        </svg>
      </div>
    </section>
  );
}
