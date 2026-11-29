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

// Images from Unsplash for each class level
const CLASS_IMAGES = {
  1: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=250&fit=crop&auto=format', // Primary school
  6: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&h=250&fit=crop&auto=format', // Middle school
  9: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=400&h=250&fit=crop&auto=format', // High school
  11: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=400&h=250&fit=crop&auto=format', // Senior secondary
} as const;

export const LandingClasses: React.FC = () => (
  <section id="classes" className="bg-muted/40 py-16 sm:py-20 lg:py-24" data-enter="fade-up">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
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
            <div className="relative aspect-[16/10] overflow-hidden">
              <img
                src={CLASS_IMAGES[course.grade as keyof typeof CLASS_IMAGES]}
                alt={`${course.name} students learning`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <ClassShieldCrest
                  classNumber={course.grade}
                  classLabel={course.name}
                  size="lg"
                  className="drop-shadow-md"
                />
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/90 bg-black/40 backdrop-blur-sm px-2 py-1 rounded">
                  {course.track}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-5">
              <div>
                <h3 className="m-0 font-heading text-[17px] font-bold leading-tight tracking-[-0.015em] text-foreground">
                  {course.name}
                </h3>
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