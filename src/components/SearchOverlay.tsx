"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { categoryById } from "@/data/categories";
import { curated } from "@/data/curated";
import { formatLKR, searchCards, toCard, type CardProduct } from "@/data/model";
import { useEscape, useFocusTrap, useScrollLock } from "@/lib/hooks";
import Photo from "./Photo";
import { IconSearch, IconX } from "./icons";

const curatedCards = curated.map(toCard);
const featured = curatedCards.filter((p) => p.featured);

/** The whole catalogue, fetched once per visit the first time search opens. */
let indexRequest: Promise<CardProduct[]> | null = null;
const loadIndex = () =>
  (indexRequest ??= fetch("/search-index.json")
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .catch((e) => {
      indexRequest = null; // try again next time
      throw e;
    }));

const suggestions = ["Pendant", "Bridal necklace", "Diamond studs", "Bangle", "Kids earstuds", "Pathakkam"];

export default function SearchOverlay({
  open,
  instant,
  onClose,
}: {
  open: boolean;
  instant: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [armed, setArmed] = useState(false); // render results (and their thumbnails) only once opened
  const [index, setIndex] = useState<CardProduct[] | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const query = q.trim();
  // until the full index arrives, search the pieces bundled with the page
  const matches = useMemo(() => (query ? searchCards(query, index ?? curatedCards) : featured), [query, index]);
  const results = matches.slice(0, query ? 8 : 6);
  const allHref = `/collections/?q=${encodeURIComponent(query)}`;

  useScrollLock(open);
  useFocusTrap(open, dialog);
  useEscape(open, onClose);

  useEffect(() => {
    if (open) {
      setArmed(true);
      loadIndex().then(setIndex, () => {});
      setActive(0);
      requestAnimationFrame(() => input.current?.focus());
    }
  }, [open]);

  useEffect(() => setActive(0), [q]);

  const move = (to: number) => {
    const next = Math.max(0, Math.min(to, results.length - 1));
    setActive(next);
    list.current?.children[next]?.scrollIntoView({ block: "nearest" });
  };

  const go = (slug: string) => {
    onClose();
    router.push(`/jewellery/${slug}/`);
  };

  const dur = instant ? "duration-0" : "duration-200";

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label="Search jewellery"
      aria-hidden={!open}
      inert={!open}
      className={`theme-ivory fixed inset-0 z-[70] !bg-transparent transition-opacity ${dur} ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div className="absolute inset-0 bg-ink/70" onClick={onClose} />
      <div className={`relative max-h-[100dvh] overflow-y-auto overscroll-contain bg-bg transition-transform ease-out ${dur} ${open ? "translate-y-0" : "-translate-y-4"}`}>
        <div className="shell pb-8 pt-5 lg:pb-12">
          <form
            className="flex items-center gap-4 border-b border-fg/30 focus-within:border-fg"
            onSubmit={(e) => {
              e.preventDefault();
              if (results[active]) go(results[active].slug);
              else {
                onClose();
                router.push(allHref);
              }
            }}
          >
            <IconSearch className="h-6 w-6 shrink-0 text-muted" />
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  move(active + 1);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  move(active - 1);
                }
              }}
              placeholder="Search by name"
              className="h-20 w-full min-w-0 bg-transparent font-display text-[clamp(1.6rem,4vw,3.2rem)] tracking-[-0.02em] text-fg outline-none focus-visible:!outline-none placeholder:text-fg/35"
              aria-label="Search by jewellery name"
              role="combobox"
              aria-expanded={open}
              aria-autocomplete="list"
              aria-controls="search-results"
              aria-activedescendant={armed && results[active] ? `search-option-${results[active].slug}` : undefined}
              autoComplete="off"
            />
            <button type="button" onClick={onClose} aria-label="Close search" className="press grid h-12 w-12 shrink-0 place-items-center">
              <IconX className="h-6 w-6" />
            </button>
          </form>

          {!query && (
            <div className="mt-4 flex flex-wrap gap-x-5">
              {suggestions.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => setQ(s)}>{s}</button>
              ))}
            </div>
          )}

          <div className="mt-5 lg:grid lg:grid-cols-[1fr_minmax(0,340px)] lg:gap-16">
            <div>
              <p className="note">{!query ? "Featured pieces" : index ? `${matches.length} match${matches.length === 1 ? "" : "es"}` : "Searching the catalogue…"}</p>
              <ul ref={list} id="search-results" className="mt-2 max-h-[52dvh] overflow-y-auto overscroll-contain border-t border-fg/15" role="listbox">
                {armed && results.map((p, i) => (
                  <li key={p.slug} id={`search-option-${p.slug}`} role="option" aria-selected={i === active} className="border-b border-fg/15">
                    <Link
                      href={`/jewellery/${p.slug}/`}
                      onClick={onClose}
                      onMouseEnter={() => setActive(i)}
                      className={`flex items-center gap-4 py-2 pr-3 ${i === active ? "bg-raise" : ""}`}
                    >
                      <Photo image={p.image} sizes="64px" className="h-14 w-14 shrink-0" imgClassName="crop-foot" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-lg leading-snug">{p.title}</span>
                        <span className="note block truncate">{p.categories.map((c) => categoryById(c)?.short).join(", ")} · {p.type}</span>
                      </span>
                      <span className="hidden text-sm text-muted sm:block">{formatLKR(p.price)}</span>
                    </Link>
                  </li>
                ))}
                {query && index && results.length === 0 && (
                  <li className="py-8 text-muted">
                    Nothing matches “{query}”. Try “necklace”, “ring” or “earstud”, or{" "}
                    <Link href="/contact/" onClick={onClose} className="link text-fg">ask the showroom</Link>.
                  </li>
                )}
              </ul>
              {query && index && matches.length > results.length && (
                <Link href={allHref} onClick={onClose} className="link mt-5 inline-block">View all {matches.length} matches</Link>
              )}
            </div>
            <div aria-hidden className="hidden lg:block">
              {armed && results[active] && <Photo key={results[active].slug} image={results[active].image} sizes="340px" />}
              <p className="note mt-4">
                Press <kbd className="border border-fg/25 px-1.5 font-sans">/</kbd> anywhere to search, arrows to move, Enter to open.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
