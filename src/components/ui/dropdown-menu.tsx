"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { XIcon, ChevronRightIcon } from "lucide-react";
import type * as React from "react";
import { cn } from "@/src/lib/utils";

export const Menu: typeof MenuPrimitive.Root = MenuPrimitive.Root;

export function MenuTrigger(
  props: MenuPrimitive.Trigger.Props,
): React.ReactElement {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />;
}

export function MenuPortal(
  props: MenuPrimitive.Portal.Props,
): React.ReactElement {
  return <MenuPrimitive.Portal data-slot="menu-portal" {...props} />;
}

export function MenuViewport({
  className,
  ...props
}: MenuPrimitive.Viewport.Props): React.ReactElement {
  return (
    <MenuPrimitive.Viewport
      className={cn(
        "fixed z-50 origin-(--radix-popper-transform-origin) animate-in ease-in-out duration-100 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        className,
      )}
      data-slot="menu-viewport"
      {...props}
    />
  );
}

export function MenuPopup({
  className,
  children,
  ...props
}: MenuPrimitive.Popup.Props): React.ReactElement {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner className="z-50 select-none" data-slot="menu-positioner">
        <MenuPrimitive.Popup
          className={cn(
            "relative w-full min-w-[12rem] origin-(--radix-popper-transform-origin) rounded-md border border-border bg-popover text-popover-foreground shadow-lg",
            "animate-in ease-in-out duration-100 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          )}
          data-slot="menu-popup"
          {...props}
        >
          <div className="flex flex-col gap-1 p-1">
            {children}
          </div>
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

export function MenuGroup({
  className,
  children,
  ...props
}: MenuPrimitive.Group.Props): React.ReactElement {
  return (
    <MenuPrimitive.Group
      className={cn("flex flex-col gap-1 p-1", className)}
      data-slot="menu-group"
      {...props}
    >
      {children}
    </MenuPrimitive.Group>
  );
}

export function MenuItem({
  className,
  disabled = false,
  children,
  ...props
}: MenuPrimitive.Item.Props & { children: React.ReactNode }): React.ReactElement {
  return (
    <MenuPrimitive.Item
      className={cn(
        "relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors data-[disabled]:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground",
        className,
      )}
      data-slot="menu-item"
      disabled={disabled}
      {...props}
    >
      {children}
    </MenuPrimitive.Item>
  );
}

export function MenuSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props): React.ReactElement {
  return (
    <MenuPrimitive.Separator
      className={cn("mx-1 my-1 h-px bg-border", className)}
      data-slot="menu-separator"
      {...props}
    />
  );
}

export function MenuSubTrigger({
  className,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props): React.ReactElement {
  return (
    <MenuPrimitive.SubmenuTrigger
      className={cn(
        "flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors data-[disabled]:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground",
        className,
      )}
      data-slot="menu-sub-trigger"
      {...props}
    >
      {children}
      <ChevronRightIcon
        className={cn(
          "ml-auto h-4 w-4 transition-transform duration-200",
        )}
        aria-hidden="true"
      />
    </MenuPrimitive.SubmenuTrigger>
  );
}

export function MenuSubContent({
  children,
  ...props
}: MenuPrimitive.SubmenuRoot.Props): React.ReactElement {
  return (
    <MenuPrimitive.SubmenuRoot
      {...props}
    >
      <div className="z-50 min-w-[12rem] origin-(--radix-popper-transform-origin) animate-in ease-in-out duration-100 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 relative w-full min-w-[12rem] rounded-md border border-border bg-popover text-popover-foreground shadow-lg" data-slot="menu-sub-content">
        <div className="flex flex-col gap-1 p-1">
          {children}
        </div>
      </div>
    </MenuPrimitive.SubmenuRoot>
  );
}