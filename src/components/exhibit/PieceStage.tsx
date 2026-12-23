"use client";
import { MotionConfig, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import Photo from "@/components/Photo";
import { IconExpand } from "@/components/icons";
import Lightbox from "@/components/product/Lightbox";
import SpinViewer from "@/components/product/SpinViewer";
import type { ModelSlug } from "@/components/three/models";
import type { Spin } from "@/components/three/TurntableScene";
import type { ProductImage, Turntable } from "@/data/model";
import { useCan3D, useFinePointer, useMedia, useNear } from "@/lib/hooks";
import { maxZoom } from "@/lib/measure";

const TurntableScene = dynamic(() => import("@/components/three/TurntableScene"), { ssr: false, loading: () => null });

type View = { kind: "photo" } | { kind: "crop"; s: number; n: number } | { kind: "spin" } | { kind: "3d" };

/** What the page's scroll story asks the stage to show; a viewer's own choice of view lasts until it changes. */
export type StoryView = "photo" | "crop";

/** Frame width assumed before it is measured: the desktop frame, so the first paint never offers more than a desktop can carry. */
const FIRST_GUESS = 780;

/**
 * "Up close" views cut from the one photograph: only those its resolution can carry without going
 * soft at the size the frame is actually shown (see maxZoom). None from a small photo.
 */
function cropsFor(image: ProductImage, cap: number): View[] {
  const scales = image.w >= 900 ? [1.6, 2.2] : image.w >= 600 ? [1.5] : [];
  return scales.filter((s) => s <= cap).map((s, i) => ({ kind: "crop", s, n: i + 1 }));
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
 * real 360° photographs when the showroom has them, and, for pieces with a 3D study, a turntable
 * that can be turned by hand. The full-screen viewer opens from the photograph and the details.
 *
 * On large screens the frame takes the whole column and at most the height of the window: on a
 * short window the square photograph is trimmed top and bottom (the full photo is one click away),
 * and the views and hint sit inside the frame. `story` lets the page's scroll story choose the view.
 */
export default function PieceStage({
  image,
  title,
  model,
  turntable,
  story,
}: {
  image: ProductImage;
  title: string;
  model?: ModelSlug;
  turntable?: Turntable;
  story?: StoryView;
}) {
  const fine = useFinePointer();
  const touch = useMedia("(hover: none), (pointer: coarse)");
  const { can } = useCan3D();
  const frame = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(FIRST_GUESS);
  const cap = maxZoom(image.w, shown);
  const crops = cropsFor(image, cap);
  const views: View[] = [
    { kind: "photo" },
    ...crops,
    ...(turntable ? [{ kind: "spin" } as View] : []),
    ...(model && can ? [{ kind: "3d" } as View] : []),
  ];
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const view = views[Math.min(index, views.length - 1)];
  const focus = image.focus ?? { x: 0.5, y: 0.42 }; // the shop's logo sits at the foot of every photo
  const s = view.kind === "crop" ? view.s : 1;
  const at = framing(s, focus);
  const live = view.kind === "3d" || view.kind === "spin"; // the photograph steps aside
  // the magnifier enlarges no further than the photo can carry, and not at all when that is barely more than the frame
  const lensScale = Math.min(2.2, cap);
  const magnify = fine && !touch && lensScale >= 1.2;

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setShown(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the scroll story moves the camera: in on the detail, back out to the whole piece
  const hasCrop = crops.length > 0;
  useEffect(() => {
    if (!story) return;
    setIndex(story === "crop" && hasCrop ? 1 : 0);
    setLens(null);
  }, [story, hasCrop]);

  const label = (v: View) =>
    v.kind === "photo" ? "Photograph" : v.kind === "crop" ? `Up close, detail ${v.n}` : v.kind === "spin" ? "Turn the real piece, 360°" : "Turn in 3D";
  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + views.length) % views.length;
    setIndex(next);
    tabs.current?.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus();
  };
  const close = useCallback(() => setOpen(false), []);

  const hint =
    view.kind === "photo"
      ? touch
        ? "Tap to zoom"
        : magnify
          ? "Hover to magnify, click for full screen"
          : "Click for full screen"
      : view.kind === "crop"
        ? "Up close: a detail of the same photograph."
        : view.kind === "spin"
          ? "360° photographs of the real piece. Drag to turn."
          : "3D study made for this site. The photograph shows the real piece. Drag to turn.";

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative">
        <div
          ref={frame}
          data-vt-target
          id="piece-view"
          className="relative aspect-square w-full overflow-hidden bg-velvet lg:max-h-[calc(100svh-var(--header-h)-36px)]"
          {...(views.length > 1 ? { role: "tabpanel", "aria-label": label(view) } : {})}
        >
          <motion.div className="absolute inset-0" initial={false} animate={{ scale: s, x: at.x, y: at.y, opacity: live ? 0 : 1 }} transition={{ duration: 0.8, ease: EASE }}>
            <button
              type="button"
              tabIndex={live ? -1 : 0}
              className="group relative block h-full w-full cursor-zoom-in overflow-hidden focus-visible:outline-offset-[-6px]"
              aria-label={`Open ${title} photo full screen`}
              onClick={() => setOpen(true)}
              onPointerMove={(e) => {
                if (!magnify || view.kind !== "photo") return;
                const r = e.currentTarget.getBoundingClientRect();
                setLens({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              }}
              onPointerLeave={() => setLens(null)}
            >
              <Photo image={image} priority sizes="(min-width: 1024px) 58vw, 100vw" className="!aspect-auto h-full" imgClassName="object-[50%_42%]" />
              {/* magnified layer: the same photo scaled from the pointer position */}
              {magnify && view.kind === "photo" && (
                <div aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-200" style={{ opacity: lens ? 1 : 0 }}>
                  <div className="absolute inset-0" style={{ transform: `scale(${lensScale})`, transformOrigin: lens ? `${lens.x}% ${lens.y}%` : "50% 50%" }}>
                    <Photo image={image} sizes="100vw" className="!aspect-auto h-full" imgClassName="object-[50%_42%]" />
                  </div>
                </div>
              )}
            </button>
          </motion.div>

          {view.kind === "spin" && turntable && <SpinViewer turntable={turntable} title={title} />}
          {view.kind === "3d" && model && <ModelView slug={model} />}

          {/* large screens: a soft shade at the foot so the views and hint read over any photograph */}
          {!live && <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-36 bg-gradient-to-t from-ink/75 to-transparent lg:block" />}

          {!live && (
            <button type="button" onClick={() => setOpen(true)} className="press absolute right-4 top-4 grid h-12 w-12 place-items-center bg-ink/70 text-ivory fine:hover:bg-ink" aria-label="View full screen">
              <IconExpand className="h-5 w-5" />
            </button>
          )}
        </div>

        {views.length > 1 && (
          <div ref={tabs} className="mt-4 flex gap-3 px-5 sm:px-0 lg:absolute lg:bottom-4 lg:left-4 lg:mt-0 lg:gap-2 lg:px-0" role="tablist" aria-label="Views" onKeyDown={onTabKey}>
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
                  className={`press relative aspect-square w-[72px] overflow-hidden border transition-opacity sm:w-20 lg:w-14 ${on ? "border-fg" : "border-fg/10 opacity-60 fine:hover:opacity-100 lg:border-fg/25"}`}
                >
                  {v.kind === "3d" || v.kind === "spin" ? (
                    <span className="grid h-full w-full place-items-center bg-raise font-display text-xl lg:text-base">{v.kind === "3d" ? "3D" : "360°"}</span>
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

        <p
          className={`note mt-3 px-5 sm:px-0 lg:pointer-events-none lg:absolute lg:mt-0 lg:max-w-[48%] lg:px-0 ${
            live ? "lg:left-4 lg:top-4 lg:bg-ink/70 lg:px-3 lg:py-1.5 lg:text-ivory" : "lg:bottom-5 lg:right-5 lg:text-right lg:text-ivory/85"
          }`}
          aria-live="polite"
        >
          {hint}
        </p>

        <Lightbox images={[image]} index={0} open={open} onClose={close} onIndex={() => {}} title={title} />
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
