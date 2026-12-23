import Link from "next/link";
import { formatLKR, type CardProduct } from "@/data/model";
import Photo from "./Photo";
import Tilt from "./Tilt";

/** Photograph, name, price. `large` fills a double cell in the catalogue grid. */
export default function ProductCard({ product, sizes, priority, large }: { product: CardProduct; sizes?: string; priority?: boolean; large?: boolean }) {
  return (
    <Link href={`/jewellery/${product.slug}/`} className="group flex h-full flex-col">
      <Tilt className={large ? "aspect-square lg:aspect-auto lg:min-h-0 lg:flex-1" : "aspect-square"} max={6}>
        <div data-vt className="h-full overflow-hidden">
          <Photo
            image={product.image}
            sizes={sizes}
            priority={priority}
            className="!aspect-auto h-full transition-transform duration-700 ease-out fine:group-hover:scale-[1.05]"
            imgClassName="crop-foot"
          />
        </div>
      </Tilt>
      <h3 className={`mt-4 font-display leading-[1.15] tracking-[-0.01em] ${large ? "text-[22px] lg:text-[34px]" : "text-[19px] sm:text-[22px]"}`}>{product.title}</h3>
      <p className="mt-1.5 flex flex-wrap justify-between gap-x-4 text-sm">
        <span>{formatLKR(product.price)}</span>
        <span className="text-muted">{product.type}</span>
      </p>
    </Link>
  );
}
