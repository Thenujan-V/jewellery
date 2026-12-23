"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { categories } from "@/data/categories";
import { shop, whatsappLink } from "@/data/shop";
import { useEscape, useFocusTrap, useScrollLock } from "@/lib/hooks";
import CollectionList from "./CollectionList";
import SearchOverlay from "./SearchOverlay";
import type { Counts } from "@/data/products";
import { IconChevron, IconMenu, IconSearch, IconX } from "./icons";

const links = [
  { href: "/about/", label: "About" },
  { href: "/customize/", label: "Customize" },
  { href: "/contact/", label: "Contact" },
];

export default function SiteHeader({ counts }: { counts: Counts }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [search, setSearch] = useState<{ open: boolean; viaKeyboard: boolean }>({ open: false, viaKeyboard: false });
  const [dropUsed, setDropUsed] = useState(false); // the panel's photographs load on first use
  const closeTimer = useRef<number>(0);
  const hovering = useRef(false);
  const drop = useRef<HTMLDivElement>(null);
  const chrome = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // close menus on navigation
  useEffect(() => {
    setMenuOpen(false);
    setDropOpen(false);
  }, [pathname]);

  // "/" or Ctrl/Cmd+K opens search instantly (keyboard-initiated: no animation)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) {
        // another dialog (e.g. the photo viewer) is on top: search would open unseen behind it
        if (document.querySelector('[role="dialog"][aria-hidden="false"]')) return;
        e.preventDefault();
        setSearch({ open: true, viaKeyboard: true });
      }
    };
    const onOpen = () => setSearch({ open: true, viaKeyboard: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("nk:search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("nk:search", onOpen);
    };
  }, []);

  // the drawer only exists below lg: close it if the window grows past that
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => mq.matches && setMenuOpen(false);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useScrollLock(menuOpen);
  useFocusTrap(menuOpen, chrome);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useEscape(menuOpen, closeMenu);
  const closeDrop = useCallback(() => setDropOpen(false), []);
  useEscape(dropOpen, closeDrop);
  useEffect(() => {
    if (!dropOpen) return;
    setDropUsed(true);
    const onDown = (e: PointerEvent) => !drop.current?.contains(e.target as Node) && setDropOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [dropOpen]);

  const inCollections = pathname?.startsWith("/collections") || pathname?.startsWith("/jewellery");

  // Hover opens the menu for a mouse only; touch and keyboard use the button's click.
  const openDrop = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    hovering.current = true;
    window.clearTimeout(closeTimer.current);
    setDropOpen(true);
  };
  const scheduleClose = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    hovering.current = false;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setDropOpen(false), 140);
  };

  // product pages are ivory from the very top, so the bar needs its own ground there
  const solid = scrolled || menuOpen || dropOpen || !!pathname?.startsWith("/jewellery");
  const item = "press relative inline-flex h-[var(--header-h)] items-center px-3.5 text-[15px] xl:px-4";
  const mark = (on: boolean) => `link-u ${on ? "!bg-[length:100%_1px]" : ""}`;

  return (
    <>
      <div ref={chrome} className="theme-ink">
        <header className="fixed inset-x-0 top-0 z-50 text-fg">
          <div aria-hidden className={`absolute inset-0 bg-bg transition-opacity duration-300 ${solid ? "opacity-[0.97]" : "opacity-0"}`} />
          <div aria-hidden className={`absolute inset-0 bg-gradient-to-b from-bg/70 to-transparent transition-opacity duration-300 ${solid ? "opacity-0" : ""}`} />
          <div className="shell relative flex h-[var(--header-h)] items-center gap-6">
            <Link href="/" className="press shrink-0" aria-label={`${shop.legalName}, home`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/brand/logo-full.webp" width={1084} height={246} alt="Wellawatta Nithyakalyani Jewellery, since 1978" className="h-9 w-auto sm:h-10" />
            </Link>

            <nav aria-label="Main" className="ml-auto hidden items-center lg:flex">
              <div
                ref={drop}
                onPointerEnter={openDrop}
                onPointerLeave={scheduleClose}
                onBlur={(e) => {
                  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) closeDrop();
                }}
              >
                <button
                  type="button"
                  className={`${item} gap-1.5`}
                  aria-expanded={dropOpen}
                  aria-controls="collections-menu"
                  onClick={(e) => {
                    // a mouse click lands on a menu that hover already opened, so keep it open
                    const mouse = e.detail > 0 && hovering.current;
                    setDropOpen((v) => mouse || !v);
                  }}
                >
                  <span className={mark(!!inCollections)}>Collections</span>
                  <IconChevron className={`h-3.5 w-3.5 transition-transform duration-200 ease-out ${dropOpen ? "rotate-180" : ""}`} />
                </button>
                <div
                  id="collections-menu"
                  className={`absolute inset-x-0 top-full border-t border-fg/15 bg-bg transition-[opacity,transform,visibility] ease-out ${
                    dropOpen ? "visible translate-y-0 opacity-100 duration-200" : "invisible -translate-y-2 opacity-0 duration-150"
                  }`}
                >
                  <div className="shell py-10">
                    <CollectionList counts={counts} size="menu" onNavigate={closeDrop} armed={dropUsed} />
                  </div>
                </div>
              </div>
              <Link href="/collections/bridal/" className={item}>
                <span className={mark(pathname === "/collections/bridal/")}>Bridal</span>
              </Link>
              {links.map((l) => (
                <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined} className={item}>
                  <span className={mark(pathname === l.href)}>{l.label}</span>
                </Link>
              ))}
            </nav>

            <div className="ml-auto flex items-center lg:ml-0">
              <button
                type="button"
                aria-label="Search jewellery"
                className="press grid h-12 w-12 place-items-center"
                onClick={() => setSearch({ open: true, viaKeyboard: false })}
              >
                <IconSearch className="h-5 w-5" />
              </button>
              <a
                href={whatsappLink("Hello Nithyakalyani Jewellery, I would like to make an enquiry.")}
                target="_blank"
                rel="noopener noreferrer"
                className="press ml-2 hidden h-11 items-center border border-fg/35 px-5 text-[15px] fine:hover:border-fg sm:inline-flex"
              >
                Enquire
              </a>
              <button
                type="button"
                className="press -mr-3 grid h-12 w-12 place-items-center lg:hidden"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                onClick={() => setMenuOpen((v) => !v)}
              >
                {menuOpen ? <IconX className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </header>

        {/* Phone and tablet menu: a black sheet lowered from the bar */}
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          onClick={(e) => {
            if ((e.target as Element).closest("a")) closeMenu();
          }}
          aria-hidden={!menuOpen}
          inert={!menuOpen}
          className={`fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 flex flex-col overflow-y-auto overscroll-contain bg-bg px-5 pb-8 pt-4 text-fg transition-[clip-path,visibility] ease-drawer sm:px-8 lg:hidden ${
            menuOpen ? "visible duration-[420ms] [clip-path:inset(0_0_0_0)]" : "invisible duration-[260ms] [clip-path:inset(0_0_100%_0)]"
          }`}
        >
          {categories.map((c) => (
            <Link key={c.id} href={c.href} className="press display border-b border-fg/15 py-3 text-[clamp(2rem,9.5vw,3.4rem)] !leading-[1.15]">
              {c.short}
            </Link>
          ))}
          <div className="mt-6 grid grid-cols-2 gap-x-6 text-[17px]">
            <Link href="/collections/" className="press py-2.5">All jewellery</Link>
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="press py-2.5">{l.label}</Link>
            ))}
          </div>
          <div className="mt-auto grid gap-3 pt-8 sm:grid-cols-2">
            <a href={whatsappLink("Hello Nithyakalyani Jewellery, I would like to make an enquiry.")} target="_blank" rel="noopener noreferrer" className="btn-solid">
              WhatsApp {shop.whatsapp.display}
            </a>
            <a href={`tel:${shop.phones[0].tel}`} className="btn-line">Call {shop.phones[0].display}</a>
          </div>
        </nav>
      </div>

      <SearchOverlay
        open={search.open}
        instant={search.viaKeyboard}
        onClose={() => setSearch({ open: false, viaKeyboard: false })}
      />
    </>
  );
}
