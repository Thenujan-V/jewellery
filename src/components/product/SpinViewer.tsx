"use client";
import { useEffect, useRef, useState } from "react";
import type { Turntable } from "@/data/model";
import { useNear, useReducedMotionPref } from "@/lib/hooks";

const base = "/images/products/";
const frameUrl = (t: Turntable, i: number) => `${base}${t.src}/${String(i + 1).padStart(2, "0")}.webp`;

/**
 * Real 360° photographs, turned by hand: drag, or the arrow keys. Frames load only once the viewer
 * is on screen, and it shows the first frame until they have all arrived. With reduced motion the
 * piece turns only in steps, with a slider. Shown only for pieces whose listing has `turntable`.
 */
export default function SpinViewer({ turntable, title }: { turntable: Turntable; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const { near } = useNear(box, "50%");
  const reduce = useReducedMotionPref();
  const [frame, setFrame] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const drag = useRef<{ id: number; x: number; start: number } | null>(null);
  const n = turntable.frames;
  const ready = loaded >= n;

  useEffect(() => {
    if (!near) return;
    let alive = true;
    for (let i = 0; i < n; i++) {
      const img = new Image();
      img.decoding = "async";
      img.onload = img.onerror = () => alive && setLoaded((c) => c + 1);
      img.src = frameUrl(turntable, i);
    }
    return () => {
      alive = false;
    };
  }, [near, n, turntable]);

  const step = (d: number) => setFrame((f) => (((f + d) % n) + n) % n);

  return (
    <div ref={box} className="absolute inset-0 bg-[#15120e]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={frameUrl(turntable, ready ? frame : 0)}
        alt={`${title}, turned to view ${frame + 1} of ${n}`}
        width={turntable.w}
        height={turntable.w}
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-cover"
      />
      {!ready && near && <p className="note absolute inset-x-0 bottom-4 text-center">Loading the 360° photographs… {Math.round((loaded / n) * 100)}%</p>}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Turn the piece. Drag, or use the arrow keys."
        aria-valuemin={1}
        aria-valuemax={n}
        aria-valuenow={frame + 1}
        className="absolute inset-0 cursor-grab touch-pan-y select-none focus-visible:outline-offset-[-6px] active:cursor-grabbing"
        onPointerDown={(e) => {
          if (!ready || drag.current || reduce) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { id: e.pointerId, x: e.clientX, start: frame };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          // one full turn across the width of the viewer
          const w = e.currentTarget.clientWidth || 1;
          const f = d.start + Math.round(((e.clientX - d.x) / w) * n);
          setFrame(((f % n) + n) % n);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          else if (e.key === "ArrowLeft") step(-1);
          else return;
          e.preventDefault();
        }}
      />
      {reduce && ready && (
        <input
          type="range"
          min={1}
          max={n}
          value={frame + 1}
          onChange={(e) => setFrame(Number(e.target.value) - 1)}
          aria-label="View"
          className="absolute inset-x-6 bottom-5 accent-[#cfb27c]"
        />
      )}
    </div>
  );
}
