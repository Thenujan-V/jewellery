"use client";
import { useEffect, useState } from "react";

/**
 * First-visit loading transition. Shown only when the inline head script set
 * html.nk-intro (first page view of the session, motion allowed), so returning
 * visitors and reduced-motion users never wait for it. It lifts as soon as fonts
 * and the first screen are ready, capped at 1.6s.
 */
export default function IntroCurtain() {
  const [phase, setPhase] = useState<"idle" | "show" | "leave" | "done">("idle");

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("nk-intro")) {
      setPhase("done");
      return;
    }
    setPhase("show");
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setPhase("leave");
      window.setTimeout(() => {
        root.classList.remove("nk-intro");
        setPhase("done");
      }, 900);
    };
    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true }))),
    ]);
    const min = new Promise((r) => setTimeout(r, 650));
    Promise.all([ready, min]).then(finish);
    const cap = window.setTimeout(finish, 1600);
    try {
      sessionStorage.setItem("nk-intro-seen", "1");
    } catch {}
    return () => window.clearTimeout(cap);
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden
      className="nk-curtain pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-ink"
      style={{
        clipPath: phase === "leave" ? "inset(0 0 100% 0)" : "inset(0 0 0 0)",
        transition: "clip-path 850ms cubic-bezier(0.77, 0, 0.175, 1)",
      }}
    >
      <div
        className="flex flex-col items-center gap-6"
        style={{
          opacity: phase === "leave" ? 0 : 1,
          transform: phase === "leave" ? "translateY(-12px)" : "none",
          transition: "opacity 300ms ease, transform 500ms cubic-bezier(0.23, 1, 0.32, 1)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/brand/logo-full.webp" alt="" width={1084} height={246} className="h-12 w-auto sm:h-14" />
        <span className="relative block h-px w-48 overflow-hidden bg-ivory/20">
          <span className="nk-curtain-bar absolute inset-y-0 left-0 w-full origin-left bg-champagne" />
        </span>
      </div>
    </div>
  );
}
