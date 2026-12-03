"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

export function DialogContent({
  className,
  children,
  tone = "cream",
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & { tone?: "cream" | "night" }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-night/80" />
      <DialogPrimitive.Content
        className={cn(
          "px-panel fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100vw-1.5rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto p-4 sm:p-6",
          tone === "night" && "px-panel-night",
          className,
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close
          className="px-btn px-btn-red px-btn-icon absolute right-2 top-2 !min-h-9 !min-w-9 !p-1"
          aria-label="Close"
        >
          <X size={16} strokeWidth={4} />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
