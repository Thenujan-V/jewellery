"use client";
import { useEffect, useState } from "react";
import { IconWhatsApp } from "@/components/icons";
import { pieceEnquiry } from "@/lib/enquiry";

/**
 * Keeps the enquiry within reach once the piece's own Enquire button has scrolled away: a bar
 * along the foot of the screen on phones, a panel that stays at the foot of the details column
 * on large screens. It steps aside while the enquiry form or the footer is in view.
 *
 * Place it last in the details column: on large screens it is `sticky` there.
 */
export default function EnquireBar({ title, sku, price }: { title: string; sku: string; price: string }) {
  const [past, setPast] = useState(false); // the main Enquire button is above the window
  const [aside, setAside] = useState(false); // the form or the footer is on screen
  const [url, setUrl] = useState("");

  useEffect(() => {
    setUrl(window.location.href.split("#")[0]);
    const main = document.getElementById("piece-enquire");
    const others = [document.getElementById("enquire"), document.querySelector("footer")].filter(Boolean) as Element[];
    const seen = new Set<Element>();
    const b = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
      setAside(seen.size > 0);
    });
    others.forEach((el) => b.observe(el));
    // read from the position, not an observer: a jump (an anchor, a restored scroll) can carry the
    // button from below the window to above it without it ever crossing into view
    let raf = 0;
    const check = () => {
      raf = 0;
      if (main) setPast(main.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => (raf ||= requestAnimationFrame(check));
    check();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    return () => {
      b.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  const show = past && !aside;
  const links = pieceEnquiry({ title, sku, price, url });

  return (
    <div
      inert={!show}
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-30 transition-[transform,opacity] motion-reduce:!translate-y-0 lg:sticky lg:inset-x-auto lg:bottom-6 lg:z-10 lg:mt-12 ${
        show ? "translate-y-0 opacity-100 duration-[220ms] ease-out" : "pointer-events-none translate-y-full opacity-0 duration-[160ms] ease-out lg:translate-y-3"
      }`}
    >
      <div className="flex items-center gap-3 border-t border-fg/15 bg-bg/95 px-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md sm:px-8 lg:gap-5 lg:border lg:bg-raise/95 lg:p-4 lg:pl-5">
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[17px] leading-tight lg:text-xl">{title}</p>
          <p className="mt-0.5 text-[13px] text-muted">{price}</p>
        </div>
        <a href={links.email} className="btn-line !min-h-[46px] shrink-0 !px-4 text-sm">
          Email
        </a>
        <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-solid !min-h-[46px] shrink-0 !px-4 text-sm lg:!px-5">
          <IconWhatsApp className="h-[18px] w-[18px]" /> Enquire
        </a>
      </div>
    </div>
  );
}
