import Link from "next/link";
import type { Category } from "@/data/categories";
import { productBySlug, productsIn } from "@/data/products";
import Photo from "./Photo";
import Tilt from "./Tilt";

/** A collection as a tall photograph with its name set beneath it. */
export default function CollectionCard({ category, sizes = "(min-width: 1024px) 24vw, 92vw", className = "" }: { category: Category; sizes?: string; className?: string }) {
  const count = productsIn(category.id).length;
  return (
    <Link href={category.href} className={`group block ${className}`}>
      <Tilt className="aspect-[4/5]">
        <div data-vt data-wipe className="h-full overflow-hidden">
          <div className="h-full">
            <Photo
              image={productBySlug(category.cover)!.images[0]}
              sizes={sizes}
              className="!aspect-auto h-full transition-transform duration-700 ease-out fine:group-hover:scale-[1.04]"
              imgClassName="crop-foot"
            />
          </div>
        </div>
      </Tilt>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="display t-3">{category.short}</h3>
        <span className="note shrink-0">{count} piece{count === 1 ? "" : "s"}</span>
      </div>
    </Link>
  );
}
