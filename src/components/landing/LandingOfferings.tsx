import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Typography } from 'antd';
import {
  ACHIEVEMENTS,
  EVALUATION,
  FACILITIES,
  STUDY_MATERIALS,
  requestTuitionSelection,
} from '../../lib/instituteContent';
import {
  AchievementIcon,
  AnimatedCounter,
  FacilityIllustration,
  SectionHeading,
} from './LandingPrimitives';

const { Title, Paragraph, Text } = Typography;

/* ------------------------------------------------------------------ */
/* Facilities — one screen, three cards with hover lift                */
/* ------------------------------------------------------------------ */

export const LandingFacilities: React.FC = () => (
  <section
    id="facilities"
    className="scroll-mt-24 border-b border-border bg-background py-16 sm:py-20 lg:py-24"
  >
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <SectionHeading
        eyebrow="Tuition facilities"
        title="Three ways to learn. One standard of excellence."
        description="Flexible tuition formats to accommodate different academic requirements, learning preferences, and schedules."
        align="center"
      />

      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {FACILITIES.map((facility) => (
          <article
            key={facility.id}
            className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-primary/30"
          >
            <div className="border-b border-border bg-muted/40 p-3 aspect-[4/3]">
              <FacilityIllustration variant={facility.id} className="h-full w-full" />
            </div>
            <div className="flex flex-1 flex-col gap-4 p-5">
              <div>
                <h3 className="font-heading text-lg font-bold text-foreground">{facility.title}</h3>
                <p className="mt-1 text-[12px] font-semibold uppercase tracking-[0.1em] text-primary">{facility.subtitle}</p>
              </div>
              <p className="text-[13.5px] leading-relaxed text-muted-foreground">{facility.description}</p>
              <ul className="flex flex-col gap-2" role="list">
                {facility.features.slice(0, 5).map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-[13px] text-foreground/80">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-hidden="true" />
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
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Enquire Now
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Achievements — one screen, type-led moment                          */
/* ------------------------------------------------------------------ */

export const LandingAchievements: React.FC = () => (
  <section
    id="achievements"
    className="scroll-mt-24 border-b border-border bg-muted/30 py-16 sm:py-20 lg:py-24"
  >
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <SectionHeading
        eyebrow="Student achievements"
        title="Our students. Their achievements."
        description="Historical student achievements reflect dedication, disciplined preparation, and consistent academic effort."
      />

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {ACHIEVEMENTS.map((achievement) => (
          <article
            key={achievement.id}
            className={`relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${achievement.accent} bg-card p-6 shadow-sm`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex size-12 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
                <AchievementIcon kind={achievement.icon} className="size-7" />
              </div>
              <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{achievement.exam}</span>
            </div>
            <p className="mt-6 font-mono text-[52px] font-bold leading-none text-foreground tabular-nums">
              <AnimatedCounter value={achievement.count} />
            </p>
            <h3 className="mt-3 font-heading text-base font-bold text-foreground">{achievement.title}</h3>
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

/* ------------------------------------------------------------------ */
/* Study Materials — one screen, photo-led                             */
/* ------------------------------------------------------------------ */

export const LandingMaterials: React.FC = () => (
  <section
    id="materials"
    className="scroll-mt-24 border-b border-border bg-background py-16 sm:py-20 lg:py-24"
  >
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <div className="flex flex-col gap-5">
          <SectionHeading
            eyebrow="Comprehensive study materials"
            title={STUDY_MATERIALS.heading}
            description={STUDY_MATERIALS.intro}
          />

          <div className="rounded-2xl border border-primary/25 bg-primary/5 p-5">
            <Title level={5} className="!m-0 font-heading text-sm font-bold text-foreground">{STUDY_MATERIALS.commitmentTitle}</Title>
            <Paragraph className="!mt-2 !text-[13.5px] !leading-relaxed !text-foreground/85">{STUDY_MATERIALS.commitment}</Paragraph>
          </div>

          <div>
            <Title level={5} className="!m-0 font-heading text-sm font-bold text-foreground">Curated with competitive excellence in mind</Title>
            <Paragraph className="!mt-2 !text-[13.5px] !leading-relaxed !text-muted-foreground">{STUDY_MATERIALS.curated}</Paragraph>
          </div>

          <div className="rounded-xl border border-border bg-muted/50 px-4 py-3">
            <Text className="!text-[12px] !leading-relaxed !text-muted-foreground">
              <span className="font-semibold text-foreground">Important policy clarification: </span>
              {STUDY_MATERIALS.policy}
            </Text>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <Title level={5} className="!m-0 font-heading text-sm font-bold text-foreground">What every programme includes</Title>
            <span className="rounded-full bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-primary">{STUDY_MATERIALS.resources.length} resource types</span>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2" role="list">
            {STUDY_MATERIALS.resources.map((resource) => (
              <li key={resource} className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-[13px] leading-snug text-foreground/85">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-hidden="true" />
                {resource}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-dashed border-border px-4 py-3 text-[12px] text-muted-foreground">
            <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
            Focus your energy on learning — the coaching resources are prepared for you.
          </div>
        </div>
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Evaluation — one screen, clean workflow                             */
/* ------------------------------------------------------------------ */

const WORKFLOW_ICONS = ['book', 'pencil', 'clipboard', 'chart', 'trend'] as const;

const WorkflowGlyph: React.FC<{ kind: (typeof WORKFLOW_ICONS)[number] }> = ({ kind }) => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === 'book' && <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z" /><path d="M4 5.5v16M8 7h8M8 11h6" /></>}
    {kind === 'pencil' && <><path d="m4 20 4-1 11-11a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /><path d="m14 6 4 4" /></>}
    {kind === 'clipboard' && <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h4" /></>}
    {kind === 'chart' && <><path d="M4 20V4M4 20h16" /><path d="m7 15 4-4 3 2 5-6" /></>}
    {kind === 'trend' && <><path d="m4 16 5-5 4 3 7-8" /><path d="M15 6h5v5" /></>}
  </svg>
);

export const LandingEvaluation: React.FC = () => (
  <section
    id="evaluation"
    className="scroll-mt-24 border-b border-border bg-muted/30 py-16 sm:py-20 lg:py-24"
  >
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <SectionHeading
        eyebrow="Regular evaluations"
        title={EVALUATION.heading}
        description={EVALUATION.intro}
        align="center"
      />

      <div className="mt-10 rounded-2xl border border-[#0D2347] bg-gradient-to-br from-[#071A36] via-[#0A2347] to-[#071A36] p-5 shadow-xl sm:p-6">
        <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-5" role="list">
          {EVALUATION.workflow.map((step, index) => (
            <li key={step} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-white">
                <WorkflowGlyph kind={WORKFLOW_ICONS[index]} />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] text-white/50">STEP {index + 1}</p>
                <p className="truncate font-heading text-[13.5px] font-bold text-white">{step}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {EVALUATION.features.map((feature) => (
          <div key={feature.title} className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <Title level={5} className="!m-0 font-heading text-[14px] font-bold text-foreground">{feature.title}</Title>
            <Paragraph className="!mt-2 !text-[13px] !leading-relaxed !text-muted-foreground">{feature.detail}</Paragraph>
          </div>
        ))}
      </div>
    </div>
  </section>
);