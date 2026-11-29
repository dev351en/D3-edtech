import React from 'react';
import { ArrowRight, CheckCircle2, BookOpen, FlaskConical, Users, Home, User, Award } from 'lucide-react';
import {
  FACILITIES,
  ACHIEVEMENTS,
  STUDY_MATERIALS,
  EVALUATION,
  requestEnquiryPrefill,
} from '../../lib/instituteContent';
import {
  AchievementIcon,
  AnimatedCounter,
  FacilityIllustration,
  SectionHeading,
} from './LandingPrimitives';

/* ────────────────────────────────────────────────────────────── */
/* How we teach — the three formats, then how progress is measured */
/* ────────────────────────────────────────────────────────────── */

export const LandingHowWeTeach: React.FC = () => (
  <section id="how-we-teach" className="bg-background py-16 sm:py-20 lg:py-24" data-enter="fade-up">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        title="Three ways to learn with me. The same standard in each."
        description="Pick the format that fits the student. Every option comes with the same assessments, the same honest feedback, and the same progress tracking."
      />

      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {FACILITIES.map((facility, index) => {
          const FacilityIcon = facility.id === 'home' ? Home : facility.id === 'individual' ? User : Users;
          return (
            <article
              key={facility.id}
              className="lift group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:border-primary/30"
              data-enter="fade-up"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/10" />
                <FacilityIllustration variant={facility.id} className="h-full w-full relative z-10" />
                <div className="absolute top-3 left-3 flex items-center justify-center">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-white/90 dark:bg-[#071a36]/90 backdrop-blur-sm shadow-sm">
                    <FacilityIcon className="size-5 text-primary" aria-hidden="true" />
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-4 p-5">
                <div>
                  <h3 className="m-0 font-heading text-[17px] font-bold leading-tight tracking-[-0.015em] text-foreground">
                    {facility.title}
                  </h3>
                  <p className="m-0 mt-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-primary">
                    {facility.subtitle}
                  </p>
                </div>

                <p className="m-0 text-[13.5px] leading-relaxed text-muted-foreground">
                  {facility.description}
                </p>

                <ul className="m-0 flex list-none flex-col gap-2 p-0" role="list">
                  {facility.features.slice(0, 4).map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-[13px] leading-snug text-foreground/80"
                    >
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-success"
                        aria-hidden="true"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                {facility.note && (
                  <p className="m-0 rounded-lg bg-muted/60 px-3 py-2 text-[11.5px] leading-relaxed text-muted-foreground">
                    {facility.note}
                  </p>
                )}

                <a
                  href="#admissions"
                  onClick={() => requestEnquiryPrefill({ tuitionType: facility.id })}
                  className="pressable mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-[13.5px] font-semibold text-primary-foreground hover:bg-[var(--primary-hover)]"
                >
                  Enquire about {facility.title.toLowerCase()}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Evaluation workflow — one line, five steps, no card grid needed. */}
      <div className="mt-12 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="m-0 font-heading text-[16px] font-bold text-foreground">
            How I measure progress
          </h3>
          <span className="rounded-full bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-primary">
            {EVALUATION.workflow.length} steps
          </span>
        </div>

        <ol className="m-0 mt-5 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 lg:grid-cols-5">
          {EVALUATION.workflow.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/12 font-mono text-[13px] font-bold text-primary">
                {index + 1}
              </span>
              <p className="m-0 truncate font-heading text-[13px] font-bold text-foreground">
                {step}
              </p>
            </li>
          ))}
        </ol>

        <p className="m-0 mt-4 text-[12.5px] leading-relaxed text-muted-foreground">
          {EVALUATION.intro}
        </p>
      </div>
    </div>
  </section>
);

/* ────────────────────────────────────────────────────────────── */
/* Student results                                                 */
/* ────────────────────────────────────────────────────────────── */

export const LandingResults: React.FC = () => (
  <section id="results" className="bg-muted/40 py-16 sm:py-20 lg:py-24" data-enter="fade-up">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        title="Results from the students I have taught"
        description="Historical outcomes from the last two academic years. They describe what happened to these students — they are not a promise about what will happen to yours."
      />

      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
        {ACHIEVEMENTS.map((achievement, index) => (
          <article
            key={achievement.id}
            className="lift flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm"
            data-enter="fade-up"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <AchievementIcon kind={achievement.icon} className="size-6" />
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {achievement.exam}
              </span>
            </div>

            <p className="m-0 mt-6 font-mono text-[54px] font-bold leading-none tracking-[-0.04em] text-foreground tabular-nums">
              <AnimatedCounter value={achievement.count} label={achievement.title} />
            </p>

            <h3 className="m-0 mt-3 font-heading text-[15px] font-bold leading-snug text-foreground">
              {achievement.title}
            </h3>

            <p className="m-0 mt-2 text-[13px] leading-relaxed text-muted-foreground">
              {achievement.description}
            </p>
          </article>
        ))}
      </div>

      <p className="m-0 mt-6 text-center text-[11.5px] leading-relaxed text-muted-foreground">
        Figures are historical student achievements and should not be read as guaranteed outcomes.
        The three qualification groups are not assumed to contain unique students.
      </p>
    </div>
  </section>
);

/* ────────────────────────────────────────────────────────────── */
/* What you get                                                    */
/* ────────────────────────────────────────────────────────────── */

export const LandingWhatYouGet: React.FC = () => (
  <section id="what-you-get" className="bg-background py-16 sm:py-20 lg:py-24" data-enter="fade-up">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start lg:gap-14">
        <div className="flex flex-col gap-5">
          <SectionHeading
            title={STUDY_MATERIALS.heading}
            description={STUDY_MATERIALS.intro}
          />

          <div className="rounded-2xl border border-primary/25 bg-primary/5 p-5">
            <h3 className="m-0 font-heading text-[14px] font-bold text-foreground">
              {STUDY_MATERIALS.commitmentTitle}
            </h3>
            <p className="m-0 mt-2 text-[13.5px] leading-relaxed text-foreground/85">
              {STUDY_MATERIALS.commitment}
            </p>
          </div>

          <div>
            <h3 className="m-0 font-heading text-[14px] font-bold text-foreground">
              Why I choose these resources
            </h3>
            <p className="m-0 mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
              {STUDY_MATERIALS.curated}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-muted/50 px-4 py-3">
            <p className="m-0 text-[12px] leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">Important: </span>
              {STUDY_MATERIALS.policy}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h3 className="m-0 font-heading text-[14px] font-bold text-foreground">
              What every programme includes
            </h3>
            <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-primary">
              {STUDY_MATERIALS.resources.length} types
            </span>
          </div>

          <ul className="m-0 mt-5 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2" role="list">
            {STUDY_MATERIALS.resources.map((resource) => (
              <li
                key={resource}
                className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-[12.5px] leading-snug text-foreground/85"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                {resource}
              </li>
            ))}
          </ul>

          <div className="mt-5 flex items-center gap-2 rounded-xl border border-dashed border-border px-4 py-3 text-[12px] text-muted-foreground">
            <span className="size-2 shrink-0 rounded-full bg-success" aria-hidden="true" />
            Spend your energy on learning — the coaching resources are already prepared for you.
          </div>
        </div>
      </div>
    </div>
  </section>
);