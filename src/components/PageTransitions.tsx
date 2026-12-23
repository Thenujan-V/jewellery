"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const CAP = 700; // never hold the old page longer than this

const onScreen = (el: Element | null): el is HTMLElement => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
};
const isPiece = (path: string) => path.startsWith("/jewellery/");
/** The photograph that stands for `path` on the page now showing: the piece's own frame, or a card linking to it. */
const photoFor = (here: string, other: string) =>
  isPiece(here) ? document.querySelector("[data-vt-target]") : document.querySelector(`a[href="${CSS.escape(other)}"] [data-vt]`);

/**
 * Page changes as a dissolve in which the photograph you clicked grows into its place on the
 * next page, and shrinks back into its card when you go Back. Built on the browser's View
 * Transitions; a plain navigation wherever that is unsupported, unwanted (reduced motion), or
 * not a simple left click on an internal link.
 *
 * Mark a photo inside a link with data-vt, and the matching photo on the destination page
 * with data-vt-target.
 */
export default function PageTransitions() {
  const router = useRouter();
  const pathname = usePathname();
  const arrived = useRef<(() => void) | null>(null);
  const showing = useRef(pathname); // the path whose page is on screen

  useEffect(() => {
    showing.current = pathname;
    arrived.current?.();
    arrived.current = null;
  }, [pathname]);

  useEffect(() => {
    if (!("startViewTransition" in document)) return;
    const motionOk = () => document.documentElement.classList.contains("motion-ok");

    /** Runs `go`, then waits (at most CAP) until the page for `to` has rendered. */
    const until = async (to: string, go: () => void) => {
      const landed = new Promise<void>((res) => (arrived.current = res));
      go();
      if (showing.current === to) return; // rendered already
      await Promise.race([landed, new Promise((res) => setTimeout(res, CAP))]);
    };

    /** Name `from` as the travelling photo, change page, then name its match on the new page. */
    const travel = (from: HTMLElement | null, change: () => Promise<void>, match: () => Element | null) => {
      from?.style.setProperty("view-transition-name", "piece");
      let next: HTMLElement | null = null;
      const t = document.startViewTransition(async () => {
        await change();
        from?.style.removeProperty("view-transition-name");
        const found = from ? match() : null;
        if (onScreen(found)) {
          next = found;
          next.style.setProperty("view-transition-name", "piece");
          next.style.setProperty("animation", "none"); // it is already arriving; skip its own entrance
        }
      });
      t.finished
        .catch(() => {})
        .finally(() => {
          from?.style.removeProperty("view-transition-name");
          next?.style.removeProperty("view-transition-name"); // `animation: none` stays: removing it would replay the entrance
        });
      t.ready.catch(() => {}); // skipped (e.g. hidden tab): the navigation itself still happened
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (e.detail === 0 || !motionOk()) return; // keyboard: go straight there
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin) return;
      const to = new URL(a.href);
      if (to.pathname === location.pathname || to.hash) return;

      const photo = a.querySelector<HTMLElement>("[data-vt]") ?? (a.matches("[data-vt]") ? a : null);
      e.preventDefault();
      travel(
        onScreen(photo) ? photo : null,
        () => until(to.pathname, () => router.push(to.pathname + to.search)),
        () => document.querySelector("[data-vt-target]")
      );
    };

    // Back and Forward. The router would draw the new page before the browser has captured the old
    // one, leaving nothing to travel from, so it is held back (this listener runs first: capture
    // phase) and handed the same event once the old page is captured. Only for the router's own
    // history entries; a safety timer hands over regardless, so Back can never stall.
    let replaying = false;
    const onPop = (e: PopStateEvent) => {
      if (replaying) return;
      const from = showing.current;
      const to = location.pathname;
      if (!motionOk() || from === to || !(e.state as { __NA?: boolean } | null)?.__NA) return;
      e.stopImmediatePropagation();
      let handed = false;
      const handOver = () => {
        if (handed) return;
        handed = true;
        replaying = true;
        window.dispatchEvent(new PopStateEvent("popstate", { state: e.state }));
        replaying = false;
      };
      const safety = setTimeout(handOver, 300);
      const photo = photoFor(from, to);
      travel(
        onScreen(photo) ? photo : null,
        async () => {
          clearTimeout(safety);
          await until(to, handOver);
          await new Promise((res) => setTimeout(res, 0)); // let the scroll position settle (no rAF here: rendering is paused)
        },
        () => photoFor(to, from)
      );
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop, true);
    };
  }, [router]);

  return null;
}
