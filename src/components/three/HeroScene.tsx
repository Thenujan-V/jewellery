"use client";
import { Sparkles } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { keys, renderer, Studio, useKit, type Drive } from "./kit";
import Warm, { Ready } from "./Warm";
import Necklace, { PENDANT_Y } from "./Necklace";

/**
 * The opening shot. One value, scroll progress, directs everything: camera distance and
 * height, the turn of the piece, where the studio lights sit, and the colour of the backdrop.
 */
function Film({ drive, compact }: { drive: React.RefObject<Drive>; compact: boolean }) {
  const kit = useKit();
  const { camera, scene } = useThree();
  const piece = useRef<THREE.Group>(null);
  const spot = useRef<THREE.SpotLight>(null);
  const wall = useRef<THREE.MeshStandardMaterial>(null);
  const eased = useRef({ p: drive.current?.p ?? 0, x: 0, y: 0 });
  const look = useMemo(() => new THREE.Vector3(), []);
  const tint = useMemo(() => [new THREE.Color("#14110f"), new THREE.Color("#3a0719"), new THREE.Color("#b3a48c")], []);

  useFrame((state, dt) => {
    const d = drive.current;
    if (!d || !piece.current) return;
    const e = eased.current;
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 5.5);
    e.p += (d.p - e.p) * k;
    e.x += (d.x - e.x) * k * 0.6;
    e.y += (d.y - e.y) * k * 0.6;
    const p = e.p, t = state.clock.elapsedTime;
    const calm = 1 - keys(p, [[0.7, 0], [0.92, 1]]); // settles so the final push is dead centre

    const tall = compact && state.size.width < state.size.height;
    // phones: words sit above and below, so the piece stays small enough, and high enough, to clear them
    const far = tall ? 16.6 : 10.1;
    const dist = keys(p, [[0, far], [0.32, tall ? 7.6 : 5], [0.62, tall ? 5.4 : 3.1], [1, 0.95]]);
    const h = keys(p, [[0, tall ? -0.3 : -0.66], [0.32, tall ? -2.35 : -1.15], [0.62, tall ? PENDANT_Y - 0.62 : PENDANT_Y + 0.12], [0.9, PENDANT_Y]]);
    const swing = keys(p, [[0, 0], [0.32, -0.42], [0.62, 0.4], [0.95, 0]]);
    const low = keys(p, [[0, 0.1], [0.32, 0.35], [0.62, -0.5], [0.95, 0]]);
    // keep the pendant clear of the text column while words are on screen
    const aside = tall ? 0 : keys(p, [[0, 0], [0.32, -0.75], [0.62, 0.55], [0.92, 0]]);
    camera.position.set(Math.sin(swing) * dist + aside + e.x * 0.35 * calm, h + low + e.y * 0.2 * calm, Math.cos(swing) * dist);
    look.set(aside, h, 0);
    camera.lookAt(look);

    piece.current.rotation.y = Math.sin(t * 0.32) * 0.13 * calm + keys(p, [[0, 0], [0.32, 0.26], [0.62, -0.12], [0.95, 0]]);
    piece.current.rotation.x = Math.sin(t * 0.41) * 0.025 * calm;
    piece.current.position.y = Math.sin(t * 0.55) * 0.045 * calm;

    // the studio turns around the piece: highlights travel across the metal
    scene.environmentRotation.y = Math.sin(t * 0.16) * 0.35 + p * 1.15;
    scene.environmentIntensity = keys(p, [[0, 0.85], [0.4, 1.05], [1, 1.35]]);
    if (spot.current) {
      spot.current.position.x = keys(p, [[0, -3.4], [0.6, 3.6], [1, 0]]);
      spot.current.intensity = keys(p, [[0, 3], [0.62, 3.8], [1, 7]]);
    }
    if (wall.current) {
      const c = wall.current.color;
      if (p < 0.5) c.lerpColors(tint[0], tint[1], keys(p, [[0.1, 0], [0.5, 1]]));
      else c.lerpColors(tint[1], tint[2], keys(p, [[0.72, 0], [0.93, 1]]));
    }
  });

  return (
    <>
      <Studio resolution={compact ? 128 : 256} />
      <spotLight
        ref={spot}
        position={[-3.4, 3.6, 5]}
        angle={0.62}
        penumbra={1}
        decay={0}
        color="#fff1e2"
        castShadow={!compact}
        shadow-mapSize={[1024, 1024]}
        shadow-radius={16}
        shadow-blurSamples={16}
        shadow-camera-near={2}
        shadow-camera-far={14}
      />
      <mesh position={[0, -0.6, -2.3]} receiveShadow={!compact}>
        <planeGeometry args={[34, 20]} />
        <meshStandardMaterial ref={wall} color="#2a2119" roughness={1} metalness={0} envMapIntensity={0} />
      </mesh>
      <group ref={piece}>
        <Necklace kit={kit} shadow={!compact} lite={compact} />
      </group>
      <Sparkles count={compact ? 14 : 34} scale={[7, 5, 3]} position={[0, -0.6, 0.6]} size={1.5} speed={0.16} opacity={0.4} color="#f3dfb4" />
    </>
  );
}

export default function HeroScene({ drive, active, compact, onReady }: { drive: React.RefObject<Drive>; active: boolean; compact: boolean; onReady: () => void }) {
  const [warm, setWarm] = useState(false);
  return (
    <Canvas
      shadows={compact ? false : { type: THREE.VSMShadowMap }}
      frameloop={warm && active ? "always" : "never"}
      dpr={[1, compact ? 1.5 : 1.75]}
      camera={{ position: [0, 0, 9.4], fov: 30, near: 0.1, far: 40 }}
      gl={renderer}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      aria-hidden
    >
      <color attach="background" args={["#0b0a08"]} />
      <Warm onWarm={() => setWarm(true)} sizes={compact ? [128, 256] : [256]}>
        <Film drive={drive} compact={compact} />
        <Ready onReady={onReady} />
      </Warm>
    </Canvas>
  );
}
