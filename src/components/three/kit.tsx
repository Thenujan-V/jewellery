"use client";
import { Environment, Lightformer } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { brilliance, brilliant, pavilion, pearShape, petal } from "./geometry";

/** Scroll progress and pointer, written by DOM listeners and read inside useFrame. Never React state. */
export type Drive = { p: number; x: number; y: number };

/**
 * A second, colourless studio for stones and white metal, which would otherwise pick up the
 * warm room that flatters yellow gold. A pale ground broken up by bright and black cards: the
 * contrast between neighbouring facets is what reads as sparkle.
 */
function coolStudio(gl: THREE.WebGLRenderer, ground: string, cards: number) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(ground);
  const plane = new THREE.PlaneGeometry(1, 1);
  const used: THREE.Material[] = [];
  const card = (x: number, y: number, z: number, w: number, h: number, power: number, tint = "#ffffff") => {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide });
    const c = new THREE.Mesh(plane, m);
    c.position.set(x, y, z);
    c.scale.set(w, h, 1);
    c.lookAt(0, 0, 0);
    used.push(m);
    s.add(c);
  };
  card(0, 7, 1, 7, 4, 4.5);
  card(-6, 1.5, 3, 2.4, 6, 3.2);
  card(6, 0, 3, 1.6, 6, 2.6, "#f1f5ff");
  card(0, -6, 3, 6, 2, 0.7, "#fff1dd");
  for (let i = 0; i < cards; i++) {
    // golden-angle scatter over the half of the room the camera sits in
    const t = i * 2.39996, r = Math.sqrt((i + 0.5) / cards) * 5.6;
    card(Math.cos(t) * r, Math.sin(t) * r, 6.4 - r * 0.45, 0.55, 0.85, i % 3 === 0 ? 0.02 : i % 3 === 1 ? 6 : 2.6, i % 5 === 0 ? "#ffe9cf" : i % 5 === 2 ? "#dfe9ff" : "#ffffff");
  }
  const pm = new THREE.PMREMGenerator(gl);
  const rt = pm.fromScene(s, 0, 0.1, 40);
  pm.dispose();
  plane.dispose();
  used.forEach((m) => m.dispose());
  return rt;
}

/** Shared materials and geometries for one scene, disposed when the scene unmounts. */
export function useKit() {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene);
  const kit = useMemo(() => {
    const gold = new THREE.MeshStandardMaterial({ color: "#fbc877", metalness: 1, roughness: 0.19, side: THREE.DoubleSide });
    const satin = new THREE.MeshStandardMaterial({ color: "#eab36a", metalness: 1, roughness: 0.36, side: THREE.DoubleSide });
    const whiteGold = new THREE.MeshStandardMaterial({ color: "#e9e8e6", metalness: 1, roughness: 0.13, envMapIntensity: 1 });
    // Stones are two layers: mirrored inner facets (the flashes) under a clear cut crown (the
    // glassy surface). It reads as brilliance at a fraction of the cost of traced refraction.
    const diamond = new THREE.MeshPhysicalMaterial({
      color: "#ffffff", metalness: 1, roughness: 0.02, flatShading: true, envMapIntensity: 1.15,
      emissive: "#99a1ab", emissiveIntensity: 0.06,
      iridescence: 0.45, iridescenceIOR: 1.6, iridescenceThicknessRange: [220, 480],
    });
    const ruby = new THREE.MeshPhysicalMaterial({
      color: "#c4082f", metalness: 1, roughness: 0.04, flatShading: true, envMapIntensity: 1.9,
      emissive: "#5c0014", emissiveIntensity: 0.5,
    });
    const sapphire = new THREE.MeshPhysicalMaterial({
      color: "#2a4fd0", metalness: 1, roughness: 0.04, flatShading: true, envMapIntensity: 1.9,
      emissive: "#0a1d6b", emissiveIntensity: 0.55,
    });
    const crown = new THREE.MeshPhysicalMaterial({
      color: "#000000", metalness: 0, roughness: 0.02, flatShading: true, envMapIntensity: 1.6, ior: 2.2,
      transparent: true, opacity: 0.14, depthWrite: false,
    });
    const pearl = new THREE.MeshPhysicalMaterial({
      color: "#f3e8da", roughness: 0.28, metalness: 0.08, clearcoat: 0.9, clearcoatRoughness: 0.18,
      iridescence: 0.35, iridescenceIOR: 1.35, sheen: 0.6, sheenColor: new THREE.Color("#ffdfe2"),
    });
    const sparkle = coolStudio(gl, "#a09e9a", 48), silver = coolStudio(gl, "#85858a", 15);
    diamond.envMap = crown.envMap = sparkle.texture;
    whiteGold.envMap = silver.texture;
    // share the scene's rotation so every reflection turns together
    for (const m of [diamond, crown, whiteGold]) (m as { envMapRotation: THREE.Euler }).envMapRotation = scene.environmentRotation;
    const mat = { gold, satin, whiteGold, diamond, ruby, sapphire, crown, pearl };
    const geo = {
      stone: brilliance(),
      crown: brilliant(),
      under: pavilion(),
      pear: brilliance(pearShape),
      pearCrown: brilliant(pearShape),
      ring: new THREE.TorusGeometry(1.04, 0.13, 20, 128),
      bezel: new THREE.TorusGeometry(1.04, 0.15, 10, 32),
      bead: new THREE.SphereGeometry(1, 16, 12),
      pearl: new THREE.SphereGeometry(1, 40, 28),
      leaf: petal(0.3, 1.2, 0.1, 0.15),
      petal: petal(0.4, 1.3, 0.2, 0.2),
      link: new THREE.TorusGeometry(1, 0.24, 8, 20),
    };
    return { mat, geo, maps: [sparkle, silver] };
  }, [gl, scene]);
  // Freed a moment after unmounting, not during it: in development React unmounts and remounts
  // every new component once, and the second mount goes on using this same kit.
  const bin = useRef(0);
  useEffect(() => {
    window.clearTimeout(bin.current);
    return () => {
      bin.current = window.setTimeout(() => {
        Object.values(kit.mat).forEach((m) => m.dispose());
        Object.values(kit.geo).forEach((g) => g.dispose());
        kit.maps.forEach((m) => m.dispose());
      });
    };
  }, [kit]);
  return kit;
}
export type Kit = ReturnType<typeof useKit>;

/** Many copies of one shape in a single draw call. */
export function Many({ geometry, material, at, shadow }: { geometry: THREE.BufferGeometry; material: THREE.Material; at: THREE.Matrix4[]; shadow?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    at.forEach((x, i) => m.setMatrixAt(i, x));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [at]);
  return <instancedMesh ref={ref} args={[geometry, material, at.length]} castShadow={shadow} dispose={null} />;
}

/**
 * Photographic studio rendered once into an HDR reflection map: large softboxes for broad
 * highlights, thin strips for the sharp lines that make metal read as polished.
 */
export function Studio({ resolution = 256 }: { resolution?: number }) {
  return (
    <Environment resolution={resolution} frames={1}>
      <color attach="background" args={["#6c5743"]} />
      <Lightformer form="rect" intensity={5} color="#fff3df" position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[9, 5, 1]} />
      <Lightformer form="rect" intensity={3.6} color="#ffeccc" position={[-6, 1.5, 3]} rotation-y={Math.PI / 2.4} scale={[4, 6, 1]} />
      <Lightformer form="rect" intensity={3.8} color="#ffe9cc" position={[6, 0.5, 3]} rotation-y={-Math.PI / 2.4} scale={[3.6, 7, 1]} />
      <Lightformer form="rect" intensity={9} color="#ffffff" position={[-2.2, 2.4, 6]} rotation-y={Math.PI} scale={[0.35, 5, 1]} />
      <Lightformer form="rect" intensity={7} color="#ffffff" position={[2.8, -0.5, 6]} rotation-y={Math.PI} scale={[0.25, 4, 1]} />
      <Lightformer form="rect" intensity={1.1} color="#dcc3a0" position={[0, -6, 2]} rotation-x={-Math.PI / 2} scale={[10, 4, 1]} />
      {/* a broken row of small cards behind the camera: what the stones pick up as they turn */}
      {[-3.4, -1.9, -0.5, 0.9, 2.3, 3.7].map((x, i) => (
        <Lightformer key={x} form="rect" intensity={i % 2 ? 5 : 2.4} color={i % 3 ? "#ffffff" : "#ffe6c4"} position={[x, i % 2 ? 2.6 : -1.9, 5]} rotation-y={Math.PI} scale={[0.5, 1.1, 1]} />
      ))}
      <Lightformer form="ring" intensity={4} color="#fff7ea" position={[0, 1, 8]} rotation-y={Math.PI} scale={1.6} />
      {/* black flags, as on a real set: they put the dark edge into the metal */}
      <Lightformer form="rect" intensity={1} color="#120b06" position={[-4.4, -1, 5]} rotation-y={Math.PI / 1.4} scale={[1.4, 7, 1]} />
      <Lightformer form="rect" intensity={1} color="#120b06" position={[4.6, 1, 4.6]} rotation-y={-Math.PI / 1.4} scale={[1, 7, 1]} />
      <Lightformer form="rect" intensity={1} color="#1a1009" position={[0, -2.5, -6]} scale={[14, 5, 1]} />
    </Environment>
  );
}

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const span = (p: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Renderer settings shared by both scenes. */
export const renderer = { antialias: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.05 } as const;

/** Piecewise smooth interpolation through [progress, value] keys. */
export function keys(p: number, k: [number, number][]) {
  for (let i = 1; i < k.length; i++) if (p <= k[i][0]) return mix(k[i - 1][1], k[i][1], span(p, k[i - 1][0], k[i][0]));
  return k[k.length - 1][1];
}
