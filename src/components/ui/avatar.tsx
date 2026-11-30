"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type * as React from "react";
import { cn } from "@/src/lib/utils";

export interface AvatarProps extends useRender.ComponentProps<"div"> {
  src?: string;
  alt?: string;
  fallback?: React.ReactNode;
  size?: "xs" | "sm" | "default" | "lg" | "xl";
}

const sizeClasses = {
  xs: "h-6 w-6 text-xs",
  sm: "h-8 w-8 text-sm",
  default: "h-10 w-10 text-base",
  lg: "h-12 w-12 text-lg",
  xl: "h-16 w-16 text-xl",
};

export function Avatar({
  className,
  src,
  alt,
  fallback,
  size = "default",
  render,
  ...props
}: AvatarProps): React.ReactElement {
  const defaultProps = {
    className: cn(
      "relative inline-flex shrink-0 overflow-hidden rounded-full bg-muted",
      sizeClasses[size],
      className,
    ),
    "data-slot": "avatar",
  };

  const image = src ? (
    <img
      src={src}
      alt={alt ?? ""}
      className="aspect-square h-full w-full object-cover"
      loading="lazy"
    />
  ) : (
    <div
      className="flex h-full w-full items-center justify-center bg-muted"
      aria-hidden="true"
    >
      {fallback ?? (
        <svg
          className="h-1/2 w-1/2 text-muted-foreground"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      )}
    </div>
  );

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, { children: image, ...props }),
    render,
  });
}

export function AvatarImage({
  className,
  src,
  alt,
  ...props
}: React.ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      className={cn("aspect-square h-full w-full object-cover", className)}
      src={src}
      alt={alt}
      {...props}
    />
  );
}

export function AvatarFallback({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center bg-muted",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}