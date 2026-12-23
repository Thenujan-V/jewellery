"use client";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { useRef } from "react";
import { useFinePointer, useReducedMotionPref } from "@/lib/hooks";

/**
 * Leans a photograph towards the pointer and moves a soft light across it. Springs, so it has
 * weight and settles when the pointer leaves. Mouse only; elsewhere it is a plain wrapper.
 * `depth` (off by default) lets children stand off the photograph with translateZ.
 */
export default function Tilt({
  children,
  className = "",
  max = 7,
  depth = false,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
  /** keep children in 3D space, so layers with translateZ stand off the photograph */
  depth?: boolean;
}) {
  const fine = useFinePointer();
  const reduce = useReducedMotionPref();
  const on = fine && !reduce;
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0), ry = useMotionValue(0), mx = useMotionValue(50), my = useMotionValue(40);
  const spring = { stiffness: 130, damping: 18, mass: 0.7 };
  const sx = useSpring(rx, spring), sy = useSpring(ry, spring), lx = useSpring(mx, spring), ly = useSpring(my, spring);
  const transform = useMotionTemplate`rotateX(${sx}deg) rotateY(${sy}deg)`;
  const light = useMotionTemplate`radial-gradient(60% 50% at ${lx}% ${ly}%, rgba(255,240,214,0.28), rgba(255,240,214,0) 70%)`;

  return (
    <div
      ref={ref}
      className={`[perspective:1100px] ${className}`}
      onPointerMove={(e) => {
        if (!on || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        ry.set((x - 0.5) * max);
        rx.set((0.5 - y) * max);
        mx.set(x * 100);
        my.set(y * 100);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      <motion.div className="relative h-full" style={on ? { transform, ...(depth ? { transformStyle: "preserve-3d" } : {}) } : undefined}>
        {children}
        {on && <motion.div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 fine:group-hover:opacity-100" style={{ background: light }} />}
      </motion.div>
    </div>
  );
}
