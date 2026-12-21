"use client";
import { useLayoutEffect, type RefObject } from "react";
import { gsap, ScrollTrigger } from "./gsap";

export const DESKTOP = "(min-width: 1024px)";
const CALM = "(prefers-reduced-motion: no-preference)";

/**
 * Starts loading an element's lazy photographs one screen before it arrives. The browser counts
 * a photo that is still clipped or waiting off to the side as not visible, so left alone it
 * would only start downloading in the middle of its own reveal.
 */
export function loadAhead(el: Element) {
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      el.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => (img.loading = "eager"));
      io.disconnect();
    },
    { rootMargin: "100% 0px" }
  );
  io.observe(el);
  return () => io.disconnect();
}

/**
 * Builds a scroll-scrubbed timeline for one tall section whose inner stage is `position: sticky`.
 * Sticky does the pinning, so nothing is re-parented behind React's back and there is no jump
 * when a phone's address bar resizes. Scoped with gsap.matchMedia: rebuilt when the layout
 * changes between phone and desktop, fully reverted on unmount and under reduced motion.
 */
export function useFilm(
  section: RefObject<HTMLElement | null>,
  build: (o: { tl: gsap.core.Timeline; desktop: boolean; root: HTMLElement; q: gsap.utils.SelectorFunc }) => void,
  opts: { scrub?: number | boolean; onProgress?: (p: number) => void; only?: "desktop"; /** false: plays while the section travels through the window instead of while it is pinned */ pinned?: boolean } = {}
) {
  useLayoutEffect(() => {
    const root = section.current;
    if (!root) return;
    const mm = gsap.matchMedia(root);
    mm.add({ desktop: `${DESKTOP} and ${CALM}`, mobile: `(max-width: 1023.98px) and ${CALM}` }, (ctx) => {
      const desktop = !!ctx.conditions?.desktop;
      if (opts.only === "desktop" && !desktop) return;
      const parts = { desktop, root, q: gsap.utils.selector(root) };
      // Give everything its opening look before the real timeline exists. GSAP leaves later and
      // staggered fromTo tweens untouched until the playhead reaches them, which would show them
      // early, and rewinds to whatever style it first found. So a throwaway copy of the timeline
      // is built only to read those opening values. Latest first: the earliest tween decides.
      const draft = gsap.timeline({ paused: true });
      build({ tl: draft, ...parts });
      const opening = (draft.getChildren(true, true, false) as gsap.core.Tween[])
        .reverse()
        .filter((t) => t.vars.startAt)
        .map((t) => {
          const { immediateRender: _i, stagger: _s, overwrite: _o, ...look } = t.vars.startAt as gsap.TweenVars;
          return [t.targets(), look] as const;
        });
      draft.revert();
      for (const [who, look] of opening) gsap.set(who, look);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: opts.pinned === false ? "top bottom" : "top top",
          end: opts.pinned === false ? "bottom top" : "bottom bottom",
          scrub: opts.scrub ?? 0.6,
          invalidateOnRefresh: true,
          onUpdate: (s) => opts.onProgress?.(s.progress),
          onRefresh: (s) => opts.onProgress?.(s.progress),
        },
      });
      build({ tl, ...parts });
    });
    const stop = loadAhead(root);
    return () => {
      stop();
      mm.revert();
    };
    // timelines are built once per mount: `build` only reads refs and constants
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);
}

export { gsap, ScrollTrigger };
