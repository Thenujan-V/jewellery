"use client";
import { useState } from "react";
import Photo from "@/components/Photo";
import { IconExpand } from "@/components/icons";
import type { ProductImage } from "@/data/products";
import { useFinePointer } from "@/lib/hooks";
import Lightbox from "./Lightbox";

/**
 * Main photo with a hover magnifier (fine pointers) and a full-screen lightbox with
 * pinch / wheel / button zoom and drag-to-pan. Thumbnails appear when a product has
 * more than one photograph.
 */
export default function ProductGallery({ images, title }: { images: ProductImage[]; title: string }) {
  const fine = useFinePointer();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const image = images[index];

  return (
    <div className="lg:w-[min(100%,calc(100vh-var(--header-h)-64px))] lg:min-w-[400px]">
      <div data-vt-target className="relative">
        <button
          type="button"
          className="group relative block w-full cursor-zoom-in overflow-hidden focus-visible:outline-offset-[-6px]"
          aria-label={`Open ${title} photo full screen`}
          onClick={() => setOpen(true)}
          onPointerMove={(e) => {
            if (!fine) return;
            const r = e.currentTarget.getBoundingClientRect();
            setLens({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onPointerLeave={() => setLens(null)}
        >
          <Photo
            image={image}
            priority
            sizes="(min-width: 1024px) 56vw, 100vw"
          />
          {/* magnified layer: the same photo scaled from the pointer position */}
          {fine && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 transition-opacity duration-200"
              style={{ opacity: lens ? 1 : 0 }}
            >
              <div
                className="absolute inset-0"
                style={{
                  transform: "scale(2.2)",
                  transformOrigin: lens ? `${lens.x}% ${lens.y}%` : "50% 50%",
                }}
              >
                <Photo image={image} sizes="(min-width: 1024px) 100vw, 100vw" />
              </div>
            </div>
          )}
        </button>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="press absolute right-4 top-4 grid h-12 w-12 place-items-center bg-ink/70 text-ivory fine:hover:bg-ink"
          aria-label="View full screen"
        >
          <IconExpand className="h-5 w-5" />
        </button>
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex gap-3" role="tablist" aria-label="Photos">
          {images.map((im, i) => (
            <button
              key={im.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Photo ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`press w-20 overflow-hidden border ${i === index ? "border-fg" : "border-transparent opacity-70"}`}
            >
              <Photo image={im} sizes="80px" />
            </button>
          ))}
        </div>
      )}

      <p className="note mt-3 px-5 sm:px-0">{fine ? "Hover to magnify, click for full screen" : "Tap to view full screen"}</p>

      <Lightbox images={images} index={index} open={open} onClose={() => setOpen(false)} onIndex={setIndex} title={title} />
    </div>
  );
}
