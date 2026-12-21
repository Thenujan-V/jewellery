"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { keys, mix, renderer, span, Studio, useKit, type Drive } from "./kit";
import Warm, { Ready } from "./Warm";
import { Gimikki, SolitaireRing, WeddingBands } from "./pieces";

/** `turn`/`tilt` accumulate from dragging, `spin` carries momentum after release, `zoom` from the buttons. */
export type Handle = Drive & { turn: number; tilt: number; spin: number; held: boolean; zoom: number };

const ACTS = 3;
const REST = [
  { x: 0.74, y: 0.5 },
  { x: 0.08, y: 0.1 },
  { x: 0.1, y: 0 },
];
const WALL = ["#15171b", "#360717", "#2e2114"].map((c) => new THREE.Color(c));

function Stage({ drive, compact }: { drive: React.RefObject<Handle>; compact: boolean }) {
  const kit = useKit();
  const { camera, scene } = useThree();
  const groups = useRef<(THREE.Group | null)[]>([]);
  const wall = useRef<THREE.MeshStandardMaterial>(null);
  const e = useRef({ p: drive.current?.p ?? 0, x: 0, y: 0, turn: 0, tilt: 0, zoom: 1, act: -1 });
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const d = drive.current;
    if (!d) return;
    const s = e.current;
    const step = Math.min(dt, 0.05);
    const k = 1 - Math.exp(-step * 6);
    s.p += (d.p - s.p) * k;
    s.x += (d.x - s.x) * k * 0.5;
    s.y += (d.y - s.y) * k * 0.5;
    if (!d.held) {
      d.turn += d.spin * step;
      d.spin *= Math.exp(-step * 2.2);
      d.tilt *= Math.exp(-step * 1.1); // drifts back upright, keeps the turn
    }
    s.turn += (d.turn - s.turn) * (1 - Math.exp(-step * 14));
    s.tilt += (d.tilt - s.tilt) * (1 - Math.exp(-step * 14));
    s.zoom += (d.zoom - s.zoom) * k;

    const t = state.clock.elapsedTime;
    const act = Math.min(ACTS - 1, Math.floor(s.p * ACTS));
    if (act !== s.act) {
      // a new piece starts from its own best angle
      s.act = act;
      d.turn = d.tilt = d.spin = s.turn = s.tilt = 0;
      d.zoom = 1;
    }
    // upright phones and tablets: piece above, words below. Anything wider: side by side.
    const aspect = state.size.width / state.size.height;
    const tall = compact && aspect < 1, fit = Math.min(1, Math.max(0.74, 0.54 / aspect));
    const X = tall ? 0 : compact ? 1.7 : 1.25, Y = tall ? 1.16 * fit : -0.14;
    groups.current.forEach((g, i) => {
      if (!g) return;
      const q = s.p * ACTS - i; // 0..1 while this piece is on stage
      const enter = i === 0 ? 1 : span(q, -0.16, 0.16);
      const leave = i === ACTS - 1 ? 0 : span(q, 0.84, 1.16);
      g.visible = enter > 0.001 && leave < 0.999;
      if (!g.visible) return;
      // words below: pieces pass from side to side. Words beside: they pass from below to above,
      // so nothing ever crosses the text.
      const inn = 1 - enter, bob = Math.sin(t * 0.7 + i) * 0.035;
      if (tall) g.position.set(X + inn * 4.6 - leave * 5.4, Y - inn * 0.6 + leave * 0.5 + bob, -inn * 2.4 - leave * 1.6);
      else g.position.set(X + inn * 0.7 + leave * 0.7, Y - inn * 4.4 + leave * 4.4 + bob, -inn * 1.6 - leave * 1.6);
      const mine = i === act ? 1 : 0;
      g.rotation.y = REST[i].y + (1 - enter) * 2.2 - leave * 1.8 + (q - 0.5) * 1.1 + Math.sin(t * 0.28) * 0.12 + s.turn * mine;
      g.rotation.x = REST[i].x + s.tilt * mine + (tall ? 0 : inn * 0.7 - leave * 0.5);
    });

    const q = s.p * ACTS - act;
    const dist = mix(tall ? 13.6 * fit : 7.2, tall ? 11.4 * fit : 5.7, Math.sin(Math.min(1, Math.max(0, q)) * Math.PI)) / s.zoom;
    const high = keys(q, [[0, 0.7], [0.5, 0.25], [1, -0.25]]);
    // zooming closes in on the piece itself, not the middle of the screen
    const cx = mix(0, X, 1 - 1 / s.zoom), cy = mix(0, Y, 1 - 1 / s.zoom);
    camera.position.set(cx + s.x * 0.3, cy + high + s.y * 0.2, dist);
    look.set(cx, cy, 0);
    camera.lookAt(look);

    scene.environmentRotation.y = Math.sin(t * 0.2) * 0.4 + s.p * 3.2;
    scene.environmentIntensity = 1.1;
    if (wall.current) {
      const f = s.p * ACTS;
      if (f < 1.5) wall.current.color.lerpColors(WALL[0], WALL[1], span(f, 0.8, 1.2));
      else wall.current.color.lerpColors(WALL[1], WALL[2], span(f, 1.8, 2.2));
    }
  });

  return (
    <>
      <Studio resolution={compact ? 128 : 256} />
      <spotLight position={[2.5, 4, 6]} angle={0.5} penumbra={1} decay={0} intensity={2.6} color="#fff3e6" />
      <mesh position={[0, 0, -4.5]}>
        <planeGeometry args={[40, 24]} />
        <meshStandardMaterial ref={wall} color={WALL[0]} roughness={1} envMapIntensity={0} />
      </mesh>
      {[SolitaireRing, Gimikki, WeddingBands].map((Piece, i) => (
        <group key={i} ref={(g) => void (groups.current[i] = g)}>
          <Piece kit={kit} />
        </group>
      ))}
    </>
  );
}

export default function ShowcaseScene({ drive, active, compact }: { drive: React.RefObject<Handle>; active: boolean; compact: boolean }) {
  const [warm, setWarm] = useState(false), [shown, setShown] = useState(false);
  return (
    <Canvas
      frameloop={warm && active ? "always" : "never"}
      dpr={[1, compact ? 1.5 : 1.75]}
      camera={{ position: [0, 0, 7], fov: 32, near: 0.1, far: 40 }}
      gl={renderer}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: shown ? 1 : 0, transition: "opacity 900ms cubic-bezier(0.23, 1, 0.32, 1)" }}
      aria-hidden
    >
      <color attach="background" args={["#0b0a08"]} />
      <Warm onWarm={() => setWarm(true)} sizes={compact ? [128, 256] : [256]}>
        <Stage drive={drive} compact={compact} />
        <Ready onReady={() => setShown(true)} />
      </Warm>
    </Canvas>
  );
}
