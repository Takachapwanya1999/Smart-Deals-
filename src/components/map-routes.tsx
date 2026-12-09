"use client";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
const routes = [
  { path: "M85 135 Q175 18 316 124", x: 85, y: 135, endX: 316, endY: 124 },
  { path: "M316 124 Q430 30 568 147", x: 316, y: 124, endX: 568, endY: 147 },
  { path: "M190 225 Q320 95 432 229", x: 190, y: 225, endX: 432, endY: 229 },
];
export function MapRoutes() {
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 720 360" aria-hidden="true">
      {routes.map((r, i) => (
        <g key={r.path}>
          <path d={r.path} fill="none" stroke="#8d752d" strokeWidth="1.3" />
          <motion.path
            d={r.path}
            fill="none"
            stroke="#f2ce70"
            strokeWidth="2"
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
          <circle cx={r.x} cy={r.y} r="3" fill="#f2ce70" />
          <circle cx={r.endX} cy={r.endY} r="3" fill="#f2ce70" />
        </g>
      ))}
    </svg>
  );
}
