"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const CAP = 700; // never hold the old page longer than this

/**
 * Page changes as a dissolve in which the photograph you clicked grows into its place on the
 * next page. Built on the browser's View Transitions; a plain navigation wherever that is
 * unsupported, unwanted (reduced motion), or not a simple left click on an internal link.
 *
 * Mark a photo inside a link with data-vt, and the matching photo on the destination page
 * with data-vt-target.
 */
export default function PageTransitions() {
  const router = useRouter();
  const pathname = usePathname();
  const arrived = useRef<(() => void) | null>(null);

  useEffect(() => {
    arrived.current?.();
    arrived.current = null;
  }, [pathname]);

  useEffect(() => {
    if (!("startViewTransition" in document)) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (e.detail === 0 || !document.documentElement.classList.contains("motion-ok")) return; // keyboard: go straight there
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin) return;
      const to = new URL(a.href);
      if (to.pathname === location.pathname || to.hash) return;

      const photo = a.querySelector<HTMLElement>("[data-vt]") ?? (a.matches("[data-vt]") ? a : null);
      const r = photo?.getBoundingClientRect();
      const seen = photo && r && r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      if (seen) photo.style.setProperty("view-transition-name", "piece");
      e.preventDefault();
      let next: HTMLElement | null = null;
      const t = document.startViewTransition(async () => {
        const landed = new Promise<void>((res) => (arrived.current = res));
        router.push(to.pathname + to.search);
        await Promise.race([landed, new Promise((res) => setTimeout(res, CAP))]);
        photo?.style.removeProperty("view-transition-name");
        next = seen ? document.querySelector<HTMLElement>("[data-vt-target]") : null;
        next?.style.setProperty("view-transition-name", "piece");
        next?.style.setProperty("animation", "none"); // it is already arriving; skip its own entrance
      });
      t.finished.catch(() => {}).finally(() => {
        photo?.style.removeProperty("view-transition-name");
        next?.style.removeProperty("view-transition-name");
      });
      t.ready.catch(() => {}); // skipped (e.g. hidden tab): the navigation itself still happened
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return null;
}
