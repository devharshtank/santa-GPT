"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef } from "react";
import { sfx } from "@/lib/game/audio";
import { cn } from "@/lib/utils";

const button = cva("px-btn", {
  variants: {
    tone: {
      red: "px-btn-red",
      green: "px-btn-green",
      gold: "px-btn-gold",
      ice: "px-btn-ice",
      cream: "px-btn-cream",
    },
    size: { md: "", sm: "px-btn-sm", icon: "px-btn-icon" },
  },
  defaultVariants: { tone: "red", size: "md" },
});

export interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof button> {
  asChild?: boolean;
  silent?: boolean;
}

export const PixelButton = forwardRef<HTMLButtonElement, PixelButtonProps>(function PixelButton(
  { className, tone, size, asChild, silent, onClick, type = "button", ...props },
  ref,
) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : type}
      className={cn(button({ tone, size }), className)}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        if (!silent) sfx("click");
        onClick?.(e);
      }}
      {...props}
    />
  );
});
