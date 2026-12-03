"use client";

import { useEffect, useMemo, useRef, useState } from "react";

function lcg(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/**
 * Swirling snow for the snow globe. Most flakes drift down while looping sideways;
 * some float up, so the snow looks mixed like a shaken globe.
 * `burst` adds a short, fast flurry (used when the globe is shaken).
 */
export function GlobeSnow({ count = 70, burst = false, seed = 11 }: { count?: number; burst?: boolean; seed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [fall, setFall] = useState(400);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setFall(el.clientHeight * 1.08);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const flakes = useMemo(() => {
    const r = lcg(seed);
    return Array.from({ length: count }, (_, i) => {
      const size = r() > 0.7 ? 5 : r() > 0.35 ? 4 : 3;
      return {
        id: i,
        left: `${(4 + r() * 92).toFixed(1)}%`,
        top: `${(6 + r() * 86).toFixed(1)}%`,
        size,
        dur: burst ? `${(1.4 + r() * 1.2).toFixed(2)}s` : `${(8 + r() * 10).toFixed(1)}s`,
        swirl: burst ? `${(0.5 + r() * 0.5).toFixed(2)}s` : `${(2.2 + r() * 2.6).toFixed(1)}s`,
        delay: burst ? `-${(r() * 1.2).toFixed(2)}s` : `-${(r() * 18).toFixed(1)}s`,
        amp: `${Math.round((burst ? 22 : 8) + r() * (burst ? 30 : 18))}px`,
        dir: burst ? (i % 2 ? "reverse" : "normal") : i % 4 === 0 ? "reverse" : "normal",
        opacity: 0.6 + r() * 0.4,
      };
    });
  }, [count, burst, seed]);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {flakes.map((f) => (
        <span
          key={f.id}
          className="globe-flake"
          style={
            {
              left: f.left,
              opacity: f.opacity,
              "--top": f.top,
              "--fall": `${fall}px`,
              "--dur": f.dur,
              "--delay": f.delay,
              "--dir": f.dir,
            } as React.CSSProperties
          }
        >
          <i style={{ width: f.size, height: f.size, ["--swirl" as string]: f.swirl, ["--amp" as string]: f.amp } as React.CSSProperties} />
        </span>
      ))}
    </div>
  );
}
