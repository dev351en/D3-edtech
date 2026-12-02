import React, { useState, useEffect, Suspense } from 'react';
import { getIcon, type IconKey, type IconMapping } from './icon-map';
import { loadIconComponent, getCachedIcon } from './iconsax-imports';
import { cn } from '@/src/lib/utils';

interface AppIconProps {
  name: keyof typeof import('./icon-map').iconMap;
  variant?: 'Linear' | 'Bold' | 'Bulk' | 'TwoTone';
  size?: number;
  className?: string;
  'aria-label'?: string;
  'aria-hidden'?: boolean;
  color?: string;
}

export function AppIcon({
  name,
  variant,
  size,
  className,
  'aria-label': ariaLabel,
  'aria-hidden': ariaHidden = true,
  color = 'currentColor',
}: AppIconProps) {
  const mapping = getIcon(name as any);
  if (!mapping) {
    console.warn(`Icon "${name}" not found in icon map`);
    return null;
  }

  const effectiveVariant = variant || mapping.defaultVariant;
  const effectiveSize = size ?? mapping.size?.default ?? 24;

  const [IconComponent, setIconComponent] = useState<React.ComponentType<any> | null>(null);

  useEffect(() => {
    let mounted = true;
    
    const cached = getCachedIcon(mapping.componentName);
    if (cached) {
      setIconComponent(cached);
      return;
    }

    loadIconComponent(mapping.componentName).then((comp) => {
      if (mounted && comp) setIconComponent(comp);
    });

    return () => { mounted = false; };
  }, [mapping.componentName]);

  if (!IconComponent) {
    // Return a placeholder while loading
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(className, 'flex-shrink-0')}
        aria-label={ariaLabel}
        aria-hidden={ariaHidden}
        style={{ color }}
      >
        <circle cx="12" cy="12" r="10" strokeWidth="1.5" />
      </svg>
    );
  }

  return (
    <IconComponent
      variant={variant}
      size={effectiveSize}
      color={color}
      className={cn(className, 'flex-shrink-0')}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
    />
  );
}

export { getIcon, type IconKey } from './icon-map';
export type { IconMapping } from './icon-map';