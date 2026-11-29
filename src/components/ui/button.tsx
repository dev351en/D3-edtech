"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/src/lib/utils";
import { Spinner } from "@/src/components/ui/spinner";

export const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border font-medium text-sm outline-none transition-[transform,background-color,border-color,color] duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:-translate-y-px active:translate-y-0 active:scale-[0.985] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-55 data-loading:select-none data-loading:text-transparent [&_svg:not([class*='opacity-'])]:opacity-85 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-9 px-4",
        icon: "size-9 sm:size-8",
        "icon-lg": "size-10 sm:size-9",
        "icon-sm": "size-8 sm:size-8",
        "icon-xl":
          "size-11 sm:size-10 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
        "icon-xs":
          "size-7 rounded-md sm:size-6 not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 px-5 text-sm sm:h-10",
        sm: "h-8.5 gap-1.5 px-3 sm:h-8",
        xl: "h-12 px-6 text-base sm:h-11 [&_svg:not([class*='size-'])]:size-5",
        xs: "h-7.5 gap-1 rounded-md px-2.5 text-xs sm:h-7 [&_svg:not([class*='size-'])]:size-3.5",
      },
      variant: {
        default:
          "border-[#103BA0] bg-[#1447B8] text-white hover:bg-[#103BA0] data-pressed:bg-[#0D328A] *:data-[slot=button-loading-indicator]:text-white",
        destructive:
          "border-[#B91C1C] bg-[#C81E1E] text-white hover:bg-[#A61B1B] data-pressed:bg-[#8E1616] *:data-[slot=button-loading-indicator]:text-white",
        "destructive-outline":
          "border-[#F0C2C2] bg-white text-[#9B1C1C] hover:border-[#E29A9A] hover:bg-[#FEF2F2] *:data-[slot=button-loading-indicator]:text-[#9B1C1C]",
        ghost:
          "border-transparent text-foreground hover:bg-accent data-pressed:bg-accent *:data-[slot=button-loading-indicator]:text-foreground",
        link: "border-transparent text-primary underline-offset-4 hover:underline *:data-[slot=button-loading-indicator]:text-primary",
        outline:
          "border-[#CFD7E3] bg-white text-[#0D1B2A] hover:border-[#A9B7CA] hover:bg-[#F4F6F9] data-pressed:bg-[#EBEEF3] *:data-[slot=button-loading-indicator]:text-[#0D1B2A]",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-[#E2E7EF] data-pressed:bg-[#D8DFEA] *:data-[slot=button-loading-indicator]:text-secondary-foreground",
      },
    },
  },
);

export interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  render,
  children,
  loading = false,
  disabled: disabledProp,
  ...props
}: ButtonProps): React.ReactElement {
  const isDisabled: boolean = Boolean(loading || disabledProp);
  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] =
    render ? undefined : "button";

  const defaultProps = {
    children: (
      <>
        {children}
        {loading && (
          <Spinner
            className="pointer-events-none absolute"
            data-slot="button-loading-indicator"
          />
        )}
      </>
    ),
    className: cn(buttonVariants({ className, size, variant })),
    "aria-disabled": loading || undefined,
    "data-loading": loading ? "" : undefined,
    "data-slot": "button",
    disabled: isDisabled,
    type: typeValue,
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  });
}
