"use client";
import { useRef } from "react";
import { useFilm } from "@/lib/film";

/** A photograph that moves a little slower than the page inside its own frame, for depth. */
export default function Drift({ children, className = "", amount = 6 }: { children: React.ReactNode; className?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useFilm(ref, ({ tl, root }) => void tl.fromTo(root.firstElementChild, { yPercent: -amount, scale: 1 + amount / 45 }, { yPercent: amount, scale: 1 + amount / 45, duration: 1 }), {
    pinned: false,
    scrub: true,
  });
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <div className="h-full">{children}</div>
    </div>
  );
}
