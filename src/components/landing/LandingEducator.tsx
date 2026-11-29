import React from 'react';
import { MapPin, Award, BookOpenCheck, GraduationCap } from 'lucide-react';
import { EDUCATOR, BRAND } from '../../lib/instituteContent';
import { SectionHeading } from './LandingPrimitives';

/**
 * Compact educator card — photo already in hero, so this focuses on credentials + brief bio.
 */
export const LandingEducator: React.FC = () => (
  <section id="educator" className="bg-background py-16 sm:py-20 lg:py-24" data-enter="fade-up">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        title="Devendra Dubey — M.Sc. Chemistry, IIT Gandhinagar"
        description={EDUCATOR.intro}
      />

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-8">
        {/* Credentials card */}
        <div
          className="rounded-2xl border border-border bg-card p-6 shadow-sm"
          data-enter="fade-up"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Award className="size-8" aria-hidden="true" />
            </div>
            <div>
              <h3 className="m-0 font-heading text-[18px] font-bold tracking-[-0.015em] text-foreground">
                {BRAND.founderName}
              </h3>
              <p className="m-0 mt-1 text-[13px] text-muted-foreground">
                M.Sc. Chemistry · IIT Gandhinagar · IIT JAM AIR 403
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-3 divide-x divide-border text-center mb-6">
            {[
              { value: '9.95', label: 'UG CGPA' },
              { value: '8.45', label: 'PG CGPA' },
              { value: '403', label: 'IIT JAM AIR', accent: true },
            ].map((stat) => (
              <div key={stat.label} className="px-2 py-3">
                <dt
                  className={`m-0 font-mono text-[20px] font-bold leading-none tracking-[-0.03em] tabular-nums ${
                    stat.accent ? 'text-primary' : 'text-foreground'
                  }`}
                >
                  {stat.value}
                </dt>
                <dd className="m-0 mt-1 text-[10px] font-semibold uppercase leading-none tracking-[0.1em] text-muted-foreground">
                  {stat.label}
                </dd>
              </div>
            ))}
          </dl>

          <ul className="m-0 flex list-none flex-wrap justify-center gap-1.5 p-0 mb-6">
            {EDUCATOR.badges.map((badge) => (
              <li
                key={badge}
                className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-primary"
              >
                <Award className="size-2.5" aria-hidden="true" />
                {badge}
              </li>
            ))}
          </ul>

          <p className="m-0 text-center text-[12.5px] text-muted-foreground">
            Founder and teacher · {BRAND.location}
          </p>
        </div>

        {/* Qualifications + brief bio */}
        <div className="space-y-5">
          <ul className="space-y-3" role="list">
            {EDUCATOR.qualifications.map((qual, index) => {
              const Icon = index === 0 ? GraduationCap : index === 1 ? BookOpenCheck : Award;
              return (
                <li
                  key={qual.title}
                  className="flex items-start gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h4 className="m-0 font-heading text-[13.5px] font-bold leading-snug text-foreground">
                      {qual.title}
                    </h4>
                    <p className="m-0 mt-1 text-[12px] leading-relaxed text-muted-foreground">
                      {qual.institution}
                      {qual.affiliation ? ` · ${qual.affiliation}` : ''}
                      {qual.department ? ` · ${qual.department}` : ''}
                    </p>
                    {(qual.grade || qual.rank) && (
                      <span className="mt-2 inline-flex rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                        {qual.grade ?? qual.rank}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h4 className="m-0 font-heading text-[13.5px] font-bold text-foreground">
              Background
            </h4>
            <div className="mt-3 prose prose-sm max-w-none text-muted-foreground">
              {EDUCATOR.biography.slice(0, 4).map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="m-0 my-2 leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);