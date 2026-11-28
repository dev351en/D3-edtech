import type * as React from "react";
import { cn } from "@/src/lib/utils";

/* Single-elevation architectural surface container (zero nested card-in-card halo) */
export function Frame({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "relative flex flex-col overflow-hidden rounded-xl border border-border bg-card",
        "*:[[data-slot=frame-panel]+[data-slot=frame-panel]]:border-t *:[[data-slot=frame-panel]+[data-slot=frame-panel]]:border-border",
        className,
      )}
      data-slot="frame"
      {...props}
    />
  );
}

export function FramePanel({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn("relative bg-card p-5", className)}
      data-slot="frame-panel"
      {...props}
    />
  );
}

export function FrameHeader({
  className,
  ...props
}: React.ComponentProps<"header">): React.ReactElement {
  return (
    <header
      className={cn("flex flex-col border-b border-border bg-card px-5 py-4", className)}
      data-slot="frame-panel-header"
      {...props}
    />
  );
}

export function FrameTitle({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn("font-heading text-[15px] font-semibold tracking-tight text-foreground", className)}
      data-slot="frame-panel-title"
      {...props}
    />
  );
}

export function FrameDescription({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn("mt-0.5 text-xs leading-relaxed text-muted-foreground", className)}
      data-slot="frame-panel-description"
      {...props}
    />
  );
}

export function FrameFooter({
  className,
  ...props
}: React.ComponentProps<"footer">): React.ReactElement {
  return (
    <footer
      className={cn("border-t border-border bg-muted/40 px-5 py-3.5", className)}
      data-slot="frame-panel-footer"
      {...props}
    />
  );
}
