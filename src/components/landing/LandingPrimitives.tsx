import React, { useEffect, useRef, useState } from 'react';
import type { FacilityId } from '../../lib/instituteContent';

/* ------------------------------------------------------------------ */
/* Animated counter (respects prefers-reduced-motion, accessible)      */
/* ------------------------------------------------------------------ */

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
  /** Spoken label for screen readers, e.g. "students qualified NEET". */
  label?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  suffix = '',
  durationMs = 1400,
  className = '',
  label,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      setDisplay(value);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || started.current) return;
        started.current = true;

        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / durationMs);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(Math.round(eased * value));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, durationMs]);

  return (
    <span ref={ref} className={className}>
      {/* The animated digits are hidden from assistive tech; a stable text
          equivalent is exposed instead. */}
      <span aria-hidden="true">
        {display}
        {suffix}
      </span>
      <span className="sr-only">
        {label ? `${value}${suffix} ${label}` : `${value}${suffix}`}
      </span>
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* Eyebrow — small-caps label with a rule, used above every heading     */
/* ------------------------------------------------------------------ */

export const Eyebrow: React.FC<{
  children: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
}> = ({ children, align = 'left', className = '' }) => (
  <span
    className={`inline-flex items-center gap-2.5 text-[10.5px] font-semibold uppercase leading-none tracking-[0.18em] text-primary ${
      align === 'center' ? 'justify-center' : ''
    } ${className}`}
  >
    <span aria-hidden="true" className="h-px w-5 shrink-0 bg-primary/45" />
    {children}
  </span>
);

/* ------------------------------------------------------------------ */
/* Section heading                                                     */
/* ------------------------------------------------------------------ */

interface SectionHeadingProps {
  id?: string;
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  id,
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}) => {
  const centered = align === 'center';
  return (
    <div
      className={`flex flex-col gap-3.5 ${centered ? 'items-center text-center' : 'items-start'} ${className}`}
    >
      {eyebrow && <Eyebrow align={align}>{eyebrow}</Eyebrow>}
      <h2
        id={id}
        className="max-w-[34ch] font-heading text-[27px] font-bold leading-[1.12] tracking-[-0.022em] text-foreground sm:text-[34px] lg:text-[38px]"
      >
        {title}
      </h2>
      {description && (
        <p
          className={`max-w-[62ch] text-[14.5px] leading-[1.65] text-muted-foreground sm:text-[15px] ${
            centered ? 'mx-auto' : ''
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Decorative dot grid                                                 */
/* ------------------------------------------------------------------ */

export const DotGrid: React.FC<{ className?: string }> = ({ className = '' }) => (  <div
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 opacity-[0.35] ${className}`}
    style={{
      backgroundImage:
        'radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)',
      backgroundSize: '22px 22px',
    }}
  />
);

/* ------------------------------------------------------------------ */
/* Facility illustrations — custom blue line-art, theme-aware          */
/* ------------------------------------------------------------------ */

const ILLUSTRATION_IDS = {
  home: 'facility-grad-home',
  individual: 'facility-grad-individual',
  group: 'facility-grad-group',
} as const;

const IllustrationDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.22" />
      <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.04" />
    </linearGradient>
  </defs>
);

const Base = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <svg
    viewBox="0 0 320 210"
    role="presentation"
    aria-hidden="true"
    focusable="false"
    className={`h-auto w-full ${className || ''}`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {children}
  </svg>
);

export const FacilityIllustration: React.FC<{ variant: FacilityId; className?: string }> = ({ variant, className }) => {
  const gradId = ILLUSTRATION_IDS[variant];

  if (variant === 'home') {
    return (
      <Base className={className}>
        <IllustrationDefs id={gradId} />
        <rect x="6" y="8" width="308" height="194" rx="20" fill={`url(#${gradId})`} />
        {/* house */}
        <path
          d="M88 104 L150 56 L212 104 V168 a8 8 0 0 1-8 8 H96 a8 8 0 0 1-8-8 Z"
          fill="var(--card)"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M150 56 L150 40 M132 44 H168"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <rect x="108" y="118" width="34" height="30" rx="5" fill="var(--primary)" opacity="0.16" />
        <path d="M125 118 v30 M108 133 h34" stroke="var(--primary)" strokeWidth="2" />
        <rect x="160" y="118" width="34" height="58" rx="5" fill="var(--primary)" opacity="0.1" />
        <circle cx="186" cy="148" r="2.6" fill="var(--primary)" />
        {/* desk + student */}
        <rect x="60" y="164" width="200" height="7" rx="3.5" fill="var(--primary)" opacity="0.5" />
        <path
          d="M96 164 v18 M224 164 v18"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="150" cy="138" r="13" fill="var(--primary)" opacity="0.22" />
        <path
          d="M150 125 a13 13 0 0 1 13 13 H137 a13 13 0 0 1 13-13 Z"
          fill="var(--primary)"
          opacity="0.5"
        />
        <rect x="136" y="150" width="28" height="14" rx="6" fill="var(--primary)" opacity="0.35" />
        {/* book */}
        <path
          d="M178 150 q10 -6 20 0 v14 q-10 -5 -20 0 Z"
          fill="var(--card)"
          stroke="var(--primary)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* floating sparkles */}
        <path d="M236 84 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="var(--primary)" opacity="0.5" />
        <circle cx="74" cy="92" r="3.5" fill="var(--primary)" opacity="0.4" />
        <circle cx="246" cy="132" r="3" fill="var(--primary)" opacity="0.3" />
      </Base>
    );
  }

  if (variant === 'individual') {
    return (
      <Base className={className}>
        <IllustrationDefs id={gradId} />
        <rect x="6" y="8" width="308" height="194" rx="20" fill={`url(#${gradId})`} />
        {/* two chairs/desk */}
        <rect x="66" y="150" width="188" height="8" rx="4" fill="var(--primary)" opacity="0.45" />
        <path
          d="M92 158 v20 M228 158 v20"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* educator */}
        <circle cx="112" cy="92" r="15" fill="var(--primary)" opacity="0.5" />
        <path
          d="M112 78 a15 15 0 0 1 15 15 h-30 a15 15 0 0 1 15-15 Z"
          fill="var(--primary)"
          opacity="0.55"
        />
        <path
          d="M92 150 q4 -34 20 -34 q16 0 20 34 Z"
          fill="var(--primary)"
          opacity="0.28"
        />
        {/* student */}
        <circle cx="208" cy="102" r="13" fill="var(--primary)" opacity="0.35" />
        <path
          d="M208 89 a13 13 0 0 1 13 13 h-26 a13 13 0 0 1 13-13 Z"
          fill="var(--primary)"
          opacity="0.45"
        />
        <path
          d="M190 150 q3 -30 18 -30 q15 0 18 30 Z"
          fill="var(--primary)"
          opacity="0.2"
        />
        {/* shared book */}
        <path
          d="M134 140 q26 -12 52 0 v16 q-26 -10 -52 0 Z"
          fill="var(--card)"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M160 133 v22" stroke="var(--primary)" strokeWidth="2" opacity="0.6" />
        {/* speech bubble */}
        <path
          d="M186 62 h44 a10 10 0 0 1 10 10 v16 a10 10 0 0 1-10 10 h-24 l-10 9 v-9 h-10 a10 10 0 0 1-10-10 V72 a10 10 0 0 1 10-10 Z"
          fill="var(--card)"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M196 80 h24 M196 88 h16"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path d="M70 66 l2.5 6.5 6.5 2.5 -6.5 2.5 -2.5 6.5 -2.5 -6.5 -6.5 -2.5 6.5 -2.5 Z" fill="var(--primary)" opacity="0.45" />
      </Base>
    );
  }

  return (
    <Base className={className}>
      <IllustrationDefs id={gradId} />
      <rect x="6" y="8" width="308" height="194" rx="20" fill={`url(#${gradId})`} />
      {/* round table */}
      <ellipse cx="160" cy="152" rx="104" ry="16" fill="var(--primary)" opacity="0.18" />
      <path d="M160 168 v22" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M140 190 h40"
        stroke="var(--primary)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* three learners */}
      {[
        { x: 100, scale: 1 },
        { x: 160, scale: 1.08 },
        { x: 220, scale: 1 },
      ].map((p, idx) => (
        <g key={idx} transform={`translate(${p.x} 0) scale(${p.scale})`}>
          <circle cx="0" cy="98" r="14" fill="var(--primary)" opacity={0.28 + idx * 0.06} />
          <path
            d="M0 84 a14 14 0 0 1 14 14 h-28 a14 14 0 0 1 14-14 Z"
            fill="var(--primary)"
            opacity={0.4 + idx * 0.06}
          />
          <path
            d="M-18 148 q3 -32 18 -32 q15 0 18 32 Z"
            fill="var(--primary)"
            opacity={0.16 + idx * 0.05}
          />
        </g>
      ))}
      {/* books on table */}
      <rect x="118" y="132" width="30" height="7" rx="2" fill="var(--card)" stroke="var(--primary)" strokeWidth="2" />
      <rect x="122" y="124" width="30" height="7" rx="2" fill="var(--card)" stroke="var(--primary)" strokeWidth="2" />
      <rect x="172" y="132" width="34" height="7" rx="2" fill="var(--card)" stroke="var(--primary)" strokeWidth="2" />
      {/* floating achievement */}
      <path d="M258 56 l2.6 7 7 2.6 -7 2.6 -2.6 7 -2.6 -7 -7 -2.6 7 -2.6 Z" fill="var(--primary)" opacity="0.45" />
      <circle cx="66" cy="72" r="4" fill="var(--primary)" opacity="0.35" />
      <circle cx="252" cy="112" r="3" fill="var(--primary)" opacity="0.3" />
    </Base>
  );
};

/* ------------------------------------------------------------------ */
/* Achievement icons                                                   */
/* ------------------------------------------------------------------ */

export const AchievementIcon: React.FC<{
  kind: 'medical' | 'engineering' | 'iit';
  className?: string;
}> = ({ kind, className = '' }) => (
  <svg
    viewBox="0 0 48 48"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {kind === 'medical' && (
      <>
        <path d="M24 42c-8-5.5-14-10.7-14-17a7 7 0 0 1 14-2 7 7 0 0 1 14 2c0 6.3-6 11.5-14 17Z" />
        <path d="M24 20v9M19.5 24.5h9" />
      </>
    )}
    {kind === 'engineering' && (
      <>
        <circle cx="24" cy="24" r="6" />
        <path d="M24 8v5M24 35v5M8 24h5M35 24h5M12.7 12.7l3.5 3.5M31.8 31.8l3.5 3.5M35.3 12.7l-3.5 3.5M16.2 31.8l-3.5 3.5" />
      </>
    )}
    {kind === 'iit' && (
      <>
        <path d="M24 8 40 15l-16 7L8 15 24 8Z" />
        <path d="M14 19v9c0 4 4.5 7 10 7s10-3 10-7v-9" />
        <path d="M40 15v11" />
      </>
    )}
  </svg>
);
