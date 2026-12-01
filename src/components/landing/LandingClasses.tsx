import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  COURSE_CATALOGUE,
  requestEnquiryPrefill,
} from '../../lib/instituteContent';
import { SectionHeading } from './LandingPrimitives';

/** Class tile images mapped by catalogue grade */
const CLASS_TILES: Record<number, string> = {
  1: '/images/classes/d3v3ndra_class_1_2_512.png',      // Classes 1–5
  3: '/images/classes/d3v3ndra_class_3_5_512.png',
  6: '/images/classes/d3v3ndra_class_6_8_512.png',      // Classes 6–8
  9: '/images/classes/d3v3ndra_class_9_10_512.png',     // Classes 9–10
  11: '/images/classes/d3v3ndra_class_11_12_512.png',   // Classes 11–12
  13: '/images/classes/d3v3ndra_olympiads_512.png',     // Olympiad Training
};

export const LandingClasses: React.FC = () => (
  <section id="classes" className="bg-muted/40 py-16 sm:py-20 lg:py-24" data-enter="fade-up">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        title="Classes and exam preparation"
        description="Choose your class or exam to ask about subjects and lesson times."
      />

      <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-border py-3 text-sm">
        <strong>School curricula</strong>
        <img src="/images/cbse.png" alt="CBSE" className="h-10 w-32 rounded bg-white object-contain p-1" />
        <img src="/images/ib.svg" alt="International Baccalaureate" className="size-10 rounded bg-white object-contain p-1" />
        <span>IB · ICSE / ISC · State boards</span>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COURSE_CATALOGUE.map((course, index) => (
          <article
            key={course.grade}
            className="lift group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:border-primary/30"
            data-enter="fade-up"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <div className="relative aspect-[2/1] overflow-hidden">
              <img
                src={CLASS_TILES[course.grade]}
                alt={`${course.name} — academic illustration`}
                className="w-full h-full object-contain bg-[#f6f7fb]"
                loading="lazy"
                width={512}
                height={320}
              />
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
              <div>
                <h3 className="m-0 font-heading text-[17px] font-bold leading-tight tracking-[-0.015em] text-foreground">
                  {course.name}
                </h3>
              </div>

              <p className="m-0 text-[13px] leading-relaxed text-muted-foreground">
                {course.focus}
              </p>

              {course.grade === 13 && (
                <div className="flex items-center gap-3 border-y border-border py-2 text-xs leading-relaxed">
                  <a href="https://sofworld.org/"><img src="/images/sof.jpg" alt="Science Olympiad Foundation" className="h-10 w-20 object-contain" /></a>
                  <span>For CBSE, IB, ICSE / ISC and state-board students. Tell me your board when you enquire.</span>
                </div>
              )}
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
                onClick={() => requestEnquiryPrefill(course.grade === 13 ? { academicGoal: 'Olympiad Preparation' } : { studentClass: course.formValue })}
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