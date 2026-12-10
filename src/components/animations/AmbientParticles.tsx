"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const PARTICLES = [
  { id: 1, left: "8%", top: "18%", size: 3, duration: 7.5, delay: 0.2, color: "bg-[#367BF0]/60" },
  { id: 2, left: "22%", top: "72%", size: 2.5, duration: 9, delay: 1.1, color: "bg-cyan-400/50" },
  { id: 3, left: "38%", top: "24%", size: 2, duration: 8.2, delay: 0.6, color: "bg-sky-300/45" },
  { id: 4, left: "56%", top: "82%", size: 3, duration: 10, delay: 1.8, color: "bg-[#367BF0]/50" },
  { id: 5, left: "74%", top: "16%", size: 2.5, duration: 7.8, delay: 0.4, color: "bg-cyan-300/55" },
  { id: 6, left: "88%", top: "64%", size: 3, duration: 9.5, delay: 1.4, color: "bg-[#367BF0]/55" },
  { id: 7, left: "15%", top: "46%", size: 2, duration: 8.8, delay: 2.0, color: "bg-rose-500/40" },
  { id: 8, left: "65%", top: "48%", size: 2, duration: 7.2, delay: 0.9, color: "bg-cyan-400/45" },
];

export function AmbientParticles() {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return null;
  }

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [0, -18, 0],
            opacity: [0.25, 0.85, 0.25],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`absolute rounded-full ${p.color} shadow-[0_0_10px_currentColor]`}
        />
      ))}
    </div>
  );
}
