"use client";
import Link from "next/link";
import { useState } from "react";
import { categories } from "@/data/categories";
import { curatedBySlug as productBySlug } from "@/data/curated";
import type { Counts } from "@/data/products";
import Photo from "./Photo";

/** The five collections as a typographic index; the photograph beside it follows the pointer or focus. */
export default function CollectionList({
  counts,
  size = "page",
  onNavigate,
  armed = true,
}: {
  counts: Counts;
  size?: "page" | "menu";
  onNavigate?: () => void;
  armed?: boolean;
}) {
  const [active, setActive] = useState(0);
  const menu = size === "menu";
  return (
    <div className={`grid gap-8 ${menu ? "grid-cols-[1fr_auto] gap-16" : "lg:grid-cols-[1.35fr_1fr] lg:gap-[7vw]"}`}>
      <ul className={menu ? "" : "border-t border-fg/20"}>
        {categories.map((c, i) => (
          <li key={c.id} className={menu ? "" : "border-b border-fg/20"}>
            <Link
              href={c.href}
              onClick={onNavigate}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              onFocus={() => setActive(i)}
              className={`group flex items-center gap-5 ${menu ? "py-1.5" : "py-4 lg:py-5"}`}
            >
              {!menu && (
                <span data-vt className="block w-16 shrink-0 overflow-hidden sm:w-20 lg:hidden">
                  <Photo image={productBySlug(c.cover)!.images[0]} sizes="80px" imgClassName="crop-foot" />
                </span>
              )}
              <span
                className={`display transition-[transform,opacity] duration-300 ease-out fine:group-hover:translate-x-3 ${menu ? "text-[clamp(1.9rem,2.7vw,2.7rem)] !leading-[1.15]" : "t-2"} ${
                  i === active ? "" : "lg:opacity-55"
                }`}
              >
                {menu ? c.short : c.name}
              </span>
              <span className="note ml-auto shrink-0">{counts[c.id]} pieces</span>
            </Link>
          </li>
        ))}
        {menu && (
          <li className="pt-5">
            <Link href="/collections/" onClick={onNavigate} className="link text-[15px]">All jewellery</Link>
          </li>
        )}
      </ul>
      <div aria-hidden className={`relative overflow-hidden ${menu ? "aspect-square w-[320px]" : "hidden aspect-[4/5] lg:block"}`}>
        {armed &&
          categories.map((c, i) => (
            <div key={c.id} className={`absolute inset-0 transition-opacity duration-300 ${i === active ? "opacity-100" : "opacity-0"}`}>
              <Photo image={productBySlug(c.cover)!.images[0]} sizes={menu ? "320px" : "40vw"} className="!aspect-auto h-full" imgClassName="crop-foot" />
            </div>
          ))}
      </div>
    </div>
  );
}
