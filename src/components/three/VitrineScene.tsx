"use client";
import { Sparkles } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { keys, mix, renderer, span, Studio, useKit, type Drive } from "./kit";
import { VITRINE } from "./poses";
import Warm, { Ready } from "./Warm";

/** Where the five acts sit in the hero's scroll: an opening title before, the hand-off after. */
export const ACTS_FROM = 0.12, ACTS_TO = 0.86;
const N = VITRINE.length;
const TAU = Math.PI * 2;
const R = 3;
// a dark ground for each room, drawn from the piece it shows
const TONES = ["#14161b", "#2c0914", "#261a10", "#1f1509", "#0c1428"].map((c) => new THREE.Color(c));

/**
 * The vitrine: five pieces on a ring of light. One value, scroll progress, turns the ring so each
 * piece comes forward in turn; the rest recede into the room's colour. The opening is a wide
 * shot, the close a high view looking down into the vitrine.
 */
function Vitrine({ drive, compact }: { drive: React.RefObject<Drive>; compact: boolean }) {
  const kit = useKit();
  const { camera, scene } = useThree();
  const groups = useRef<(THREE.Group | null)[]>([]);
  const plinth = useRef<THREE.Mesh>(null);
  const e = useRef({ p: drive.current?.p ?? 0, x: 0, y: 0 });
  const look = useMemo(() => new THREE.Vector3(), []);
  const ground = useMemo(() => TONES[0].clone(), []);
  const fog = useMemo(() => new THREE.Fog(TONES[0].clone(), 6, 13), []);

  useFrame((state, dt) => {
    const d = drive.current;
    if (!d) return;
    const s = e.current;
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 5.5);
    s.p += (d.p - s.p) * k;
    s.x += (d.x - s.x) * k * 0.5;
    s.y += (d.y - s.y) * k * 0.5;
    const p = s.p, t = state.clock.elapsedTime;

    // which piece is forward: each act holds its piece, then turns in its last fifth
    const u = Math.min(1, Math.max(0, (p - ACTS_FROM) / (ACTS_TO - ACTS_FROM))) * N;
    const act = Math.min(N - 1, Math.floor(u));
    const turn = act + (act < N - 1 ? span(u - act, 0.8, 1) : 0) + keys(p, [[ACTS_TO, 0], [1, 0.55]]);
    const angle = (-turn * TAU) / N;

    // upright phones: piece above the words. Wider: words on the left, vitrine on the right.
    const aspect = state.size.width / state.size.height;
    const tall = compact && aspect < 1;
    const fit = tall ? Math.min(1.25, Math.max(1, 0.62 / aspect)) : 1;
    const inActs = span(p, 0.03, ACTS_FROM);
    const X = tall ? 0 : (compact ? 1.55 : 1.3) * inActs;
    const Y = tall ? 0.95 * inActs : 0;

    groups.current.forEach((g, i) => {
      if (!g) return;
      const pose = VITRINE[i];
      const th = (i * TAU) / N + angle;
      const front = Math.pow((Math.cos(th) + 1) / 2, 2);
      g.position.set(X + Math.sin(th) * R, Y + pose.y + Math.sin(t * 0.6 + i) * 0.03, Math.cos(th) * R - R);
      g.scale.setScalar(pose.scale * mix(0.5, 1, front));
      g.rotation.set(pose.rx + Math.sin(t * 0.4 + i) * 0.03, pose.ry + Math.sin(t * 0.25 + i * 2) * 0.35 + (1 - front) * 0.8, 0);
    });
    if (plinth.current) plinth.current.position.set(X, Y - 1.2, -R);

    const wide = 1 - inActs;
    const high = keys(p, [[ACTS_TO, 0], [1, 1]]);
    const dist = (tall ? 9.6 * fit : 6.4) + wide * 5.2 + high * 2.4;
    const h = 0.35 + wide * 2.2 + high * 6.2;
    // the camera stays on the room's centre line, so the vitrine itself sits to the side of the words;
    // at the close it swings back over the vitrine to look down into it
    const cx = X * high, cy = Y * high;
    camera.position.set(cx + s.x * 0.35 * (1 - high), cy + h + s.y * 0.2, dist);
    look.set(cx, cy - high * 1.4 - wide * 0.4, -high * R * 0.7);
    camera.lookAt(look);

    // the room takes the colour of the piece on show; far pieces sink into it
    const c = Math.min(N - 1, Math.max(0, turn));
    const a = Math.floor(c);
    ground.lerpColors(TONES[a], TONES[Math.min(N - 1, a + 1)], c - a);
    (scene.background as THREE.Color | null)?.copy(ground);
    fog.color.copy(ground);
    fog.near = dist - 0.4;
    fog.far = dist + R * 1.35;
    scene.environmentRotation.y = Math.sin(t * 0.18) * 0.4 + turn * 0.9;
    scene.environmentIntensity = 1.1;
  });

  return (
    <>
      <color attach="background" args={["#14161b"]} />
      <primitive attach="fog" object={fog} />
      <Studio resolution={compact ? 128 : 256} />
      <spotLight position={[3, 4.5, 6]} angle={0.55} penumbra={1} decay={0} intensity={2.6} color="#fff3e6" />
      <mesh ref={plinth} rotation-x={Math.PI / 2}>
        <torusGeometry args={[R, 0.012, 8, 160]} />
        <meshBasicMaterial color="#f3dfb4" toneMapped={false} />
      </mesh>
      {VITRINE.map(({ Piece }, i) => (
        <group key={i} ref={(g) => void (groups.current[i] = g)}>
          <Piece kit={kit} />
        </group>
      ))}
      <Sparkles count={compact ? 12 : 28} scale={[9, 5, 6]} position={[1, 0.2, -1.5]} size={1.4} speed={0.14} opacity={0.35} color="#f3dfb4" />
    </>
  );
}

export default function VitrineScene({ drive, active, compact }: { drive: React.RefObject<Drive>; active: boolean; compact: boolean }) {
  const [warm, setWarm] = useState(false), [shown, setShown] = useState(false);
  return (
    <Canvas
      frameloop={warm && active ? "always" : "never"}
      dpr={[1, compact ? 1.5 : 1.75]}
      camera={{ position: [0, 2.5, 11.6], fov: 32, near: 0.1, far: 60 }}
      gl={renderer}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: shown ? 1 : 0, transition: "opacity 1200ms cubic-bezier(0.23, 1, 0.32, 1)" }}
      aria-hidden
    >
      <Warm onWarm={() => setWarm(true)} sizes={compact ? [128, 256] : [256]}>
        <Vitrine drive={drive} compact={compact} />
        <Ready onReady={() => setShown(true)} />
      </Warm>
    </Canvas>
  );
}
