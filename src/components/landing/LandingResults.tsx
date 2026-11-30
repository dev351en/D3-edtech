import React from 'react';
import { Award, BookOpenCheck, FlaskConical } from 'lucide-react';
import {
  ACHIEVEMENTS,
  METRICS,
} from '../../lib/instituteContent';
import { SectionHeading } from './LandingPrimitives';

/**
 * Achievement icon - inline SVG for each exam type
 */
const AchievementIcon: React.FC<{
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

/**
 * Student results — compact evidence strip
 */
export const LandingResults: React.FC = () => (
  <section id="results" className="bg-muted/40 py-12 sm:py-16" data-enter="fade-up">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        title="Results from the students I have taught"
        description="Historical outcomes — not a promise of future results."
      />

      <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3">
        {ACHIEVEMENTS.map((achievement, index) => (
          <article
            key={achievement.id}
            className="lift flex flex-col rounded-xl border border-border bg-card p-4 shadow-sm"
            data-enter="fade-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <AchievementIcon kind={achievement.icon} className="size-5" />
              </span>
              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {achievement.exam}
              </span>
            </div>

            <p className="m-0 mt-4 font-mono text-[36px] font-bold leading-none tracking-[-0.03em] text-foreground tabular-nums">
              {achievement.count}
            </p>

            <h3 className="m-0 mt-2 font-heading text-[13px] font-bold leading-snug text-foreground">
              {achievement.title}
            </h3>

            <p className="m-0 mt-1 text-[12px] leading-snug text-muted-foreground">
              {achievement.description}
            </p>
          </article>
        ))}
      </div>

      <p className="m-0 mt-4 text-center text-[10.5px] leading-relaxed text-muted-foreground">
        Historical outcomes — not guaranteed. Groups may overlap.
      </p>
    </div>
  </section>
);