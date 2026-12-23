"use client";
import { useEffect, useRef, useState } from "react";
import PieceStage, { type StoryView } from "@/components/exhibit/PieceStage";
import type { ModelSlug } from "@/components/three/models";
import type { ProductImage, Turntable } from "@/data/model";
import { useMedia } from "@/lib/hooks";

/**
 * The piece page as a short film on large screens: the photograph holds still in its column while
 * the details pass beside it in chapters, and each chapter moves the camera (whole piece → up close
 * → whole piece). Chapters are the children marked `data-chapter`, with `data-view` naming what the
 * stage should show while that chapter crosses the middle of the window.
 *
 * Driven by an IntersectionObserver, not the scroll position, so every camera move plays to the
 * end however the visitor scrolls, and never stops halfway. On phones, and with reduced motion,
 * the chapters are a plain stacked page (their heights come from the `film:lg:` variant) and the
 * camera stays where the visitor puts it.
 */
export default function PieceStory({
  image,
  title,
  model,
  turntable,
  children,
}: {
  image: ProductImage;
  title: string;
  model?: ModelSlug;
  turntable?: Turntable;
  children: React.ReactNode;
}) {
  const details = useRef<HTMLDivElement>(null);
  const desktop = useMedia("(min-width: 1024px)"); // same breakpoint as the film layouts (lib/film.ts)
  const [story, setStory] = useState<StoryView | undefined>(undefined);

  useEffect(() => {
    const root = details.current;
    if (!root || !desktop || !document.documentElement.classList.contains("motion-ok")) {
      setStory(undefined);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setStory(((e.target as HTMLElement).dataset.view as StoryView) || "photo");
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    root.querySelectorAll("[data-chapter]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [desktop]);

  return (
    <div className="mt-5 grid gap-10 lg:mt-0 lg:grid-cols-[58%_minmax(0,1fr)] lg:gap-0">
      <div className="-mx-5 sm:mx-0 lg:sticky lg:top-[calc(var(--header-h)+18px)] lg:self-start">
        <PieceStage image={image} title={title} model={model} turntable={turntable} story={story} />
      </div>
      <div ref={details} className="lg:pl-[4.5vw]">
        {children}
      </div>
    </div>
  );
}
