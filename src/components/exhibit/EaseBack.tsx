"use client";
import { useRef } from "react";
import { useFilm } from "@/lib/film";

/**
 * A section whose [data-ease] element settles back a little as the section scrolls away, so the
 * piece seems to step back into the room. Large screens with motion only.
 */
export default function EaseBack({ children, className = "", ...rest }: React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  useFilm(
    ref,
    ({ tl, q }) => {
      tl.to(q("[data-ease]"), { scale: 0.94, opacity: 0.55, duration: 0.4, ease: "power1.in" }, 0.6).set({}, {}, 1);
    },
    { pinned: false, only: "desktop", scrub: true }
  );
  return (
    <section ref={ref} className={className} {...rest}>
      {children}
    </section>
  );
}
