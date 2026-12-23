/**
 * Reading the shop's listed measurements, and how far a photograph can be enlarged.
 * Nothing here estimates or converts: a value is used only when the listing states it in mm.
 */

type Spec = { label: string; value: string };

/** "8 mm", "08 mm", "6.5 mm", "5.10 mm" → millimetres. Inches ("18\"", "15\" + 1\"") and bare numbers (ring sizes) → null. */
export function parseMm(value: string): number | null {
  const m = /^\s*(\d+(?:\.\d+)?)\s*mm\s*$/i.exec(value);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return n > 0 ? n : null;
}

/** A standard bank card, ISO/IEC 7810 ID-1, used as the size reference. */
export const CARD = { w: 85.6, h: 54, r: 3.18 } as const;

/** Largest piece outline drawn beside the card: anything bigger would dwarf it and is better read as a number. */
const MAX_MM = 90;

export type Outline =
  | { kind: "rect"; length: number; width: number }
  | { kind: "circle"; diameter: number; label: string };

/**
 * The piece's footprint from its listed measurements: Length × Width as a rectangle, or a
 * Diameter as a circle. Null when the listing has no pair of mm measurements, when the piece is a
 * ring (its "Size" has no stated system), or when it is longer than the card can sensibly sit beside.
 */
export function pieceOutline(type: string, specs: Spec[]): Outline | null {
  if (type === "Rings") return null;
  const mm = (label: string) => {
    const s = specs.find((r) => r.label.toLowerCase() === label);
    return s ? parseMm(s.value) : null;
  };
  const length = mm("length");
  const width = mm("width");
  const dia = mm("diameter");
  const inner = mm("inner diameter");

  let out: Outline | null = null;
  if (length && width) out = { kind: "rect", length, width };
  else if (dia) out = { kind: "circle", diameter: dia, label: "Diameter" };
  else if (inner) out = { kind: "circle", diameter: inner, label: "Inner diameter" };
  if (!out) return null;
  const biggest = out.kind === "rect" ? Math.max(out.length, out.width) : out.diameter;
  return biggest <= MAX_MM ? out : null;
}

/** How many photo pixels may be spread over one CSS pixel before a photo looks soft. */
export const SOFTNESS = 1.5;

/** The most a `w`-pixel photo shown `shown` CSS pixels wide can be enlarged. Never below 1. */
export function maxZoom(w: number, shown: number) {
  if (!shown) return 1;
  return Math.max(1, (SOFTNESS * w) / shown);
}
