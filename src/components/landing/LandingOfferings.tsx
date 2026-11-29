import React from 'react';
import { ArrowRight, CheckCircle2, Award, BookOpen, Target, Zap } from 'lucide-react';
import {
  FACILITIES,
  ACHIEVEMENTS,
  STUDY_MATERIALS,
  EVALUATION,
  requestTuitionSelection,
} from '../../lib/instituteContent';
import { AchievementIcon, AnimatedCounter, FacilityIllustration, SectionHeading } from './LandingPrimitives';

/**
 * Offerings — three focused sections instead of four cluttered ones.
 * 1. How We Teach (Facilities + Evaluation combined)
 * 2. Student Results (Achievements)
 * 3. What You Get (Materials)
 */
export const LandingHowWeTeach: React.FC = () => (
  <section
    id="how-we-teach"
    className="border-b border-border bg-background py-16 sm:py-20 lg:py-24"
    data-enter="fade-up"
  >
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        eyebrow="How we teach"
        title="Three ways to learn with me. The same standard in each."
        description="Pick the format that fits the student. Every option comes with the same assessments, the same honest feedback, and the same progress tracking."
      />

      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {FACILITIES.map((facility) => (
          <article
            key={facility.id}
            className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-primary/30"
            data-enter="fade-up"
            style={{ animationDelay: `${FACILITIES.indexOf(facility) * 80}ms` }}
          >
            <div className="border-b border-border bg-muted/40 p-3 aspect-[4/3]">
              <FacilityIllustration variant={facility.id} className="h-full w-full" />
            </div>
            <div className="flex flex-1 flex-col gap-4 p-5">
              <div>
                <h3 className="font-display text-lg font-bold text-foreground">{facility.title}</h3>
                <p className="mt-1 text-[12px] font-semibold uppercase tracking-[0.1em] text-primary">{facility.subtitle}</p>
              </div>
              <p className="text-[13.5px] leading-relaxed text-muted-foreground">{facility.description}</p>
              <ul className="flex flex-col gap-2" role="list">
                {facility.features.slice(0, 4).map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-[13px] text-foreground/80">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              {facility.note && (
                <p className="rounded-lg bg-muted/60 px-3 py-2 text-[11.5px] leading-relaxed text-muted-foreground">{facility.note}</p>
              )}
              <a
                href="#admissions"
                onClick={() => requestTuitionSelection(facility.id)}
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98]"
              >
                Enquire Now
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* Evaluation workflow — inline, not separate section */}
      <div className="mt-14 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-foreground">How I measure progress</h3>
          <span className="rounded-full bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-primary">
            {EVALUATION.workflow.length} steps
          </span>
        </div>
        <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5" role="list">
          {EVALUATION.workflow.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 font-mono text-base font-bold text-primary">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-[13.5px] font-bold text-foreground">{step}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
);

/* ────────────────────────────────────────────────────────────── */
/* Student Results — one screen, clean cards                       */
/* ────────────────────────────────────────────────────────────── */

export const LandingResults: React.FC = () => (
  <section
    id="results"
    className="border-b border-border bg-muted/30 py-16 sm:py-20 lg:py-24"
    data-enter="fade-up"
  >
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        eyebrow="Student results"
        title="Results from the students I have taught"
        description="Historical outcomes from the last two academic years. They describe what happened to these students — they are not a promise about what will happen to yours."
      />

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {ACHIEVEMENTS.map((achievement, idx) => (
          <article
            key={achievement.id}
            className={`relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${achievement.accent} bg-card p-6 shadow-sm`}
            data-enter="fade-up"
            style={{ animationDelay: `${idx * 80}ms` }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex size-12 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
                <AchievementIcon kind={achievement.icon} className="size-7" />
              </div>
              <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{achievement.exam}</span>
            </div>
            <p className="mt-6 font-mono text-[52px] font-bold leading-none text-foreground tabular-nums">
              <AnimatedCounter value={achievement.count} label={achievement.title} />
            </p>
            <h3 className="mt-3 font-display text-base font-bold text-foreground">{achievement.title}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{achievement.description}</p>
          </article>
        ))}
      </div>

      <p className="mt-6 text-center text-[11px] leading-relaxed text-muted-foreground">
        Figures are historical student achievements and should not be read as guaranteed outcomes. The three qualification groups are not assumed to contain unique students.
      </p>
    </div>
  </section>
);

/* ────────────────────────────────────────────────────────────── */
/* What You Get — materials, one screen                            */
/* ────────────────────────────────────────────────────────────── */

export const LandingWhatYouGet: React.FC = () => (
  <section
    id="what-you-get"
    className="border-b border-border bg-background py-16 sm:py-20 lg:py-24"
    data-enter="fade-up"
  >
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <div className="flex flex-col gap-5">
          <SectionHeading
            eyebrow="What you get"
            title={STUDY_MATERIALS.heading}
            description={STUDY_MATERIALS.intro}
          />

          <div className="rounded-2xl border border-primary/25 bg-primary/5 p-5">
            <h3 className="font-display text-sm font-bold text-foreground">{STUDY_MATERIALS.commitmentTitle}</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-foreground/85">{STUDY_MATERIALS.commitment}</p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-foreground">Why I choose these resources</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{STUDY_MATERIALS.curated}</p>
          </div>

          <div className="rounded-xl border border-border bg-muted/50 px-4 py-3">
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">Important: </span>
              {STUDY_MATERIALS.policy}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-foreground">What every programme includes</h3>
            <span className="rounded-full bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-primary">{STUDY_MATERIALS.resources.length} resource types</span>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2" role="list">
            {STUDY_MATERIALS.resources.map((resource) => (
              <li key={resource} className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-[13px] leading-snug text-foreground/85">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                {resource}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-dashed border-border px-4 py-3 text-[12px] text-muted-foreground">
            <span className="size-2 rounded-full bg-success" aria-hidden="true" />
            Spend your energy on learning — the coaching resources are already prepared for you.
          </div>
        </div>
      </div>
    </div>
  </section>
);