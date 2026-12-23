"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useState } from "react";
import type * as THREE from "three";
import { renderer, Studio, useKit } from "./kit";
import type { ModelSlug } from "./models";
import { POSES } from "./poses";
import Warm, { Ready } from "./Warm";

/** Written by pointer and key handlers, read every frame. `spin` carries momentum after a drag. */
export type Spin = { turn: number; tilt: number; spin: number; held: boolean; zoom: number };

function Turntable({ slug, spin }: { slug: ModelSlug; spin: React.RefObject<Spin> }) {
  const kit = useKit();
  const { camera, scene } = useThree();
  const piece = useRef<THREE.Group>(null);
  const e = useRef({ turn: 0, tilt: 0, zoom: 1 });
  const pose = POSES[slug];

  useFrame((state, dt) => {
    const d = spin.current, g = piece.current;
    if (!d || !g) return;
    const step = Math.min(dt, 0.05);
    if (!d.held) {
      d.turn += (d.spin + 0.32) * step; // a slow turntable, plus any momentum from a drag
      d.spin *= Math.exp(-step * 2.2);
      d.tilt *= Math.exp(-step * 1.1);
    }
    const k = 1 - Math.exp(-step * 12);
    e.current.turn += (d.turn - e.current.turn) * k;
    e.current.tilt += (d.tilt - e.current.tilt) * k;
    e.current.zoom += (d.zoom - e.current.zoom) * (1 - Math.exp(-step * 6));
    g.rotation.set(pose.rx + e.current.tilt, pose.ry + e.current.turn, 0);
    camera.position.set(0, 0.35, 6.2 / e.current.zoom);
    camera.lookAt(0, 0, 0);
    scene.environmentRotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.4;
    scene.environmentIntensity = 1.1;
  });

  return (
    <>
      <Studio resolution={256} />
      <spotLight position={[2.5, 4, 6]} angle={0.5} penumbra={1} decay={0} intensity={2.4} color="#fff3e6" />
      <group ref={piece} position-y={pose.y} scale={pose.scale}>
        <pose.Piece kit={kit} />
      </group>
    </>
  );
}

/** One catalogue piece's 3D study on a turntable, for the piece page's "Turn in 3D" view. */
export default function TurntableScene({ slug, spin, active, onShown }: { slug: ModelSlug; spin: React.RefObject<Spin>; active: boolean; onShown?: () => void }) {
  const [warm, setWarm] = useState(false), [shown, setShown] = useState(false);
  return (
    <Canvas
      frameloop={warm && active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.35, 6.2], fov: 30, near: 0.1, far: 40 }}
      gl={renderer}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: shown ? 1 : 0, transition: "opacity 700ms cubic-bezier(0.23, 1, 0.32, 1)" }}
      aria-hidden
    >
      <color attach="background" args={["#15120e"]} />
      <Warm onWarm={() => setWarm(true)} sizes={[256]}>
        <Turntable slug={slug} spin={spin} />
        <Ready
          onReady={() => {
            setShown(true);
            onShown?.();
          }}
        />
      </Warm>
    </Canvas>
  );
}
