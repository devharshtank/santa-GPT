"use client";

import { useMemo } from "react";

function lcg(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Deterministic (SSR-safe) pixel snowfall. Hidden for reduced-motion users via CSS. */
/** `fall` is the travel distance; pass art pixels (e.g. "150px") inside a scaled PixelStage. */
export function Snowfall({ count = 60, className = "", fall = "105vh" }: { count?: number; className?: string; fall?: string }) {
  const flakes = useMemo(() => {
    const r = lcg(7);
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(r() * 100).toFixed(2)}%`,
      size: r() > 0.75 ? 4 : r() > 0.4 ? 3 : 2,
      dur: `${(7 + r() * 9).toFixed(1)}s`,
      delay: `-${(r() * 14).toFixed(1)}s`,
      drift: `${Math.round(r() * 60 - 20)}px`,
      opacity: 0.55 + r() * 0.45,
    }));
  }, [count]);

  return (
    <div className={`snow-layer pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              "--dur": f.dur,
              "--delay": f.delay,
              "--drift": f.drift,
              "--fall": fall,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
