import type { ProductImage } from "@/data/products";
import Breadcrumbs from "./Breadcrumbs";
import Drift from "./Drift";
import Photo from "./Photo";

/** Page opening: a large title on black, and one photograph standing the full height of the page's edge. */
export default function PageHero({
  lines,
  intro,
  crumbs,
  image,
  children,
}: {
  lines: string[];
  intro?: React.ReactNode;
  crumbs: { href?: string; label: string }[];
  image: ProductImage;
  children?: React.ReactNode;
}) {
  return (
    <section className="theme-ink relative lg:min-h-[max(620px,min(90svh,860px))]">
      <div className="shell flex flex-col pb-12 pt-[calc(var(--header-h)+24px)] lg:min-h-[inherit] lg:justify-between lg:pb-14 lg:pt-[calc(var(--header-h)+34px)]">
        <Breadcrumbs items={crumbs} />
        <div className="mt-14 lg:mt-10 lg:w-[52%] lg:pr-8">
          <h1 className="display t-hero !text-[clamp(3rem,7vw,7.4rem)]">
            {lines.map((l, i) => (
              <span key={l} className="nk-rise block" style={{ "--i": i } as React.CSSProperties}>
                {l}{" "}
              </span>
            ))}
          </h1>
          {intro && <div className="nk-rise lede mt-7 max-w-xl [--i:2]">{intro}</div>}
          {children}
        </div>
      </div>
      <div data-vt-target className="nk-rise aspect-[5/4] overflow-hidden [--i:1] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[42%]">
        <Drift className="h-full" amount={4}>
          <Photo image={image} priority sizes="(min-width: 1024px) 60vw, 125vw" className="!aspect-auto h-full" imgClassName="crop-foot" />
        </Drift>
        {/* keeps the navigation legible where it crosses the photograph */}
        <div aria-hidden className="absolute inset-x-0 top-0 hidden h-40 bg-gradient-to-b from-bg/85 to-transparent lg:block" />
      </div>
    </section>
  );
}
