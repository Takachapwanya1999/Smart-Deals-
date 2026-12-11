"use client";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
const routes = [
  { path: "M150 117 Q240 49 330 83", x: 150, y: 117, endX: 330, endY: 83 },
  { path: "M150 117 Q280 83 410 261", x: 150, y: 117, endX: 410, endY: 261 },
  { path: "M330 83 Q370 49 410 261", x: 330, y: 83, endX: 410, endY: 261 },
];
export function MapRoutes() {
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 720 360" aria-hidden="true">
      {routes.map((r, i) => (
        <g key={r.path}>
          <path d={r.path} fill="none" stroke="#8aa6bb" strokeWidth="1.2" />
          <motion.path
            d={r.path}
            fill="none"
            stroke="#0057a8"
            strokeWidth="1.8"
            initial={false}
            animate={
              reduced
                ? { pathLength: 1 }
                : { pathLength: [0, 1, 1], opacity: [0, 1, 0] }
            }
            transition={
              reduced
                ? { duration: 0 }
                : {
                    duration: 5,
                    delay: i * 0.7,
                    repeat: Infinity,
                    repeatDelay: 2,
                  }
            }
          />
          <circle cx={r.x} cy={r.y} r="3" fill="#d4af37" />
          <circle cx={r.endX} cy={r.endY} r="3" fill="#d4af37" />
        </g>
      ))}
    </svg>
  );
}
