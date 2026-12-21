"use client";
import { useEffect, useState, type RefObject } from "react";

export function useMedia(query: string, initial = false) {
  const [match, setMatch] = useState(initial);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return match;
}

export const useReducedMotionPref = () => useMedia("(prefers-reduced-motion: reduce)", false);
export const useFinePointer = () => useMedia("(hover: hover) and (pointer: fine)", false);

let locks = 0;

/**
 * Lock page scroll while a dialog is open (keeps scrollbar gap to avoid layout shift).
 * Counted, so overlapping dialogs can close in any order without leaving the page locked.
 */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const { body, documentElement } = document;
    if (locks++ === 0) {
      const gap = window.innerWidth - documentElement.clientWidth;
      body.style.overflow = "hidden";
      if (gap > 0) body.style.paddingRight = gap + "px";
    }
    return () => {
      if (--locks === 0) {
        body.style.overflow = "";
        body.style.paddingRight = "";
      }
    };
  }, [locked]);
}

const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])";

/** Keep Tab inside `container` while active, and return focus to where it was afterwards. */
export function useFocusTrap(active: boolean, container: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!active) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      const root = container.current;
      if (e.key !== "Tab" || !root) return;
      const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.getClientRects().length > 0 && !el.closest("[inert]") && getComputedStyle(el).visibility !== "hidden"
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      const outside = !root.contains(current);
      if (e.shiftKey ? outside || current === first : outside || current === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [active, container]);
}

/** Close on Escape. */
export function useEscape(active: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onEscape();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [active, onEscape]);
}

/** True only with a real graphics card: drawing these scenes in software would freeze the page. */
function webglAvailable() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const card = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext(); // don't hold a context just for the test
    return !/swiftshader|llvmpipe|software|basic render/i.test(card);
  } catch {
    return false;
  }
}

/**
 * Whether this visitor gets live 3D: null until known, false without a graphics card, with reduced
 * motion, on Save-Data or on very low-core devices. `compact` asks for the lighter version.
 */
export function useCan3D() {
  const [can, setCan] = useState<boolean | null>(null);
  const compact = useMedia("(max-width: 1023.98px)");
  const reduce = useReducedMotionPref();
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setCan(!reduce && !conn?.saveData && (navigator.hardwareConcurrency ?? 8) > 2 && webglAvailable());
  }, [reduce]);
  return { can, compact };
}

/**
 * Visibility of a section for 3D scenes: `near` turns true for good shortly before it is
 * reached (time to load), `onScreen` follows it exactly and also drops when the tab is hidden.
 */
export function useNear(ref: RefObject<HTMLElement | null>, margin = "80%") {
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let visible = false;
    const sync = () => setOnScreen(visible && !document.hidden);
    const a = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: `${margin} 0px` });
    const b = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    a.observe(el);
    b.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      a.disconnect();
      b.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [ref, margin]);
  return { near, onScreen };
}
