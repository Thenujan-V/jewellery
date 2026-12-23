"use client";
import { MotionConfig, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import Photo from "@/components/Photo";
import { IconExpand } from "@/components/icons";
import Lightbox from "@/components/product/Lightbox";
import type { ModelSlug } from "@/components/three/models";
import type { Spin } from "@/components/three/TurntableScene";
import type { ProductImage } from "@/data/model";
import { useCan3D, useFinePointer, useNear } from "@/lib/hooks";

const TurntableScene = dynamic(() => import("@/components/three/TurntableScene"), { ssr: false, loading: () => null });

type View = { kind: "photo" } | { kind: "crop"; s: number; n: number } | { kind: "3d" };

/**
 * "Up close" views cut from the one photograph. Only as many as its resolution can carry without
 * going soft: two from a full-size photo, one from a medium one, none from a small one.
 */
function cropsFor(image: ProductImage): View[] {
  const scales = image.w >= 900 ? [1.6, 2.2] : image.w >= 600 ? [1.5] : [];
  return scales.map((s, i) => ({ kind: "crop", s, n: i + 1 }));
}

/** Offset (in % of the frame) that brings the focus to the centre at scale s without showing an edge. */
function framing(s: number, f: { x: number; y: number }) {
  const room = (s - 1) * 50;
  const clamp = (v: number) => Math.max(-room, Math.min(room, v));
  return { x: `${clamp((0.5 - f.x) * s * 100)}%`, y: `${clamp((0.5 - f.y) * s * 100)}%` };
}

const EASE = [0.77, 0, 0.175, 1] as const;

/**
 * The piece on show: its photograph, details cut from it (the camera moves in on the same image),
 * and, for pieces with a 3D study, a turntable that can be turned by hand. The full-screen
 * viewer opens from the photograph and the details.
 */
export default function PieceStage({ image, title, model }: { image: ProductImage; title: string; model?: ModelSlug }) {
  const fine = useFinePointer();
  const { can } = useCan3D();
  const views: View[] = [{ kind: "photo" }, ...cropsFor(image), ...(model && can ? [{ kind: "3d" } as View] : [])];
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const view = views[Math.min(index, views.length - 1)];
  const focus = image.focus ?? { x: 0.5, y: 0.42 }; // the shop's logo sits at the foot of every photo
  const s = view.kind === "crop" ? view.s : 1;
  const at = framing(s, focus);
  const is3d = view.kind === "3d";

  const label = (v: View) => (v.kind === "photo" ? "Photograph" : v.kind === "crop" ? `Up close, detail ${v.n}` : "Turn in 3D");
  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + views.length) % views.length;
    setIndex(next);
    tabs.current?.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="lg:w-[min(100%,calc(100vh-var(--header-h)-230px))] lg:min-w-[400px]">
        <div data-vt-target className="relative aspect-square overflow-hidden bg-velvet" id="piece-view" {...(views.length > 1 ? { role: "tabpanel", "aria-label": label(view) } : {})}>
          <motion.div className="absolute inset-0" initial={false} animate={{ scale: s, x: at.x, y: at.y, opacity: is3d ? 0 : 1 }} transition={{ duration: 0.95, ease: EASE }}>
            <button
              type="button"
              tabIndex={is3d ? -1 : 0}
              className="group relative block h-full w-full cursor-zoom-in overflow-hidden focus-visible:outline-offset-[-6px]"
              aria-label={`Open ${title} photo full screen`}
              onClick={() => setOpen(true)}
              onPointerMove={(e) => {
                if (!fine || view.kind !== "photo") return;
                const r = e.currentTarget.getBoundingClientRect();
                setLens({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              }}
              onPointerLeave={() => setLens(null)}
            >
              <Photo image={image} priority sizes="(min-width: 1024px) 56vw, 100vw" className="!aspect-auto h-full" />
              {/* magnified layer: the same photo scaled from the pointer position */}
              {fine && view.kind === "photo" && (
                <div aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-200" style={{ opacity: lens ? 1 : 0 }}>
                  <div className="absolute inset-0" style={{ transform: "scale(2.2)", transformOrigin: lens ? `${lens.x}% ${lens.y}%` : "50% 50%" }}>
                    <Photo image={image} sizes="100vw" className="!aspect-auto h-full" />
                  </div>
                </div>
              )}
            </button>
          </motion.div>

          {is3d && model && <ModelView slug={model} />}

          {!is3d && (
            <button type="button" onClick={() => setOpen(true)} className="press absolute right-4 top-4 grid h-12 w-12 place-items-center bg-ink/70 text-ivory fine:hover:bg-ink" aria-label="View full screen">
              <IconExpand className="h-5 w-5" />
            </button>
          )}
          {view.kind === "crop" && (
            <p className="pointer-events-none absolute left-4 top-4 bg-ink/70 px-3 py-1.5 text-[13px] text-ivory">Detail of the photograph</p>
          )}
        </div>

        {views.length > 1 && (
          <div ref={tabs} className="mt-4 flex gap-3 px-5 sm:px-0" role="tablist" aria-label="Views" onKeyDown={onTabKey}>
            {views.map((v, i) => {
              const on = i === index;
              const f = v.kind === "crop" ? framing(v.s, focus) : null;
              return (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="piece-view"
                  tabIndex={on ? 0 : -1}
                  aria-label={label(v)}
                  onClick={() => setIndex(i)}
                  className={`press relative aspect-square w-[72px] overflow-hidden border transition-opacity sm:w-20 ${on ? "border-fg" : "border-fg/10 opacity-60 fine:hover:opacity-100"}`}
                >
                  {v.kind === "3d" ? (
                    <span className="grid h-full w-full place-items-center bg-raise font-display text-xl">3D</span>
                  ) : (
                    <span className="absolute inset-0" style={f ? { transform: `translate(${f.x}, ${f.y}) scale(${(v as { s: number }).s})` } : undefined}>
                      <Photo image={image} sizes="80px" className="!aspect-auto h-full" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <p className="note mt-3 px-5 sm:px-0" aria-live="polite">
          {view.kind === "photo"
            ? fine
              ? "Hover to magnify, click for full screen"
              : "Tap to view full screen"
            : view.kind === "crop"
              ? "Up close: a detail of the same photograph."
              : "3D study made for this site. The photograph shows the real piece. Drag to turn."}
        </p>

        <Lightbox images={[image]} index={0} open={open} onClose={() => setOpen(false)} onIndex={() => {}} title={title} />
      </div>
    </MotionConfig>
  );
}

/** The 3D study on a turntable: drag (or arrow keys) to turn, buttons or +/− to zoom. Loaded on first use. */
function ModelView({ slug }: { slug: ModelSlug }) {
  const box = useRef<HTMLDivElement>(null);
  const spin = useRef<Spin>({ turn: 0, tilt: 0, spin: 0, held: false, zoom: 1 });
  const last = useRef<{ id: number; x: number; y: number; t: number } | null>(null);
  const [held, setHeld] = useState(false);
  const [ready, setReady] = useState(false);
  const { onScreen } = useNear(box, "0%");
  const zoom = useCallback((f: number) => (spin.current.zoom = Math.min(1.9, Math.max(0.8, spin.current.zoom * f))), []);
  const end = (e: React.PointerEvent) => {
    if (last.current?.id !== e.pointerId) return;
    if (performance.now() - last.current.t > 90) spin.current.spin = 0; // held still before letting go
    last.current = null;
    spin.current.held = false;
    setHeld(false);
  };

  return (
    <div ref={box} className="absolute inset-0 bg-[#15120e]">
      {!ready && <p className="note absolute inset-0 grid place-items-center">Preparing the 3D study…</p>}
      <TurntableScene slug={slug} spin={spin} active={onScreen} onShown={() => setReady(true)} />
      <div
        role="group"
        tabIndex={0}
        aria-label="3D view. Drag, or use the arrow keys, to turn the piece."
        className={`absolute inset-0 touch-pan-y select-none focus-visible:outline-offset-[-6px] ${held ? "cursor-grabbing" : "cursor-grab"}`}
        onPointerDown={(e) => {
          if (last.current || (e.pointerType === "mouse" && e.button !== 0)) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          last.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
          Object.assign(spin.current, { held: true, spin: 0 });
          setHeld(true);
        }}
        onPointerMove={(e) => {
          const d = spin.current, l = last.current;
          if (!l || l.id !== e.pointerId) return;
          const now = performance.now(), dx = e.clientX - l.x, dy = e.clientY - l.y;
          d.turn += dx * 0.01;
          d.tilt = Math.min(0.9, Math.max(-0.7, d.tilt + (e.pointerType === "mouse" ? dy * 0.006 : 0)));
          const v = (dx * 0.01) / Math.max(0.008, (now - l.t) / 1000);
          d.spin = Math.min(6, Math.max(-6, d.spin * 0.6 + v * 0.4));
          Object.assign(l, { x: e.clientX, y: e.clientY, t: now });
        }}
        onPointerUp={end}
        onPointerCancel={end}
        onKeyDown={(e) => {
          const d = spin.current;
          if (e.key === "ArrowLeft") d.turn -= 0.3;
          else if (e.key === "ArrowRight") d.turn += 0.3;
          else if (e.key === "ArrowUp") d.tilt = Math.max(-0.7, d.tilt - 0.15);
          else if (e.key === "ArrowDown") d.tilt = Math.min(0.9, d.tilt + 0.15);
          else if (e.key === "+" || e.key === "=") zoom(1.2);
          else if (e.key === "-") zoom(1 / 1.2);
          else return;
          e.preventDefault();
        }}
      />
      <div className="absolute bottom-4 right-4 flex">
        <button type="button" aria-label="Zoom out" onClick={() => zoom(1 / 1.25)} className="press grid h-12 w-12 place-items-center border border-fg/25 bg-bg/50 text-xl fine:hover:border-fg">−</button>
        <button type="button" aria-label="Zoom in" onClick={() => zoom(1.25)} className="press -ml-px grid h-12 w-12 place-items-center border border-fg/25 bg-bg/50 text-xl fine:hover:border-fg">+</button>
      </div>
    </div>
  );
}
