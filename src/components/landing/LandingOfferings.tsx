import React from 'react';
import { ArrowRight, CheckCircle2, Home, User, Users } from 'lucide-react';
import {
  FACILITIES,
  requestEnquiryPrefill,
} from '../../lib/instituteContent';
import { SectionHeading } from './LandingPrimitives';

/* Tuition Options — three formats, one standard */
export const LandingHowWeTeach: React.FC = () => (
  <section id="how-we-teach" className="bg-background py-16 sm:py-20 lg:py-24" data-enter="fade-up">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        title="Three ways to learn. The same standard in each."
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
                <div className="relative z-10 h-full w-full flex items-center justify-center">
                  <div className="aspect-square w-full max-w-xs">
                    <FacilityIcon className="size-full text-primary/20" aria-hidden="true" />
                  </div>
                </div>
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

      {/* Key differentiator — the same teaching loop for all formats */}
      <div className="mt-12 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="m-0 font-heading text-[16px] font-bold text-foreground">
            Same teaching loop for every format
          </h3>
          <span className="rounded-full bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-primary">
            4 steps
          </span>
        </div>

        <ol className="m-0 mt-5 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4">
          {['Understand', 'Practise', 'Test', 'Review'].map((step, index) => (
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
          Whether at your home, one-on-one, or around a small table — the method doesn't change.
        </p>
      </div>
    </div>
  </section>
);