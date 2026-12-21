"use client";
import { useMemo } from "react";
import * as THREE from "three";
import { frame, place } from "./geometry";
import { Many, type Kit } from "./kit";

/** World position of the centre stone, which the hero camera travels to. */
export const PENDANT_Y = -1.98;

/**
 * An original necklace in the spirit of the shop's temple and bridal pieces: graduated
 * stone-set links with a fringe of gold leaves, a beaded inner edge, and a lotus pendant
 * with pearl drops. Not a model of a catalogue item.
 */
export default function Necklace({ kit, shadow, lite }: { kit: Kit; shadow?: boolean; lite?: boolean }) {
  const { geo, mat } = kit;

  const strand = useMemo(() => {
    // worn shape: a deep U whose upper ends fall away behind an unseen neck
    const pt = (deg: number) => {
      const t = (deg * Math.PI) / 180;
      const lift = Math.pow(Math.max(0, 1 - Math.cos(t)) / 2, 1.6);
      return new THREE.Vector3(Math.sin(t) * (1.42 - 0.12 * lift), 0.2 - Math.cos(t) * 1.66, -1.5 * lift);
    };
    // a bare beaded cord carries on past the last stones and closes at the nape
    const cord = new THREE.CatmullRomCurve3(Array.from({ length: 73 }, (_, i) => pt(-178 + (i * 356) / 72)));
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: 61 }, (_, i) => pt(-150 + i * 5)));
    const len = curve.getLength();
    const Z = new THREE.Vector3(0, 0, 1);
    const at = (u: number) => {
      const p = curve.getPointAt(u);
      const x = curve.getTangentAt(u).normalize();
      const out = new THREE.Vector3().crossVectors(x, Z).normalize(); // away from the neck
      const z = new THREE.Vector3().crossVectors(out, x).normalize();
      if (z.z < 0) z.negate();
      const y = new THREE.Vector3().crossVectors(z, x);
      return { p, x, y, z, out };
    };
    const size = (u: number) => 0.042 + 0.05 * Math.pow(1 - Math.abs(u - 0.5) * 2, 1.35);

    const bezels: THREE.Matrix4[] = [], stones: THREE.Matrix4[] = [], leaves: THREE.Matrix4[] = [];
    const beads: THREE.Matrix4[] = [], drops: THREE.Matrix4[] = [], links: THREE.Matrix4[] = [];
    const gap = 0.2 / len; // leave the centre for the pendant
    for (const dir of [-1, 1]) {
      let u = 0.5 + dir * gap;
      let i = 0;
      while (u > 0.004 && u < 0.996) {
        const s = size(u);
        const f = at(u);
        bezels.push(frame(f.p, f.x, f.y, f.z, s));
        stones.push(frame(f.p.clone().addScaledVector(f.z, s * 0.18), f.x, f.y, f.z, s * 0.95));
        // leaf fringe, longest near the centre
        const reach = s * (1.9 + 1.5 * Math.pow(1 - Math.abs(u - 0.5) * 2, 2));
        const lx = new THREE.Vector3().crossVectors(f.out, f.z);
        leaves.push(frame(f.p.clone().addScaledVector(f.out, s * 0.95), lx, f.out, f.z, [s * 2.3, reach, s * 1.6]));
        const end = f.p.clone().addScaledVector(f.out, s * 0.95 + reach + s * 0.2).addScaledVector(f.z, s * 0.16);
        drops.push(frame(end, f.x, f.y, f.z, s * (i % 2 ? 0.26 : 0.36)));
        const step = (s * 2.42) / len;
        const l = at(THREE.MathUtils.clamp(u + (dir * step) / 2, 0, 1));
        links.push(frame(l.p.clone().addScaledVector(l.z, -s * 0.25), l.x, l.z, l.y, s * 0.3));
        u += dir * step;
        i++;
      }
    }
    const n = lite ? 130 : 220;
    const cl = cord.getLength();
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const p = cord.getPointAt(u);
      const inward = new THREE.Vector3().crossVectors(cord.getTangentAt(u), Z).normalize().negate();
      const near = Math.max(0, 1 - Math.abs(u - 0.5) * 2.35);
      beads.push(place(p.addScaledVector(inward, near > 0 ? size(0.5 + (0.5 - near / 2)) * 1.5 : 0.05).toArray(), [0, 0, 0], cl / n / 2.05));
    }
    return { bezels, stones, leaves, beads, drops, links };
  }, [lite]);

  const pendant = useMemo(() => {
    const ring = (n: number, r: number, z: number, s: number | [number, number, number], turn = 0, tilt = 0) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + turn;
        const m = new THREE.Matrix4().makeRotationZ(a - Math.PI / 2).multiply(new THREE.Matrix4().makeRotationX(tilt));
        const S = typeof s === "number" ? [s, s, s] : s;
        return m.scale(new THREE.Vector3(S[0], S[1], S[2])).setPosition(Math.cos(a) * r, Math.sin(a) * r, z);
      });
    const out = {
      back: ring(12, 0.2, -0.06, [0.36, 0.4, 0.3], Math.PI / 12, 0.05),
      front: ring(12, 0.2, 0.0, [0.27, 0.29, 0.36], 0, 0.22),
      halo: ring(20, 0.232, 0.085, 0.029),
      haloBezel: ring(20, 0.232, 0.08, 0.031),
      tips: ring(12, 0.615, 0.02, 0.022, Math.PI / 12),
      grains: ring(44, 0.278, 0.075, 0.0125),
      prongs: ring(8, 0.186, 0.14, [0.017, 0.017, 0.03], Math.PI / 8),
      caps: [] as THREE.Matrix4[], pearls: [] as THREE.Matrix4[], small: [] as THREE.Matrix4[], hooks: [] as THREE.Matrix4[],
    };
    // seven drops hung from the lower petals, longest in the middle
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 12) * 1.0;
      const x = Math.cos(a) * 0.63, y = Math.sin(a) * 0.63;
      const L = 0.05 + (3 - Math.abs(i)) * 0.028;
      const r = 0.036 + (3 - Math.abs(i)) * 0.007;
      out.hooks.push(place([x, y - 0.02, 0.02], [0, Math.PI / 2, 0], 0.018));
      for (let k = 0; k < 3; k++) out.small.push(place([x, y - 0.045 - (k * L) / 3, 0.02], [0, 0, 0], 0.0125));
      out.caps.push(place([x, y - 0.05 - L + 0.004, 0.02], [0, 0, 0], [r * 0.62, r * 0.36, r * 0.62]));
      out.pearls.push(place([x, y - 0.05 - L - r, 0.02], [0, 0, 0], r));
      out.small.push(place([x, y - 0.056 - L - r * 2, 0.02], [0, 0, 0], 0.014));
    }
    return out;
  }, []);

  return (
    <group>
      <Many geometry={geo.bezel} material={mat.gold} at={strand.bezels} shadow={shadow} />
      <Many geometry={geo.stone} material={mat.diamond} at={strand.stones} />
      <Many geometry={geo.leaf} material={mat.gold} at={strand.leaves} shadow={shadow} />
      <Many geometry={geo.bead} material={mat.gold} at={strand.beads} shadow={shadow} />
      <Many geometry={geo.bead} material={mat.gold} at={strand.drops} shadow={shadow} />
      <Many geometry={geo.link} material={mat.satin} at={strand.links} />

      <group position={[0, PENDANT_Y, 0.08]}>
        <Many geometry={geo.petal} material={mat.satin} at={pendant.back} shadow={shadow} />
        <Many geometry={geo.petal} material={mat.gold} at={pendant.front} shadow={shadow} />
        <mesh material={mat.satin} rotation-x={Math.PI / 2} position-z={0.03} dispose={null}>
          <cylinderGeometry args={[0.27, 0.29, 0.07, 48]} />
        </mesh>
        <Many geometry={geo.bezel} material={mat.gold} at={pendant.haloBezel} />
        <Many geometry={geo.stone} material={mat.diamond} at={pendant.halo} />
        <Many geometry={geo.bead} material={mat.gold} at={pendant.grains} />
        <Many geometry={geo.bead} material={mat.gold} at={pendant.tips} />
        <mesh geometry={geo.ring} material={mat.gold} scale={[0.178, 0.178, 0.26]} position-z={0.1} dispose={null} />
        <mesh geometry={geo.stone} material={mat.ruby} scale={0.18} position-z={0.12} dispose={null} />
        <mesh geometry={geo.crown} material={mat.crown} scale={0.178} position-z={0.125} dispose={null} />
        <Many geometry={geo.bead} material={mat.gold} at={pendant.prongs} />
        <Many geometry={geo.link} material={mat.gold} at={pendant.hooks} />
        <Many geometry={geo.bead} material={mat.gold} at={pendant.small} />
        <Many geometry={geo.bead} material={mat.gold} at={pendant.caps} />
        <Many geometry={geo.pearl} material={mat.pearl} at={pendant.pearls} shadow={shadow} />
        {/* bail joining pendant to strand */}
        <mesh geometry={geo.link} material={mat.gold} scale={0.05} position={[0, 0.5, 0.0]} rotation-y={Math.PI / 2} dispose={null} />
        <mesh geometry={geo.stone} material={mat.diamond} scale={0.062} position={[0, 0.44, 0.1]} dispose={null} />
        <mesh geometry={geo.bezel} material={mat.gold} scale={0.066} position={[0, 0.44, 0.09]} dispose={null} />
      </group>
    </group>
  );
}
