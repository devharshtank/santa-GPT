"use client";

import { memo, useMemo } from "react";
import { PALETTE } from "@/lib/pixel/grid";
import type { SpriteDef } from "@/lib/pixel/sprites";
import { cn } from "@/lib/utils";

const pathCache = new Map<string, [string, string][]>();

/** Merge horizontal runs of the same colour into one path per colour. */
function buildPaths(sprite: SpriteDef, palette: Record<string, string>): [string, string][] {
  const key = `${sprite.id}|${Object.entries(palette).sort().join(",")}`;
  const hit = pathCache.get(key);
  if (hit) return hit;
  const colours = { ...PALETTE, ...palette };
  const byColour = new Map<string, string>();
  sprite.frames.forEach((frame, f) => {
    frame.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        if (ch === "." || ch === " ") {
          x++;
          continue;
        }
        let end = x;
        while (end + 1 < row.length && row[end + 1] === ch) end++;
        const fill = colours[ch] ?? "#ff00ff";
        byColour.set(fill, `${byColour.get(fill) ?? ""}M${f * sprite.w + x} ${y}h${end - x + 1}v1h-${end - x + 1}z`);
        x = end + 1;
      }
    });
  });
  const out = [...byColour.entries()].map(([fill, d]) => [fill, d] as [string, string]);
  pathCache.set(key, out);
  return out;
}

interface SpriteProps {
  sprite: SpriteDef;
  /** CSS pixels per art pixel. */
  scale?: number;
  /** Fixed frame to show. Ignored when `animate` is set. */
  frame?: number;
  /** Play the sheet as an animation. */
  animate?: boolean;
  /** Seconds for one full loop of the sheet. */
  duration?: number;
  palette?: Record<string, string>;
  flip?: boolean;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

function SpriteBase({ sprite, scale = 1, frame = 0, animate, duration = 0.8, palette = {}, flip, label, className, style }: SpriteProps) {
  const paths = useMemo(() => buildPaths(sprite, palette), [sprite, palette]);
  const sheet = sprite.frames.length;
  const w = sprite.w * scale;
  const h = sprite.h * scale;
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };
  const flipStyle = flip ? { transform: "scaleX(-1)" } : undefined;

  if (animate && sheet > 1) {
    return (
      <span className={cn("sprite-clip pixelated inline-block", className)} style={{ width: w, height: h, ...flipStyle, ...style }} {...a11y}>
        <svg
          className="sprite-sheet"
          width={w * sheet}
          height={h}
          viewBox={`0 0 ${sprite.w * sheet} ${sprite.h}`}
          shapeRendering="crispEdges"
          style={{ "--frames": sheet, "--dur": `${duration}s` } as React.CSSProperties}
        >
          {paths.map(([fill, d]) => (
            <path key={fill} fill={fill} d={d} />
          ))}
        </svg>
      </span>
    );
  }

  return (
    <span className={cn("pixelated inline-block flex-none", className)} style={{ width: w, height: h, ...flipStyle, ...style }} {...a11y}>
      <svg width={w} height={h} viewBox={`${Math.min(frame, sheet - 1) * sprite.w} 0 ${sprite.w} ${sprite.h}`} shapeRendering="crispEdges" style={{ display: "block", overflow: "hidden" }}>
        {paths.map(([fill, d]) => (
          <path key={fill} fill={fill} d={d} />
        ))}
      </svg>
    </span>
  );
}

export const Sprite = memo(SpriteBase);
