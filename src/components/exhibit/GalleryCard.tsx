import Link from "next/link";
import { formatLKR, type CardProduct, type JewelleryType } from "@/data/model";
import Photo from "../Photo";
import Tilt from "../Tilt";
import { IconArrow } from "../icons";

/** Shorter names for the exhibition's labels. The data (and the URL) keep the full type. */
export const typeLabel = (t: JewelleryType) => (t === "Bangles & Bracelets" ? "Bracelets" : t);

/**
 * An exhibition piece: the photograph leans towards the pointer while a small plate stands off
 * it in depth, and the photo moves in towards the jewellery. On touch it is a still card.
 * `rise` plays the site's lift-in reveal when the card scrolls into view; `i` staggers it.
 */
export default function GalleryCard({
  product,
  sizes,
  priority,
  large,
  rise = true,
  i = 0,
  className = "",
}: {
  product: CardProduct;
  sizes?: string;
  priority?: boolean;
  large?: boolean;
  rise?: boolean;
  i?: number;
  className?: string;
}) {
  return (
    <Link
      href={`/jewellery/${product.slug}/`}
      data-rise={rise ? "" : undefined}
      style={{ "--i": i } as React.CSSProperties}
      className={`group flex h-full flex-col ${className}`}
    >
      <Tilt depth className={large ? "aspect-square lg:aspect-auto lg:min-h-0 lg:flex-1" : "aspect-square"} max={10}>
        <div data-vt className="h-full overflow-hidden">
          <Photo
            image={product.image}
            sizes={sizes}
            priority={priority}
            className="!aspect-auto h-full origin-[50%_38%] transition-transform duration-[1400ms] ease-out fine:group-hover:scale-[1.14]"
            imgClassName="crop-foot"
          />
        </div>
        {/* stands off the photograph in depth while the card leans */}
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-4 left-4 hidden items-center gap-2 bg-ink/75 px-3.5 py-2 text-[13px] text-ivory opacity-0 backdrop-blur-sm transition-[opacity,transform] duration-500 ease-out [transform:translate3d(0,10px,40px)] fine:flex fine:group-hover:opacity-100 fine:group-hover:[transform:translate3d(0,0,40px)]"
        >
          View piece <IconArrow className="h-3.5 w-3.5" />
        </span>
      </Tilt>
      <h3 className={`mt-4 font-display leading-[1.15] tracking-[-0.01em] transition-transform duration-500 ease-out fine:group-hover:translate-x-1.5 ${large ? "text-[22px] lg:text-[34px]" : "text-[19px] sm:text-[22px]"}`}>
        {product.title}
      </h3>
      <p className="mt-1.5 flex flex-wrap justify-between gap-x-4 text-sm">
        <span>{formatLKR(product.price)}</span>
        <span className="text-muted">{typeLabel(product.type)}</span>
      </p>
    </Link>
  );
}
