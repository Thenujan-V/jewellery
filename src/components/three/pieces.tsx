"use client";
import { useMemo } from "react";
import * as THREE from "three";
import { frame, place } from "./geometry";
import { Many, type Kit } from "./kit";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Crossover solitaire, after the shop's Lab-Grown Diamond Solitaire Ring. */
export function SolitaireRing({ kit }: { kit: Kit }) {
  const { geo, mat } = kit;
  const parts = useMemo(() => {
    const strand = (dir: 1 | -1) =>
      new THREE.CatmullRomCurve3(
        Array.from({ length: 72 }, (_, i) => {
          const a = (i / 72) * Math.PI * 2;
          const top = Math.pow((1 + Math.cos(a)) / 2, 1.4); // crosses under the stone, joins at the base
          const r = 1 + dir * 0.022 * top;
          return V(Math.sin(a) * r, Math.cos(a) * r, dir * (0.045 + 0.2 * top) * Math.sin(a * 1) + dir * 0.035 * (1 - top));
        }),
        true
      );
    const a = strand(1), b = strand(-1);
    const pave: THREE.Matrix4[] = [];
    for (const [c, from] of [[a, 0.035], [a, 0.835], [b, 0.035], [b, 0.835]] as const)
      for (let i = 0; i < 11; i++) {
        const u = from + i * 0.013;
        const p = c.getPointAt(u);
        const x = c.getTangentAt(u);
        const z = V(p.x, p.y, 0).normalize();
        const y = V(0, 0, 0).crossVectors(z, x).normalize();
        pave.push(frame(p.addScaledVector(z, 0.052), V(0, 0, 0).crossVectors(y, z), y, z, 0.031));
      }
    const seat = 1.36, prongs: THREE.Matrix4[] = [], tips: THREE.Matrix4[] = [];
    for (let i = 0; i < 4; i++) {
      const t = Math.PI / 4 + (i * Math.PI) / 2;
      const lo = V(Math.cos(t) * 0.1, 1.02, Math.sin(t) * 0.1), hi = V(Math.cos(t) * 0.345, seat + 0.05, Math.sin(t) * 0.345);
      const d = hi.clone().sub(lo);
      const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
      prongs.push(new THREE.Matrix4().compose(lo.clone().addScaledVector(d, 0.5), q, V(1, d.length(), 1)));
      tips.push(place([Math.cos(t) * 0.325, seat + 0.07, Math.sin(t) * 0.325], [0, 0, 0], 0.036));
    }
    return {
      a: new THREE.TubeGeometry(a, 220, 0.056, 14, true),
      b: new THREE.TubeGeometry(b, 220, 0.056, 14, true),
      prong: new THREE.CylinderGeometry(0.026, 0.03, 1, 10),
      pave, prongs, tips, seat,
    };
  }, []);
  return (
    <group position-y={-0.32}>
      <mesh geometry={parts.a} material={mat.whiteGold} />
      <mesh geometry={parts.b} material={mat.whiteGold} />
      <Many geometry={geo.stone} material={mat.diamond} at={parts.pave} />
      <Many geometry={parts.prong} material={mat.whiteGold} at={parts.prongs} />
      <Many geometry={geo.bead} material={mat.whiteGold} at={parts.tips} />
      <mesh geometry={geo.ring} material={mat.whiteGold} scale={[0.2, 0.2, 0.16]} position-y={1.17} rotation-x={Math.PI / 2} dispose={null} />
      <group position-y={parts.seat} rotation-x={-Math.PI / 2}>
        <mesh geometry={geo.stone} material={mat.diamond} scale={[0.36, 0.36, 0.34]} dispose={null} />
        <mesh geometry={geo.crown} material={mat.crown} scale={0.36} dispose={null} />
        <mesh geometry={geo.under} material={mat.diamond} scale={0.36} dispose={null} />
      </group>
    </group>
  );
}

/** One jhumka: flower stud, bell and bead fringe, after the shop's Gimikki Drop Earrings. */
function Jhumka({ kit }: { kit: Kit }) {
  const { geo, mat } = kit;
  const parts = useMemo(() => {
    // bell profile, crown to rim: [radius, y]
    const pts = [[0.05, 0.6], [0.09, 0.59], [0.13, 0.55], [0.2, 0.5], [0.3, 0.41], [0.385, 0.29], [0.44, 0.15], [0.47, 0.02], [0.5, -0.02], [0.5, -0.05], [0.455, -0.05]];
    const bell = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48), 72);
    const round = (n: number, f: (a: number, i: number) => THREE.Matrix4) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2, i));
    const on = (a: number, r: number, y: number, s: number) => place([Math.sin(a) * r, y, Math.cos(a) * r], [0, 0, 0], s);
    const fringe = 26;
    return {
      bell,
      flower: round(8, (a) => new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeRotationX(0.18)).multiply(new THREE.Matrix4().makeScale(0.36, 0.33, 0.4)).setPosition(-Math.sin(a) * 0.075, Math.cos(a) * 0.075, 0)),
      seeds: round(8, (a) => place([Math.sin(a + 0.39) * 0.3, Math.cos(a + 0.39) * 0.3, 0.02], [0, 0, 0], 0.026)),
      // chased leaves lying on the bell
      leaves: round(12, (a) => new THREE.Matrix4().makeRotationY(a).multiply(place([0, 0.1, 0.452], [-0.62, 0, 0], [0.24, 0.36, 0.2]))),
      dots: [...round(24, (a) => on(a, 0.468, 0.05, 0.017)), ...round(12, (a) => on(a + Math.PI / 12, 0.36, 0.36, 0.019)), ...round(14, (a) => on(a, 0.125, 0.58, 0.02))],
      rim: round(56, (a) => on(a, 0.507, -0.035, 0.026)),
      drops: [
        ...round(fringe, (a) => on(a, 0.482, -0.09, 0.016)),
        ...round(fringe, (a) => on(a, 0.482, -0.122, 0.016)),
        ...round(fringe, (a, i) => on(a, 0.482, -0.172, i % 2 ? 0.032 : 0.036)),
        ...round(14, (a) => on(a, 0.3, -0.1, 0.034)),
        ...round(7, (a) => on(a, 0.14, -0.15, 0.036)),
      ],
    };
  }, []);
  return (
    <group>
      <group position={[0, 1.06, 0]}>
        <Many geometry={geo.petal} material={mat.gold} at={parts.flower} />
        <Many geometry={geo.bead} material={mat.gold} at={parts.seeds} />
        <mesh geometry={geo.pearl} material={mat.gold} scale={[0.1, 0.1, 0.07]} position-z={0.05} dispose={null} />
      </group>
      <mesh geometry={geo.link} material={mat.gold} scale={0.055} position={[0, 0.68, 0]} rotation-y={Math.PI / 2} dispose={null} />
      <mesh geometry={parts.bell} material={mat.satin} />
      <Many geometry={geo.leaf} material={mat.gold} at={parts.leaves} />
      <Many geometry={geo.bead} material={mat.gold} at={parts.dots} />
      <Many geometry={geo.bead} material={mat.gold} at={parts.rim} />
      <Many geometry={geo.bead} material={mat.gold} at={parts.drops} />
    </group>
  );
}
export function Gimikki({ kit }: { kit: Kit }) {
  return (
    <group position-y={-0.38} scale={1.12}>
      <group position={[-0.6, 0.06, 0.1]} rotation={[0.06, 0.35, 0.03]}>
        <Jhumka kit={kit} />
      </group>
      <group position={[0.62, -0.12, -0.25]} rotation={[0.02, -0.55, -0.03]}>
        <Jhumka kit={kit} />
      </group>
    </group>
  );
}

/** Polished pair with flush-set stones, after the shop's Wedding Bands. */
export function WeddingBands({ kit }: { kit: Kit }) {
  const { geo, mat } = kit;
  const parts = useMemo(() => {
    const profile = (w: number) => {
      const h = w / 2;
      return [
        [0.875, -h * 0.86], [0.9, -h], [0.945, -h * 0.98], [0.985, -h * 0.74], [1.0, -h * 0.35], [1.004, 0], [1.0, h * 0.35], [0.985, h * 0.74], [0.945, h * 0.98], [0.9, h], [0.875, h * 0.86],
        [0.862, h * 0.4], [0.86, 0], [0.862, -h * 0.4], [0.875, -h * 0.86],
      ].map(([x, y]) => new THREE.Vector2(x, y));
    };
    const band = (w: number) => new THREE.LatheGeometry(new THREE.SplineCurve(profile(w)).getPoints(90), 160);
    const stones = (n: number, spread: number, s: number) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i - (n - 1) / 2) * spread;
        return new THREE.Matrix4().makeRotationY(a).multiply(place([0, 0, 1.012], [0, 0, 0], s));
      });
    return { wide: band(0.46), slim: band(0.36), a: stones(5, 0.36, 0.085), b: stones(7, 0.28, 0.068) };
  }, []);
  return (
    <group position={[-0.1, -0.05, 0]} scale={0.86}>
      <group position={[-0.5, 0.1, -0.15]} rotation={[1.02, -0.5, 0.42]}>
        <mesh geometry={parts.wide} material={mat.gold} />
        <Many geometry={geo.stone} material={mat.diamond} at={parts.a} />
        <Many geometry={geo.bezel} material={mat.gold} at={parts.a} />
      </group>
      <group position={[0.72, -0.32, 0.5]} rotation={[1.0, 0.25, -0.5]} scale={0.8}>
        <mesh geometry={parts.slim} material={mat.gold} />
        <Many geometry={geo.stone} material={mat.diamond} at={parts.b} />
        <Many geometry={geo.bezel} material={mat.gold} at={parts.b} />
      </group>
    </group>
  );
}
