"use client";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { categories, categoryById, typeOrder } from "@/data/categories";
import { searchCards, type CardProduct, type CategoryId, type JewelleryType } from "@/data/model";
import CategoryNav from "./exhibit/CategoryNav";
import GalleryCard, { typeLabel } from "./exhibit/GalleryCard";
import { IconSearch, IconX } from "./icons";

const sorts = ["featured", "price-asc", "price-desc", "name"] as const;
type Sort = (typeof sorts)[number];

/** Read filters from a query string, ignoring values that don't exist. */
function parse(qs: string) {
  const sp = new URLSearchParams(qs);
  return {
    q: sp.get("q") ?? "",
    cat: (categoryById(sp.get("c") ?? "")?.id ?? "all") as CategoryId | "all",
    type: (typeOrder.find((t) => t === sp.get("type")) ?? "all") as JewelleryType | "all",
    sort: sorts.find((s) => s === sp.get("sort")) ?? "featured",
  };
}

const normalise = (qs: string) => new URLSearchParams(qs).toString();

/** Pieces rendered at first, and added by each "Show more". */
const PAGE = 30;

/**
 * Reports the URL's query string. Kept in its own Suspense boundary so that only this
 * (and not the whole product grid) is left out of the pre-rendered HTML.
 */
function QuerySync({ onQuery }: { onQuery: (qs: string) => void }) {
  const qs = useSearchParams().toString();
  useLayoutEffect(() => onQuery(qs), [qs, onQuery]);
  return null;
}

/** Cards that arrive one after another when the view changes; the rest come in together. */
const STAGGER = 12;

/**
 * The exhibition gallery: jewellery-type tabs, a collection filter, search-by-name and sort.
 * State is mirrored to the URL (?q=&type=&sort=&c=) so a filtered view can be shared,
 * and follows the URL when a link, the search box or Back changes it. Other parts of the page
 * can choose a type with `window.dispatchEvent(new CustomEvent("nk:type", { detail: "Rings" }))`.
 */
export default function ProductBrowser({ items: all, lockCategory }: { items: CardProduct[]; lockCategory?: CategoryId }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CategoryId | "all">(lockCategory ?? "all");
  const [type, setType] = useState<JewelleryType | "all">("all");
  const [sort, setSort] = useState<Sort>("featured");
  const written = useRef<string | null>(null); // the last query string this component put in the URL
  const root = useRef<HTMLDivElement>(null);
  const [changed, setChanged] = useState(false); // the visitor has changed the view: animate the next grids in

  const onQuery = useCallback(
    (qs: string) => {
      // skip our own writes, and reports that a newer write has already replaced
      if (qs === written.current || qs !== normalise(window.location.search)) return;
      written.current = qs;
      const next = parse(qs);
      setQ(next.q);
      setCat(lockCategory ?? next.cat);
      setType(next.type);
      setSort(next.sort);
    },
    [lockCategory]
  );

  const inCat = useMemo(() => (cat === "all" ? all : all.filter((p) => p.categories.includes(cat))), [all, cat]);
  const typeCounts = useMemo(() => {
    const n: Partial<Record<JewelleryType, number>> = {};
    for (const p of inCat) n[p.type] = (n[p.type] ?? 0) + 1;
    return n;
  }, [inCat]);
  const activeType = type !== "all" && typeCounts[type] ? type : "all";

  /** Bring the top of the gallery back into view after a change made further down. */
  const toTop = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 76;
    const top = el.getBoundingClientRect().top + window.scrollY - header - 8;
    if (window.scrollY > top + 4) {
      const smooth = document.documentElement.classList.contains("motion-ok");
      window.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
    }
  }, []);

  const pickType = useCallback(
    (t: JewelleryType | "all") => {
      setChanged(true);
      setType(t);
      toTop();
    },
    [toTop]
  );

  // the hero (or anything else on the page) can choose a type
  useEffect(() => {
    const on = (e: Event) => {
      const t = (e as CustomEvent<string>).detail;
      const valid = typeOrder.find((x) => x === t);
      if (!valid) return;
      setChanged(true);
      setType(valid);
      if (!lockCategory) setCat("all");
    };
    window.addEventListener("nk:type", on);
    return () => window.removeEventListener("nk:type", on);
  }, [lockCategory]);

  // keep the URL in sync without adding history entries on every keystroke
  useEffect(() => {
    let done = false;
    const write = () => {
      if (done) return;
      done = true;
      const sp = new URLSearchParams(window.location.search); // keeps unrelated parameters
      const put = (key: string, value: string) => (value ? sp.set(key, value) : sp.delete(key));
      put("q", q.trim());
      put("c", !lockCategory && cat !== "all" ? cat : "");
      put("type", activeType !== "all" ? activeType : "");
      put("sort", sort !== "featured" ? sort : "");
      const qs = sp.toString();
      if (qs === normalise(window.location.search)) return;
      written.current = qs;
      window.history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash);
    };
    const t = window.setTimeout(write, 250);
    // A link clicked before the timer fires: write now, so it can't interrupt the navigation.
    const onClick = (e: MouseEvent) => (e.target as Element).closest?.("a") && write();
    window.addEventListener("click", onClick, true);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("click", onClick, true);
    };
  }, [q, cat, activeType, sort, lockCategory]);

  const pickCategory = (next: CategoryId | "all") => {
    setChanged(true);
    setCat(next);
    // drop a type the new collection doesn't have, or it would silently return later
    if (type !== "all" && next !== "all" && !all.some((p) => p.type === type && p.categories.includes(next))) setType("all");
  };

  const list = useMemo(() => {
    let l = activeType === "all" ? inCat : inCat.filter((p) => p.type === activeType);
    l = searchCards(q, l);
    const sorted = [...l];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else if (sort === "name") sorted.sort((a, b) => a.title.localeCompare(b.title));
    else sorted.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return sorted;
  }, [inCat, activeType, q, sort]);

  // How many are shown, for this exact set of filters: changing a filter starts again at PAGE.
  // Kept for the session so that Back from a piece returns to a list just as long.
  const view = [q.trim(), cat, activeType, sort].join("|");
  const [more, setMore] = useState({ view: "", n: PAGE });
  const shown = more.view === view ? more.n : PAGE;
  const storeKey = "nk-shown:" + (lockCategory ?? "all");
  useLayoutEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storeKey) ?? "null");
      if (saved && typeof saved.view === "string" && typeof saved.n === "number") setMore(saved);
    } catch {}
  }, [storeKey]);
  const showMore = () => {
    const next = { view, n: shown + PAGE };
    setMore(next);
    try {
      sessionStorage.setItem(storeKey, JSON.stringify(next));
    } catch {}
  };

  const reset = () => {
    setChanged(true);
    setQ("");
    setType("all");
    setSort("featured");
    if (!lockCategory) setCat("all");
  };
  const filtered = q.trim() || activeType !== "all" || (!lockCategory && cat !== "all") || sort !== "featured";

  return (
    <div ref={root}>
      <Suspense fallback={null}>
        <QuerySync onQuery={onQuery} />
      </Suspense>
      <div className="sticky top-[var(--header-h)] z-30 -mx-5 border-b border-fg/20 bg-bg px-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12 [@media(max-height:600px)]:static">
        <CategoryNav active={activeType} counts={typeCounts} total={inCat.length} onPick={pickType} />
      </div>

      <div className="flex flex-wrap items-center gap-x-6 border-b border-fg/15 lg:flex-nowrap lg:gap-x-10">
        {!lockCategory && (
          <div className="no-scrollbar order-3 -mx-5 flex w-[calc(100%+2.5rem)] gap-5 overflow-x-auto border-t border-fg/15 px-5 sm:mx-0 sm:w-full sm:flex-wrap sm:gap-y-0 sm:px-0 lg:order-none lg:w-auto lg:min-w-0 lg:flex-1 lg:border-0" role="group" aria-label="Collection">
            <button type="button" className="chip !min-h-[48px] shrink-0" aria-pressed={cat === "all"} onClick={() => pickCategory("all")}>
              All collections
            </button>
            {categories.map((c) => (
              <button key={c.id} type="button" className="chip !min-h-[48px] shrink-0" aria-pressed={cat === c.id} onClick={() => pickCategory(c.id)}>
                {c.short}
              </button>
            ))}
          </div>
        )}
        <label className={`relative block min-w-0 flex-1 basis-36 lg:w-56 lg:flex-none ${lockCategory ? "" : "lg:ml-auto"}`}>
          <span className="sr-only">Search jewellery by name</span>
          <IconSearch className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            className={`h-14 w-full bg-transparent pl-7 text-base outline-none placeholder:text-muted focus-visible:shadow-[inset_0_-2px_0_rgb(var(--fg))] [&::-webkit-search-cancel-button]:hidden ${q ? "pr-10" : ""}`}
          />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="press absolute right-0 top-2 grid h-10 w-10 place-items-center">
              <IconX className="h-4 w-4" />
            </button>
          )}
        </label>

        <label className="flex shrink-0 items-center gap-2 text-[15px] text-muted">
          <span className="sr-only">Sort</span>
          <select
            value={sort}
            onChange={(e) => {
              setChanged(true);
              setSort(e.target.value as Sort);
            }}
            className="h-14 cursor-pointer bg-transparent pr-1 text-fg [&>option]:bg-ivory [&>option]:text-ink"
          >
            <option value="featured">Featured first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name">Name A–Z</option>
          </select>
        </label>
      </div>

      <div className="note mt-6 flex min-h-[28px] items-center justify-between" aria-live="polite">
        <p>
          {list.length} piece{list.length === 1 ? "" : "s"}
          {activeType !== "all" ? ` · ${typeLabel(activeType).toLowerCase()}` : ""}
          {cat !== "all" && !lockCategory ? ` in ${categoryById(cat)?.name}` : ""}
          {q.trim() ? ` matching “${q.trim()}”` : ""}
        </p>
        {filtered && (
          <button type="button" onClick={reset} className="link text-fg">
            Clear filters
          </button>
        )}
      </div>

      {list.length ? (
        <>
        <MotionConfig reducedMotion="user">
          {/* a new set of pieces replaces the old: the old fades, the new arrive one by one. Typing a search only re-sorts. */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={[cat, activeType, sort].join("|")}
              exit={{ opacity: 0, transition: { duration: 0.18, ease: [0.23, 1, 0.32, 1] } }}
              className="mt-6 grid grid-flow-dense grid-cols-2 gap-x-4 gap-y-9 [perspective:1400px] sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-14"
            >
              {/* a double-size piece opens each run of the grid when there are enough to surround it */}
              {list.slice(0, shown).map((p, i) => {
                const large = i % 10 === 0 && Math.min(list.length, shown) - i >= 5;
                const arrive = changed && i < STAGGER;
                return (
                  <motion.div
                    key={p.slug}
                    className={large ? "col-span-2 lg:row-span-2" : ""}
                    initial={arrive ? { opacity: 0, y: 28, rotateX: 8 } : false}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{ duration: 0.7, delay: arrive ? i * 0.035 : 0, ease: [0.23, 1, 0.32, 1] }}
                    style={{ transformOrigin: "50% 0" }}
                  >
                    <GalleryCard
                      product={p}
                      large={large}
                      priority={!changed && i < 3}
                      rise={!arrive}
                      i={i % 4}
                      sizes={large ? "(min-width: 1024px) 58vw, 112vw" : "(min-width: 1024px) 28vw, 58vw"}
                    />
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </MotionConfig>
        {list.length > shown && (
          <div className="mt-16 flex flex-col items-center gap-4 lg:mt-20">
            <p className="note">
              Showing {shown} of {list.length}
            </p>
            <button type="button" onClick={showMore} className="btn-solid">
              Show {Math.min(PAGE, list.length - shown)} more
            </button>
          </div>
        )}
        </>
      ) : (
        <div className="py-20">
          <p className="display t-2">No pieces match these filters</p>
          <p className="lede mt-5 max-w-xl">Try another name or type. The showroom can also tell you about pieces not listed online.</p>
          <button type="button" onClick={reset} className="btn-solid mt-8">
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
