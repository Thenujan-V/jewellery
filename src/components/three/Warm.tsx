"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/** Calls back once the driver has finished every shader started so far, or after 8s regardless. Never blocks the page. */
function whenCompiled(gl: THREE.WebGLRenderer, done: () => void) {
  let t = 0;
  const limit = performance.now() + 8000;
  const poll = () => {
    if (performance.now() > limit || (gl.info.programs ?? []).every((p) => (p as unknown as { isReady(): boolean }).isReady())) done();
    else t = window.setTimeout(poll, 16);
  };
  t = window.setTimeout(poll, 0);
  return () => window.clearTimeout(t);
}

/**
 * Starts the reflection-map shader early. three.js otherwise compiles it on first use, which
 * holds the whole page until the driver is done. It has no public call for this, so if a future
 * version renames these internals the step is skipped and only the head start is lost.
 */
function primeReflections(gl: THREE.WebGLRenderer, size: number) {
  const pm = new THREE.PMREMGenerator(gl);
  const before = gl.getRenderTarget();
  let target: THREE.WebGLRenderTarget | undefined;
  try {
    const inner = pm as unknown as {
      _setSize(n: number): void;
      _allocateTargets(): THREE.WebGLRenderTarget;
      _compileMaterial(m: THREE.Material): void;
      _ggxMaterial: THREE.Material;
    };
    pm.compileCubemapShader();
    inner._setSize(size);
    target = inner._allocateTargets();
    gl.setRenderTarget(target); // drawing to a texture uses a different build of the shader than the screen
    inner._compileMaterial(inner._ggxMaterial);
  } catch {}
  gl.setRenderTarget(before);
  return () => {
    target?.dispose();
    pm.dispose();
  };
}

/** Reports once the scene has really been drawn, so it can be faded in. */
export function Ready({ onReady }: { onReady: () => void }) {
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 3) onReady();
  });
  return null;
}

/**
 * Prepares a scene without freezing the page: compile in the background, then mount and compile
 * the contents, and only then report `onWarm` so the canvas may start drawing. Keep the canvas on
 * frameloop="never" until that call.
 */
export default function Warm({ children, onWarm, sizes }: { children: React.ReactNode; onWarm: () => void; sizes: number[] }) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene), camera = useThree((s) => s.camera);
  const [mounted, setMounted] = useState(false);
  const key = sizes.join();

  useEffect(() => {
    gl.debug.checkShaderErrors = false; // reading the result back is itself a blocking call
    const free = key.split(",").map((n) => primeReflections(gl, +n));
    const stop = whenCompiled(gl, () => setMounted(true));
    return () => {
      stop();
      free.forEach((f) => f());
    };
  }, [gl, key]);

  useEffect(() => {
    if (!mounted) return;
    gl.compile(scene, camera);
    return whenCompiled(gl, onWarm);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, gl, scene, camera]);

  return mounted ? children : null;
}
