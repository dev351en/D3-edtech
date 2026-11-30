"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import type * as React from "react";
import { cn } from "@/src/lib/utils";

/**
 * Small label-on-hover/focus tooltip built on Base UI.
 *
 * Deliberately not Ant Design's Tooltip: the theme toggle in the public landing
 * header uses it, and importing antd there would pull the whole framework onto
 * the landing page's first paint.
 */

export const TooltipProvider = TooltipPrimitive.Provider;
export const TooltipRoot = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

type Side = "top" | "bottom" | "left" | "right";

export function TooltipContent({
  className,
  side = "bottom",
  align = "center",
  sideOffset = 8,
  children,
  ...props
}: Omit<TooltipPrimitive.Popup.Props, "children"> & {
  children?: React.ReactNode;
  side?: Side;
  align?: "start" | "center" | "end";
  sideOffset?: number;
}): React.ReactElement {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "max-w-56 rounded-md border border-border bg-foreground px-2 py-1 text-xs font-medium text-background shadow-md",
            "origin-[var(--transform-origin)] transition-[transform,opacity] duration-[var(--dur-fast)] ease-[var(--ease-smooth)]",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            className,
          )}
          {...props}
        >
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

/**
 * Convenience wrapper: `<SimpleTooltip label="Dark mode"><button/></SimpleTooltip>`.
 * The trigger composes onto the child, so the child keeps its own semantics.
 */
export function SimpleTooltip({
  label,
  children,
  side = "bottom",
}: {
  label: string;
  children: React.ReactElement;
  side?: Side;
}): React.ReactElement {
  return (
    <TooltipProvider>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger render={children} />
        <TooltipContent side={side}>{label}</TooltipContent>
      </TooltipPrimitive.Root>
    </TooltipProvider>
  );
}
