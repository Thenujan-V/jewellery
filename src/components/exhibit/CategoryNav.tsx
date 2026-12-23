"use client";
import { LayoutGroup, MotionConfig, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { JewelleryType } from "@/data/model";
import { useEscape } from "@/lib/hooks";
import { IconChevron } from "../icons";
import { typeLabel } from "./GalleryCard";

/** The five rooms of the exhibition, then the smaller ones kept under "More". */
export const MAIN_TYPES: JewelleryType[] = ["Rings", "Necklaces", "Earrings", "Bangles & Bracelets", "Pendants"];
export const MORE_TYPES: JewelleryType[] = ["Chains", "Nose Studs"];

const tab =
  "press relative flex min-h-[56px] shrink-0 snap-start items-baseline gap-1.5 font-display text-[clamp(1.3rem,2.2vw,2rem)] tracking-[-0.015em] text-fg/55 transition-colors aria-pressed:text-fg fine:hover:text-fg";

/** The line under the chosen tab; one shared layout id, so it glides from tab to tab. */
function Line() {
  return (
    <motion.span
      layoutId="type-line"
      aria-hidden
      className="absolute inset-x-0 bottom-2 h-px bg-fg"
      transition={{ type: "spring", stiffness: 420, damping: 38, mass: 0.8 }}
    />
  );
}
const Count = ({ n }: { n?: number }) => <sup className="font-sans text-[11px] font-medium tracking-normal text-muted">{n}</sup>;

/**
 * Jewellery-type navigation: large tabs with a line that glides to the one chosen, a count beside
 * each, and a small menu for the remaining types. Only types present in `counts` are offered.
 * Filters, not pages, so each is a pressed/unpressed button, like the site's other filters.
 */
export default function CategoryNav({
  active,
  counts,
  total,
  onPick,
}: {
  active: JewelleryType | "all";
  counts: Partial<Record<JewelleryType, number>>;
  total: number;
  onPick: (t: JewelleryType | "all") => void;
}) {
  const main = MAIN_TYPES.filter((t) => counts[t]);
  const more = MORE_TYPES.filter((t) => counts[t]);
  const inMore = active !== "all" && more.includes(active);
  const row = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useEscape(open, close);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>("[role=menuitemradio]")?.focus();
    const onDown = (e: PointerEvent) => !menu.current?.parentElement?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // keep the chosen tab in view on narrow screens, by scrolling the row itself (never the page)
  useEffect(() => {
    const r = row.current;
    const el = r?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!r || !el) return;
    const left = el.offsetLeft - (r.clientWidth - el.offsetWidth) / 2;
    const smooth = document.documentElement.classList.contains("motion-ok");
    r.scrollTo({ left: Math.max(0, left), behavior: smooth ? "smooth" : "auto" });
  }, [active]);

  return (
    <MotionConfig reducedMotion="user">
    <LayoutGroup id="category-nav">
      <div className="flex items-center gap-4" role="group" aria-label="Jewellery type">
        <div ref={row} className="no-scrollbar -ml-5 flex min-w-0 flex-1 snap-x gap-7 overflow-x-auto scroll-pl-5 pl-5 pr-3 sm:-ml-0 sm:pl-0 lg:gap-10">
          <button type="button" className={tab} aria-pressed={active === "all"} onClick={() => onPick("all")}>
            All <Count n={total} />
            {active === "all" && <Line />}
          </button>
          {main.map((t) => (
            <button key={t} type="button" className={tab} aria-pressed={active === t} onClick={() => onPick(t)}>
              {typeLabel(t)} <Count n={counts[t]} />
              {active === t && <Line />}
            </button>
          ))}
        </div>
        {more.length > 0 && (
          <div className="relative shrink-0">
            <button
              type="button"
              className={`press relative flex min-h-[56px] items-center gap-1.5 text-[15px] ${inMore ? "text-fg" : "text-muted fine:hover:text-fg"}`}
              aria-haspopup="menu"
              aria-expanded={open}
              aria-pressed={inMore}
              onClick={() => setOpen((v) => !v)}
            >
              {inMore ? typeLabel(active as JewelleryType) : "More"}
              <IconChevron className={`h-3.5 w-3.5 transition-transform duration-200 ease-out ${open ? "rotate-180" : ""}`} />
              {inMore && <Line />}
            </button>
            <div
              ref={menu}
              role="menu"
              aria-label="More jewellery types"
              className={`absolute right-0 top-full z-10 min-w-[200px] origin-top-right border border-fg/15 bg-bg py-2 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)] transition-[opacity,transform,visibility] ease-out ${
                open ? "visible scale-100 opacity-100 duration-200" : "invisible scale-[0.97] opacity-0 duration-150"
              }`}
            >
              {more.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active === t}
                  onClick={() => {
                    onPick(t);
                    setOpen(false);
                  }}
                  className="press flex min-h-[48px] w-full items-center justify-between gap-6 px-5 text-left text-[15px] aria-checked:text-fg fine:hover:bg-fg/5"
                >
                  {t}
                  <span className="note">{counts[t]}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </LayoutGroup>
    </MotionConfig>
  );
}
