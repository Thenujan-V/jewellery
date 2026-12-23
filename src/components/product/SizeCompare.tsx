import { CARD, pieceOutline } from "@/lib/measure";

const fmt = (n: number) => String(Math.round(n * 100) / 100);

/**
 * The piece's listed measurements drawn to scale beside a standard bank card, both standing on the
 * same line. The SVG works in millimetres, so the proportions are exact (no screen can be told its
 * real pixel size, so this is "to scale", not "actual size"). Renders nothing when the listing has
 * no usable measurements: see pieceOutline.
 */
export default function SizeCompare({ type, specs, className = "" }: { type: string; specs: { label: string; value: string }[]; className?: string }) {
  const o = pieceOutline(type, specs);
  if (!o) return null;

  const pw = o.kind === "rect" ? o.width : o.diameter;
  const ph = o.kind === "rect" ? o.length : o.diameter;
  const pad = 3;
  const gap = 16;
  const tick = 6; // room for the dimension marks beside and below the piece
  const W = pad + CARD.w + gap + pw + tick + pad;
  const H = pad + Math.max(CARD.h, ph) + tick + pad;
  const ground = H - pad - tick;
  const px = pad + CARD.w + gap;
  const py = ground - ph;
  const line = { vectorEffect: "non-scaling-stroke" as const, strokeWidth: 1 };

  const pieceText = o.kind === "rect" ? `${fmt(o.length)} × ${fmt(o.width)} mm` : `${o.label.toLowerCase()} ${fmt(o.diameter)} mm`;
  const spoken = o.kind === "rect" ? `${fmt(o.length)} by ${fmt(o.width)} millimetres` : `${fmt(o.diameter)} millimetres across`;

  return (
    <figure className={className}>
      <svg
        viewBox={`0 0 ${fmt(W)} ${fmt(H)}`}
        role="img"
        aria-label={`This piece, ${spoken}, drawn to scale beside a bank card, 85.6 by 54 millimetres.`}
        className="block h-auto w-full max-w-[440px]"
      >
        {/* the card, with its chip so it reads as one at a glance */}
        <rect x={pad} y={ground - CARD.h} width={CARD.w} height={CARD.h} rx={CARD.r} className="fill-none stroke-fg/35" {...line} />
        <rect x={pad + 9} y={ground - CARD.h + 18} width={11} height={8.5} rx={1.2} className="fill-none stroke-fg/20" {...line} />

        {/* the piece */}
        {o.kind === "rect" ? (
          <rect x={px} y={py} width={pw} height={ph} className="fill-accent/[0.12] stroke-accent" {...line} />
        ) : (
          <circle cx={px + pw / 2} cy={py + ph / 2} r={pw / 2} className="fill-accent/[0.12] stroke-accent" {...line} />
        )}
        {/* dimension marks: height beside the piece, width below it */}
        <g className="fill-none stroke-accent/70" {...line}>
          <path d={`M${px + pw + 3} ${py} V${ground} M${px + pw + 1.8} ${py} H${px + pw + 4.2} M${px + pw + 1.8} ${ground} H${px + pw + 4.2}`} />
          <path d={`M${px} ${ground + 3} H${px + pw} M${px} ${ground + 1.8} V${ground + 4.2} M${px + pw} ${ground + 1.8} V${ground + 4.2}`} />
        </g>
      </svg>
      <figcaption className="mt-4 grid gap-1 text-[15px]">
        <span>
          <span className="mr-2 inline-block h-2.5 w-2.5 bg-accent align-middle" aria-hidden />
          This piece, {pieceText}
        </span>
        <span className="text-muted">
          <span className="mr-2 inline-block h-2.5 w-2.5 border border-fg/40 align-middle" aria-hidden />
          Bank card, 85.6 × 54 mm
        </span>
        <span className="note mt-2">Drawn to scale. The outline shows the listed measurements, not the exact shape.</span>
      </figcaption>
    </figure>
  );
}
