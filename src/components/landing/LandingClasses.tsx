import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  COURSE_CATALOGUE,
  requestEnquiryPrefill,
} from '../../lib/instituteContent';
import { ClassShieldCrest } from '../AcademyIllustrations';
import { SectionHeading } from './LandingPrimitives';

/**
 * Classes — four cards, one row, equal heights.
 *
 * The card title now matches the exact label the enquiry form offers, so
 * "Enquire about this class" can preselect it instead of dropping the reader
 * into an empty dropdown.
 */
export const LandingClasses: React.FC = () => (
  <section id="classes" className="bg-muted/40 py-16 sm:py-20 lg:py-24" data-enter="fade-up">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        eyebrow="The classes I teach"
        title="School preparation and competitive exams, in the classes I actually run"
        description="Every programme runs on the same three rails: the concept explained properly, the resources prepared by me, and a test after each chapter."
      />

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {COURSE_CATALOGUE.map((course, index) => (
          <article
            key={course.grade}
            className="lift group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:border-primary/30"
            data-enter="fade-up"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <div className="flex items-center justify-center border-b border-border/70 bg-primary/6 px-4 py-7">
              <ClassShieldCrest
                classNumber={course.grade}
                classLabel={course.name}
                size="lg"
                className="drop-shadow-md"
              />
            </div>

            <div className="flex flex-1 flex-col gap-3 p-5">
              <div>
                <h3 className="m-0 font-heading text-[17px] font-bold leading-tight tracking-[-0.015em] text-foreground">
                  {course.name}
                </h3>
                <p className="m-0 mt-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-primary">
                  {course.track}
                </p>
              </div>

              <p className="m-0 text-[13px] leading-relaxed text-muted-foreground">
                {course.focus}
              </p>

              <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" role="list">
                {course.subjects.map((subject) => (
                  <li
                    key={subject}
                    className="rounded-md border border-border bg-muted/60 px-2 py-1 text-[11px] font-medium text-foreground/80"
                  >
                    {subject}
                  </li>
                ))}
              </ul>

              <a
                href="#admissions"
                onClick={() => requestEnquiryPrefill({ studentClass: course.formValue })}
                className="pressable mt-auto inline-flex items-center gap-1.5 pt-1 text-[13px] font-semibold text-primary hover:underline"
              >
                Enquire about {course.name}
                <ArrowRight
                  className="size-3.5 transition-transform duration-200 ease-[var(--ease-smooth)] group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="m-0 mt-6 text-center text-[12.5px] leading-relaxed text-muted-foreground">
        Programme availability, batch schedules and fee arrangements are confirmed during admission
        enquiries.
      </p>
    </div>
  </section>
);
