import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CLASS_OPTIONS,
  COURSE_CATALOGUE,
  requestEnquiryPrefill,
} from '../../lib/instituteContent';
import { SectionHeading } from './LandingPrimitives';

/** Class tile images mapped by catalogue grade */
const CLASS_TILES: Record<number, string> = {
  1: '/images/classes/d3v3ndra_class_1_2_512.png', // Classes 1–5
  3: '/images/classes/d3v3ndra_class_3_5_512.png',
  6: '/images/classes/d3v3ndra_class_6_8_512.png', // Classes 6–8
  9: '/images/classes/d3v3ndra_class_9_10_512.png', // Classes 9–10
  11: '/images/classes/d3v3ndra_class_11_12_512.png', // Classes 11–12
  13: '/images/classes/d3v3ndra_olympiads_512.png', // Olympiad Training
};

export const LandingClasses: React.FC = () => (
  <section
    id="classes"
    className="bg-muted/40 py-16 sm:py-20 lg:py-24"
    data-enter="fade-up"
  >
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        title="Classes and exam preparation"
        description="Choose your class or exam to ask about subjects and lesson times."
      />

      <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-border py-3 text-sm">
        <strong>School curricula</strong>
        <img
          src="/images/cbse.png"
          alt="CBSE"
          className="h-10 w-32 rounded bg-white object-contain p-1"
        />
        <img
          src="/images/ib.svg"
          alt="International Baccalaureate"
          className="size-10 rounded bg-white object-contain p-1"
        />
        <span>IB · ICSE / ISC · State boards</span>
      </div>
      <div className="mt-6 grid gap-x-8 md:grid-cols-2">
        {COURSE_CATALOGUE.map((course, index) => (
          <article
            key={course.grade}
            className="flex items-start gap-4 border-b border-border py-5"
          >
            <img
              src={
                course.grade === 13
                  ? '/images/sof.jpg'
                  : CLASS_TILES[course.grade]
              }
              alt=""
              loading="lazy"
              width={80}
              height={80}
              className="size-16 shrink-0 rounded-lg object-contain sm:size-20"
            />
            <div className="min-w-0">
              <h3 className="text-lg font-semibold">{course.name}</h3>
              <p className="my-1 text-sm text-muted-foreground">
                {course.subjects.join(', ')}
              </p>
              <div className="flex flex-wrap gap-x-4">
                {course.grade === 13 ? (
                  <a
                    href="#admissions"
                    className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline"
                    onClick={() =>
                      requestEnquiryPrefill({
                        academicGoal: 'Olympiad Preparation',
                      })
                    }
                  >
                    Enquire about Olympiad Training
                  </a>
                ) : (
                  CLASS_OPTIONS.slice(
                    course.grade - 1,
                    COURSE_CATALOGUE[index + 1].grade - 1,
                  ).map((grade) => (
                    <a
                      key={grade}
                      href="#admissions"
                      aria-label={`Enquire about ${grade}`}
                      className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline"
                      onClick={() =>
                        requestEnquiryPrefill({ studentClass: grade })
                      }
                    >
                      {grade}
                      <ArrowRight className="ml-1 size-3" aria-hidden="true" />
                    </a>
                  ))
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);
