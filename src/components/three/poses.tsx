"use client";
import type { Kit } from "./kit";
import Necklace from "./Necklace";
import { Bangle, Gimikki, PearPendant, SolitaireRing, WeddingBands } from "./pieces";
import type { ModelSlug } from "./models";

export type Pose = { Piece: (p: { kit: Kit }) => React.ReactNode; scale: number; y: number; rx: number; ry: number };

const LiteNecklace = ({ kit }: { kit: Kit }) => <Necklace kit={kit} lite />;

/** Each modelled catalogue piece, sized and turned to its best angle around the origin. */
export const POSES: Record<ModelSlug, Pose> = {
  "ring-01": { Piece: SolitaireRing, scale: 0.95, y: -0.05, rx: 0.55, ry: 0.45 },
  "gimikki-7": { Piece: Gimikki, scale: 1, y: 0, rx: 0.06, ry: 0.1 },
  "ring-couple-bands-24": { Piece: WeddingBands, scale: 1.05, y: 0.05, rx: 0.1, ry: 0 },
  "bangle-40": { Piece: Bangle, scale: 1.15, y: 0, rx: 1.12, ry: 0 },
  "pendant-175": { Piece: PearPendant, scale: 1.45, y: 0.05, rx: 0.05, ry: 0 },
};

/** The vitrine's five pieces, one per jewellery type, in the order the hero presents them. */
export const VITRINE: Pose[] = [
  { ...POSES["ring-01"], scale: 0.82 },
  { Piece: LiteNecklace, scale: 0.44, y: 0.32, rx: 0.12, ry: 0 },
  { ...POSES["gimikki-7"], scale: 0.86 },
  { ...POSES["bangle-40"], scale: 0.98 },
  { ...POSES["pendant-175"], scale: 1.2 },
];
