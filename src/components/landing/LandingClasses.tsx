import React from 'react';
import { ArrowRight } from 'lucide-react';
import { COURSE_CATALOGUE } from '../../lib/instituteContent';
import { ClassShieldCrest } from '../AcademyIllustrations';
import { SectionHeading } from './LandingPrimitives';

/**
 * Classes — a clean card grid, one screen.
 * Blue-dominant accent tints with shield crests, no external images.
 */
export const LandingClasses: React.FC = () => {
  // Blue stays dominant: each crest gets a different depth of the brand tint.
  const classTheme: Record<number, { bg: string; border: string }> = {
    2: { bg: 'bg-primary/6', border: 'border-primary/15' },
    7: { bg: 'bg-primary/9', border: 'border-primary/20' },
    10: { bg: 'bg-primary/12', border: 'border-primary/25' },
    12: { bg: 'bg-primary/16', border: 'border-primary/30' },
  };

  return (
    <section
      id="classes"
      className="border-b border-border bg-background py-16 sm:py-20 lg:py-24"
      data-enter="fade-up"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <SectionHeading
          eyebrow="The classes I teach"
          title="School preparation and competitive exams, in the classes I actually run"
          description="I keep every programme on the same three rails: the concept explained properly, the resources prepared by me, and a test after each chapter."
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {COURSE_CATALOGUE.map((course) => {
            const theme = classTheme[course.grade];
            return (
              <article
                key={course.grade}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-primary/30"
                data-enter="fade-up"
                style={{ animationDelay: `${COURSE_CATALOGUE.indexOf(course) * 80}ms` }}
              >
                <figure className="relative aspect-[4/3] overflow-hidden">
                  <div
                    className={`flex h-full w-full items-center justify-center ${theme.bg} ${theme.border}`}
                    aria-hidden="true"
                  >
                    <ClassShieldCrest
                      classNumber={course.grade}
                      classLabel={course.name}
                      size="lg"
                      className="drop-shadow-lg"
                    />
                  </div>
                </figure>

                <div className="p-5 flex flex-col gap-3">
                  <h3 className="font-display text-lg font-bold text-foreground">{course.name}</h3>
                  <p className="text-[13px] leading-relaxed text-muted-foreground">{course.focus}</p>

                  <ul className="flex flex-wrap gap-1.5" role="list">
                    {course.subjects.map((subject) => (
                      <li key={subject} className="rounded-md border border-border bg-muted/60 px-2 py-1 text-[11px] font-medium text-foreground/80">
                        {subject}
                      </li>
                    ))}
                  </ul>

                  <a
                    href="#admissions"
                    className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  >
                    Enquire about this class
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-center text-[13px] leading-relaxed text-muted-foreground">
          Programme availability, batch schedules and fee arrangements are confirmed during admission enquiries.
        </p>
      </div>
    </section>
  );
};