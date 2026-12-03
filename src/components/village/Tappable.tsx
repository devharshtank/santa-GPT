"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Wraps a village character in a button that plays a short one-shot animation when tapped. */
export function Tappable({
  label,
  onTap,
  anim = "anim-hop",
  className,
  children,
}: {
  label: string;
  onTap: () => void;
  anim?: "anim-hop" | "anim-wiggle-once";
  className?: string;
  children: React.ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        setPlaying(false);
        // restart the animation even when tapped repeatedly
        requestAnimationFrame(() => setPlaying(true));
        onTap();
      }}
      className={cn("block cursor-pointer border-0 bg-transparent p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gold", className)}
    >
      <span className={cn("block", playing && anim)} onAnimationEnd={() => setPlaying(false)}>
        {children}
      </span>
    </button>
  );
}
