"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";

const COLS = 12;
const ROWS = 8;

/** Pixel-block snow wipe. `cover` fades blocks in, then out. Skipped for reduced-motion users. */
export function GameTransition({ cover }: { cover: boolean }) {
  const reduce = useReducedMotion();
  const delays = useMemo(() => Array.from({ length: COLS * ROWS }, (_, i) => ((i * 37) % 17) / 60), []);
  if (reduce) return null;
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[60] grid"
      style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridTemplateRows: `repeat(${ROWS}, 1fr)` }}
      aria-hidden
    >
      {delays.map((d, i) => (
        <motion.i
          key={i}
          className="block bg-snow"
          initial={false}
          animate={{ opacity: cover ? 1 : 0 }}
          transition={{ duration: 0.01, delay: d, ease: "linear" }}
        />
      ))}
    </div>
  );
}
