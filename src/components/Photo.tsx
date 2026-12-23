import blur from "@/data/blur.json";
import type { ProductImage } from "@/data/model";

const AVIF = process.env.NEXT_PUBLIC_AVIF !== "0";
const base = "/images/products/";

type Props = {
  image: ProductImage;
  /** CSS sizes hint, e.g. "(min-width: 1024px) 33vw, 100vw" */
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  /** square by default; all source photos are square */
  draggable?: boolean;
};

/**
 * Responsive, layout-stable product photo.
 * Serves AVIF → WebP via <picture>, with a 16px blurred WebP placeholder painted
 * behind the image so nothing shifts or flashes while it loads.
 */
export default function Photo({
  image,
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw",
  priority,
  className = "",
  imgClassName = "",
  draggable = false,
}: Props) {
  const { src, w, alt, tone } = image;
  const sm = Math.min(480, w);
  const set = (ext: string) =>
    w > 480 ? `${base}${src}-sm.${ext} ${sm}w, ${base}${src}-lg.${ext} ${w}w` : `${base}${src}-lg.${ext} ${w}w`;
  const placeholder = (blur as Record<string, string>)[src];

  return (
    <picture
      className={`relative block aspect-square overflow-hidden bg-velvet ${className}`}
      style={
        placeholder
          ? { backgroundImage: `url(${placeholder})`, backgroundSize: "cover", backgroundPosition: "center" }
          : tone
            ? { backgroundColor: tone }
            : undefined
      }
    >
      {AVIF && <source type="image/avif" srcSet={set("avif")} sizes={sizes} />}
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${base}${src}-lg.webp`}
        width={w}
        height={w}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        draggable={draggable}
        className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`}
      />
    </picture>
  );
}
