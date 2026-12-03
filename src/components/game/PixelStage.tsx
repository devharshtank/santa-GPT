"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * A fixed logical-resolution canvas (w x h art pixels) that scales to its container.
 * Children are positioned in art-pixel coordinates.
 */
export function PixelStage({
  w,
  h,
  children,
  className,
  label,
  interactive,
}: {
  w: number;
  h: number;
  children: React.ReactNode;
  className?: string;
  label?: string;
  /** The stage holds focusable controls, so it must not be an image or hidden from assistive tech. */
  interactive?: boolean;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / w);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);

  return (
    <div
      ref={outer}
      className={cn("relative w-full overflow-hidden", className)}
      style={{ aspectRatio: `${w} / ${h}` }}
      role={label && !interactive ? "img" : undefined}
      aria-label={interactive ? undefined : label}
      aria-hidden={label || interactive ? undefined : true}
    >
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: w, height: h, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}

/** Absolutely positions a child at art-pixel coordinates inside a PixelStage. */
export function At({
  x,
  y,
  z = 0,
  children,
  className,
  style,
}: {
  x: number;
  y: number;
  z?: number;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div className={cn("absolute", className)} style={{ left: x, top: y, zIndex: z, ...style }}>
      {children}
    </div>
  );
}
