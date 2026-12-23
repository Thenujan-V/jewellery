/**
 * Catalogue pieces that have a 3D study (see pieces.tsx). No three.js here, so server pages can
 * ask whether a piece has one without pulling the 3D code into their bundle.
 */
export const MODELLED = ["ring-01", "gimikki-7", "ring-couple-bands-24", "bangle-40", "pendant-175"] as const;
export type ModelSlug = (typeof MODELLED)[number];
export const hasModel = (slug: string): slug is ModelSlug => (MODELLED as readonly string[]).includes(slug);
