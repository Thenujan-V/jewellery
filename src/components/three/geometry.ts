import * as THREE from "three";

type P = [number, number, number];

/** Flat-shaded solid from triangles; winding is corrected assuming a convex shape around the origin. */
function faceted(tris: [P, P, P][]) {
  const pos: number[] = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const n = new THREE.Vector3(), m = new THREE.Vector3();
  for (const [p, q, r] of tris) {
    a.set(...p); b.set(...q); c.set(...r);
    n.crossVectors(b.clone().sub(a), c.clone().sub(a));
    m.copy(a).add(b).add(c);
    if (n.dot(m) < 0) pos.push(...p, ...r, ...q);
    else pos.push(...p, ...q, ...r);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/**
 * Round brilliant cut, radius 1, table facing +Z: table, star, kite and girdle facets on the
 * crown; mains and lower halves on the pavilion. `shape` bends the outline (pear, oval).
 */
export function brilliant(shape: (x: number, y: number) => [number, number] = (x, y) => [x, y]) {
  const at = (r: number, deg: number, z: number): P => {
    const t = (deg * Math.PI) / 180;
    const [x, y] = shape(Math.cos(t) * r, Math.sin(t) * r);
    return [x, y, z];
  };
  const tris: [P, P, P][] = [];
  const culet: P = [0, 0, -0.84];
  const top: P = [0, 0, 0.36];
  for (let i = 0; i < 8; i++) {
    const d = i * 45;
    const table = at(0.56, d, 0.36), tableN = at(0.56, d + 45, 0.36);
    const mid = at(0.8, d + 22.5, 0.2), midP = at(0.8, d - 22.5, 0.2);
    const g0 = at(1, d, 0.03), g1 = at(1, d + 22.5, 0.03), g2 = at(1, d + 45, 0.03);
    const l0 = at(1, d, -0.03), l1 = at(1, d + 22.5, -0.03), l2 = at(1, d + 45, -0.03);
    const low = at(0.42, d + 22.5, -0.54), lowP = at(0.42, d - 22.5, -0.54);
    tris.push(
      [top, table, tableN], // table
      [table, tableN, mid], // star
      [table, midP, g0], [table, g0, mid], // kite
      [mid, g0, g1], [mid, g1, g2], // upper girdle
      [g0, l0, g1], [g1, l0, l1], [g1, l1, g2], [g2, l1, l2], // girdle
      [culet, lowP, l0], [culet, l0, low], // pavilion main
      [low, l0, l1], [low, l1, l2] // lower girdle
    );
  }
  return faceted(tris);
}

/**
 * What you see inside a cut stone: a shallow bowl of many small facets, each tilted its own
 * way, so every one mirrors a different part of the studio. This is what makes a stone flash
 * as it turns. Radius 1, facing +Z.
 */
export function brilliance(shape: (x: number, y: number) => [number, number] = (x, y) => [x, y], seg = 16) {
  const rings: [number, number, number][] = [
    // radius, depth, angular offset (in half segments)
    [0.26, -0.15, 0], [0.5, 0, 1], [0.74, -0.13, 0], [0.98, 0.1, 1],
  ];
  const pt = (k: number, i: number): P => {
    const [r, z, o] = rings[k];
    const t = ((i + o / 2) / seg) * Math.PI * 2;
    // alternate facets step up and down, like the arrows in a round brilliant
    const wob = (i % 2 ? 1 : -1) * (k === 3 ? 0 : 0.07);
    const [x, y] = shape(Math.cos(t) * r, Math.sin(t) * r);
    return [x, y, z + wob];
  };
  const pos: number[] = [];
  const tri = (a: P, b: P, c: P) => {
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
    pos.push(...a, ...(up ? b : c), ...(up ? c : b));
  };
  for (let i = 0; i < seg; i++) {
    tri([0, 0, -0.06], pt(0, i), pt(0, i + 1));
    for (let k = 0; k < 3; k++) {
      // neighbouring rings are half a step apart; fill the zigzag between them
      const [a, b] = rings[k][2] === 0 ? [k, k + 1] : [k + 1, k];
      tri(pt(a, i), pt(a, i + 1), pt(b, i));
      tri(pt(b, i), pt(b, i + 1), pt(a, i + 1));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Only the lower half of a brilliant: the cone of facets visible from the side of an open setting. */
export function pavilion() {
  const g = brilliant();
  const src = g.getAttribute("position").array as Float32Array;
  const keep: number[] = [];
  for (let i = 0; i < src.length; i += 9) if (Math.max(src[i + 2], src[i + 5], src[i + 8]) <= 0.031) keep.push(...src.subarray(i, i + 9));
  g.dispose();
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(keep, 3));
  out.computeVertexNormals();
  return out;
}

export const pearShape = (x: number, y: number): [number, number] => [x * (y > 0 ? 1 - 0.55 * y * y : 1), y > 0 ? y * 1.55 : y];

/** A chased gold leaf / lotus petal: length 1 along +Y from the origin, ridged, cupped forward. */
export function petal(width = 0.42, tip = 1.25, cup = 0.14, crease = 0.1) {
  const U = 18, V = 10;
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= U; i++) {
    const u = i / U;
    const w = width * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.82)), 0.85) * (1 - 0.18 * Math.pow(u, tip * 2));
    for (let j = 0; j <= V; j++) {
      const s = (j / V) * 2 - 1;
      const ridge = (1 - Math.pow(Math.abs(s), 1.35)) * crease * Math.sin(Math.PI * Math.min(1, u + 0.08));
      const rim = Math.pow(Math.abs(s), 6) * 0.035; // raised edge catches a line of light
      pos.push(s * w, u, ridge + rim + cup * u * u);
    }
  }
  const row = V + 1;
  for (let i = 0; i < U; i++)
    for (let j = 0; j < V; j++) {
      const a = i * row + j;
      idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Instance matrix from a position, an orthonormal frame and a scale. */
export function frame(p: THREE.Vector3, x: THREE.Vector3, y: THREE.Vector3, z: THREE.Vector3, s: number | P) {
  const [sx, sy, sz] = typeof s === "number" ? [s, s, s] : s;
  return new THREE.Matrix4().makeBasis(x, y, z).scale(new THREE.Vector3(sx, sy, sz)).setPosition(p);
}
/** Instance matrix from position, Euler rotation and scale. */
export function place(p: P, r: P = [0, 0, 0], s: number | P = 1) {
  const S = typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s);
  return new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), S);
}
