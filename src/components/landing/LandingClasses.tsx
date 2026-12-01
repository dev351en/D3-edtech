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
        title="School preparation and competitive exams, in the classes I actually run"
        description="Every programme runs on the same three rails: the concept explained properly, the resources prepared by me, and a test after each chapter."
      />

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COURSE_CATALOGUE.map((course, index) => (
          <article
            key={course.grade}
            className="lift group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:border-primary/30"
            data-enter="fade-up"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <img
                src={CLASS_TILES[course.grade]}
                alt={`${course.name} — academic illustration`}
                className="w-full h-full object-contain bg-[#f6f7fb]"
                loading="lazy"
                width={512}
                height={320}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                {course.grade === 13 || course.grade === 11 ? (
                  <a href={course.grade === 13 ? 'https://www.imo-official.org/' : 'https://jeemain.nta.nic.in/'} className="rounded-md bg-white p-1.5">
                    <img className="h-8 w-20 object-contain" src={course.grade === 13 ? '/images/imo.svg' : '/images/nta.png'} alt={course.grade === 13 ? 'International Mathematical Olympiad website' : 'National Testing Agency: JEE Main website'} />
                  </a>
                ) : <span />}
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