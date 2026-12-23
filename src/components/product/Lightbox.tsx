"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconArrow, IconArrowLeft, IconX } from "@/components/icons";
import type { ProductImage } from "@/data/model";
import { useFocusTrap, useScrollLock } from "@/lib/hooks";
import { maxZoom } from "@/lib/measure";

const AVIF = process.env.NEXT_PUBLIC_AVIF !== "0";
const MIN = 1;
/** Never past what the photograph can carry at the size it is fitted to the screen (see maxZoom), and never past 4×. */
const CEILING = 4;

type View = { s: number; x: number; y: number };

/**
 * Full-screen photo viewer. Zoom with wheel, pinch, double-click/tap or the
 * buttons, up to what the photo's resolution allows; drag to pan when zoomed. Esc closes, ←/→ switch photos.
 * Rendered at the end of <body>: inside the sticky photo column the site header would cover it.
 */
export default function Lightbox({
  images,
  index,
  open,
  onClose,
  onIndex,
  title,
}: {
  images: ProductImage[];
  index: number;
  open: boolean;
  onClose: () => void;
  onIndex: (i: number) => void;
  title: string;
}) {
  const [view, setView] = useState<View>({ s: 1, x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [armed, setArmed] = useState(false); // load the large photo only once the viewer is first opened
  const dialog = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef<{ view: View; dist: number; cx: number; cy: number } | null>(null);
  const image = images[index];
  const [max, setMax] = useState(CEILING);
  const maxRef = useRef(CEILING);
  maxRef.current = max;

  useEffect(() => setMounted(true), []);
  useScrollLock(open);
  useFocusTrap(open, dialog);
  useEffect(() => {
    if (open) setArmed(true);
  }, [open]);

  // the photo is fitted as a square to the smaller side of the stage
  useEffect(() => {
    const el = stage.current;
    if (!el || !open || !image) return;
    const measure = () => setMax(Math.min(CEILING, maxZoom(image.w, Math.min(el.clientWidth, el.clientHeight, innerHeight - 140))));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, image]);

  const clamp = useCallback((v: View): View => {
    const el = stage.current;
    const s = Math.min(maxRef.current, Math.max(MIN, v.s));
    if (!el || s === 1) return { s, x: 0, y: 0 };
    const size = Math.min(el.clientWidth, el.clientHeight);
    const lim = ((s - 1) * size) / 2;
    return { s, x: Math.max(-lim, Math.min(lim, v.x)), y: Math.max(-lim, Math.min(lim, v.y)) };
  }, []);

  const zoomAt = useCallback(
    (factor: number, cx?: number, cy?: number) => {
      setView((v) => {
        const el = stage.current;
        const s = Math.min(maxRef.current, Math.max(MIN, v.s * factor));
        if (!el || cx === undefined || cy === undefined) return clamp({ ...v, s });
        const r = el.getBoundingClientRect();
        const ox = cx - (r.left + r.width / 2);
        const oy = cy - (r.top + r.height / 2);
        const k = s / v.s;
        return clamp({ s, x: ox - (ox - v.x) * k, y: oy - (oy - v.y) * k });
      });
    },
    [clamp]
  );

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => closeBtn.current?.focus());
    return () => cancelAnimationFrame(raf);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && images.length > 1) onIndex((index + 1) % images.length);
      else if (e.key === "ArrowLeft" && images.length > 1) onIndex((index - 1 + images.length) % images.length);
      else if (e.key === "+" || e.key === "=") zoomAt(1.5);
      else if (e.key === "-") zoomAt(1 / 1.5);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, images.length, onClose, onIndex, zoomAt]);

  useEffect(() => setView({ s: 1, x: 0, y: 0 }), [index, open]);

  // wheel zoom needs a non-passive listener
  useEffect(() => {
    const el = stage.current;
    if (!el || !open) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [open, zoomAt]);

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const [a, b] = pts;
    start.current = {
      view,
      dist: b ? Math.hypot(a.x - b.x, a.y - b.y) : 0,
      cx: b ? (a.x + b.x) / 2 : a.x,
      cy: b ? (a.y + b.y) / 2 : a.y,
    };
    setDragging(true);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !start.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const st = start.current;
    if (pts.length >= 2 && st.dist) {
      const [a, b] = pts;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const r = e.currentTarget.getBoundingClientRect();
      const midX = r.left + r.width / 2;
      const midY = r.top + r.height / 2;
      // zoom around the fingers, and follow them if they move together
      const s = Math.min(maxRef.current, Math.max(MIN, st.view.s * (d / st.dist)));
      const k = s / st.view.s;
      setView(
        clamp({
          s,
          x: (a.x + b.x) / 2 - midX - (st.cx - midX - st.view.x) * k,
          y: (a.y + b.y) / 2 - midY - (st.cy - midY - st.view.y) * k,
        })
      );
    } else if (pts.length === 1 && st.view.s > 1) {
      setView(clamp({ s: st.view.s, x: st.view.x + (pts[0].x - st.cx), y: st.view.y + (pts[0].y - st.cy) }));
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      setDragging(false);
      start.current = null;
    } else {
      const [a] = [...pointers.current.values()];
      start.current = { view, dist: 0, cx: a.x, cy: a.y };
    }
  };

  if (!image || !mounted) return null;
  const zoomable = max > 1.05; // a small photo is already shown as large as it can be
  const base = "/images/products/" + image.src;

  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — full screen photo`}
      aria-hidden={!open}
      inert={!open}
      className={`theme-ink fixed inset-0 z-[90] flex flex-col transition-opacity duration-200 ${
        open ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <p className="truncate font-display text-xl">{title}</p>
        <div className="flex items-center gap-2">
          {zoomable && (
          <>
          <button type="button" onClick={() => zoomAt(1 / 1.5)} className="press grid h-11 w-11 place-items-center border border-fg/25 text-xl" aria-label="Zoom out">
            −
          </button>
          <span className="w-12 text-center text-sm tabular-nums text-muted" aria-live="polite">
            {Math.round(view.s * 100)}%
          </span>
          <button type="button" onClick={() => zoomAt(1.5)} className="press grid h-11 w-11 place-items-center border border-fg/25 text-xl" aria-label="Zoom in">
            +
          </button>
          </>
          )}
          <button ref={closeBtn} type="button" onClick={onClose} className="press ml-2 grid h-11 w-11 place-items-center border border-fg/25" aria-label="Close">
            <IconX className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={stage}
        className={`relative flex-1 touch-none select-none overflow-hidden ${view.s > 1 ? (dragging ? "cursor-grabbing" : "cursor-grab") : zoomable ? "cursor-zoom-in" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={(e) => (view.s > 1 ? setView({ s: 1, x: 0, y: 0 }) : zoomAt(Math.min(2.5, maxRef.current), e.clientX, e.clientY))}
      >
        <div
          className={`absolute inset-0 m-auto aspect-square max-h-full max-w-full ${open ? "scale-100" : "scale-[0.96]"} transition-transform duration-200 ease-out`}
          style={{ width: "min(100%, 100vh - 140px)" }}
        >
          {armed && (
          <picture className="block h-full w-full">
            {AVIF && <source type="image/avif" srcSet={`${base}-lg.avif`} />}
            <source type="image/webp" srcSet={`${base}-lg.webp`} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${base}-lg.webp`}
              alt={image.alt}
              width={image.w}
              height={image.w}
              draggable={false}
              className="h-full w-full object-contain"
              style={{
                transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.s})`,
                transition: dragging ? "none" : "transform 220ms cubic-bezier(0.23, 1, 0.32, 1)",
              }}
            />
          </picture>
          )}
        </div>

        {images.length > 1 && (
          // the stage captures the pointer to pan, which would swallow clicks on these buttons
          <div onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
            <button type="button" aria-label="Previous photo" onClick={() => onIndex((index - 1 + images.length) % images.length)} className="press absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center bg-ink/80 text-ivory">
              <IconArrowLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => onIndex((index + 1) % images.length)} className="press absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center bg-ink/80 text-ivory">
              <IconArrow className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
      <p className="px-4 pb-4 pt-2 text-center text-xs text-muted">
        {zoomable ? "Scroll, pinch or double-click to zoom · drag to move · Esc to close" : "Shown at the photograph's full resolution · Esc to close"}
      </p>
    </div>,
    document.body
  );
}
