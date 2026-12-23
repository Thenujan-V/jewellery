"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { loadAhead } from "@/lib/film";

/**
 * Plays the one-off reveals ([data-mask] headings, [data-wipe] photographs, [data-rise] pieces) when they come into
 * view. One IntersectionObserver for the site; nodes added later (route changes, filtered
 * grids) are picked up by a MutationObserver. The hidden starting state only exists under
 * html.motion-ok, which an inline head script sets before first paint when motion is welcome.
 */
export default function MotionProvider() {
  const pathname = usePathname();

  useEffect(() => {
    if (!document.documentElement.classList.contains("motion-ok")) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 }
    );
    const wiped = new Map<Element, () => void>();
    const scan = () => {
      document.querySelectorAll("[data-wipe]:not(.is-in)").forEach((el) => wiped.has(el) || wiped.set(el, loadAhead(el)));
      document.querySelectorAll("[data-mask]:not(.is-in), [data-wipe]:not(.is-in), [data-rise]:not(.is-in)").forEach((el) => io.observe(el));
    };
    scan();
    let raf = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      wiped.forEach((stop) => stop());
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return null;
}
