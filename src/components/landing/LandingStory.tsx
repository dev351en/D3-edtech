import React, { useState } from 'react';
import {
  Award,
  BookOpenCheck,
  FlaskConical,
  GraduationCap,
  MapPin,
  Quote,
  Sparkles,
} from 'lucide-react';
import { EDUCATOR, PHILOSOPHY, TIMELINE, BRAND } from '../../lib/instituteContent';
import { SectionHeading } from './LandingPrimitives';

/* ------------------------------------------------------------------ */
/* Academic emblem — symbolic, not a portrait                          */
/* ------------------------------------------------------------------ */

const AcademicEmblem: React.FC = () => (
  <svg
    viewBox="0 0 200 200"
    className="h-full w-full"
    role="img"
    aria-label="Academic crest with a graduation cap, chemistry flask and laurel"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="emblem-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.22" />
        <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.05" />
      </linearGradient>
      <linearGradient id="emblem-flask" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.55" />
        <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.2" />
      </linearGradient>
    </defs>
    <rect x="8" y="8" width="184" height="184" rx="42" fill="url(#emblem-bg)" />
    <circle
      cx="100"
      cy="100"
      r="70"
      stroke="var(--primary)"
      strokeOpacity="0.25"
      strokeWidth="1.5"
      strokeDasharray="4 6"
    />
    <path
      d="M40 118c-8-12-9-28-4-42M40 118c10 2 20-2 26-9M46 100c-8-9-11-22-8-34M46 100c10 1 19-4 24-11"
      stroke="var(--primary)"
      strokeOpacity="0.45"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path
      d="M160 118c8-12 9-28 4-42M160 118c-10 2-20-2-26-9M154 100c8-9 11-22 8-34M154 100c-10 1-19-4-24-11"
      stroke="var(--primary)"
      strokeOpacity="0.45"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path d="M100 52 150 72l-50 20-50-20 50-20Z" fill="var(--primary)" fillOpacity="0.5" />
    <path
      d="M68 82v18c0 8 14 14 32 14s32-6 32-14V82"
      stroke="var(--primary)"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M150 72v22" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
    <circle cx="150" cy="99" r="4" fill="var(--primary)" />
    <path
      d="M90 112h20M94 112v10l-13 22a7 7 0 0 0 6 10h26a7 7 0 0 0 6-10l-13-22v-10"
      stroke="var(--primary)"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M85 148h30l-6.5 11a4 4 0 0 1-3.5 2H95a4 4 0 0 1-3.5-2L85 148Z"
      fill="url(#emblem-flask)"
    />
    <circle cx="97" cy="155" r="2" fill="var(--primary)" />
    <circle cx="106" cy="159" r="1.6" fill="var(--primary)" />
  </svg>
);

const QualificationIcon: React.FC<{ index: number }> = ({ index }) => {
  const Icon = index === 0 ? GraduationCap : index === 1 ? BookOpenCheck : Award;
  return <Icon className="size-5" aria-hidden="true" />;
};

/* ------------------------------------------------------------------ */
/* Educator                                                            */
/* ------------------------------------------------------------------ */

export const LandingEducator: React.FC = () => {
  const [bioExpanded, setBioExpanded] = useState(false);
  const visibleBio = bioExpanded ? EDUCATOR.biography : EDUCATOR.biography.slice(0, 3);

  return (
    <section id="educator" className="bg-background py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <SectionHeading
          eyebrow="Meet your educator"
          title="Devendra Dubey — M.Sc. Chemistry, IIT Gandhinagar"
          description={EDUCATOR.intro}
        />

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-6">
          {/* Credential card */}
          <div
            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            data-enter="fade-up"
          >
            <div className="mx-auto aspect-square w-full max-w-[200px]">
              <AcademicEmblem />
            </div>

            <div className="mt-5 text-center">
              <h3 className="m-0 font-heading text-[18px] font-bold tracking-[-0.015em] text-foreground">
                {BRAND.founderName}
              </h3>
              <p className="m-0 mt-1.5 inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
                <MapPin className="size-3.5" aria-hidden="true" />
                {BRAND.location}
              </p>
            </div>

            <div aria-hidden="true" className="my-5 h-px bg-border" />

            <div className="grid grid-cols-3 divide-x divide-border text-center">
              {[
                { value: '9.95', label: 'UG CGPA' },
                { value: '8.45', label: 'PG CGPA' },
                { value: '403', label: 'IIT JAM AIR', accent: true },
              ].map((stat) => (
                <div key={stat.label} className="px-1.5">
                  <p
                    className={`m-0 font-mono text-[22px] font-bold leading-none tracking-[-0.03em] tabular-nums ${
                      stat.accent ? 'text-primary' : 'text-foreground'
                    }`}
                  >
                    {stat.value}
                  </p>
                  <p className="m-0 mt-1.5 text-[10px] font-semibold uppercase leading-none tracking-[0.1em] text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div aria-hidden="true" className="my-5 h-px bg-border" />

            <ul className="m-0 flex list-none flex-wrap justify-center gap-1.5 p-0">
              {EDUCATOR.badges.map((badge) => (
                <li
                  key={badge}
                  className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-primary"
                >
                  <Sparkles className="size-2.5" aria-hidden="true" />
                  {badge}
                </li>
              ))}
            </ul>
          </div>

          {/* Qualifications + biography */}
          <div className="flex flex-col gap-4">
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {EDUCATOR.qualifications.map((qual, index) => (
                <li
                  key={qual.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-sm"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <QualificationIcon index={index} />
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
              ))}
            </ul>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <FlaskConical className="size-4 text-primary" aria-hidden="true" />
                <h4 className="m-0 font-heading text-[13.5px] font-bold text-foreground">
                  Biography
                </h4>
              </div>

              <div className="mt-3 flex flex-col gap-2.5">
                {visibleBio.map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 40)}
                    className="m-0 text-[13.5px] leading-relaxed text-muted-foreground"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setBioExpanded((value) => !value)}
                aria-expanded={bioExpanded}
                className="pressable mt-3 rounded-lg text-[13px] font-semibold text-primary hover:underline"
              >
                {bioExpanded ? 'Show less' : 'Read the full journey'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Philosophy                                                          */
/* ------------------------------------------------------------------ */

export const LandingPhilosophy: React.FC = () => (
  <section id="philosophy" className="bg-muted/40 py-16 sm:py-20 lg:py-24">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start lg:gap-14">
        <div className="flex flex-col gap-7">
          <SectionHeading
            eyebrow="Teaching philosophy"
            title={PHILOSOPHY.heading}
            description={PHILOSOPHY.intro}
          />

          {/*
            Numbered rules on hairlines, two columns wide. The previous version
            boxed every rule into a full-width bar, which flattened the rhythm
            and made eight short lines read as one long wall.
          */}
          <ol className="m-0 grid list-none grid-cols-1 gap-x-8 p-0 sm:grid-cols-2">
            {PHILOSOPHY.principles.map((principle, index) => (
              <li
                key={principle}
                className="flex items-baseline gap-3 border-t border-border py-3.5 text-[13.5px] leading-snug text-foreground/85"
              >
                <span className="w-4 shrink-0 font-mono text-[10.5px] font-semibold text-primary tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {principle}
              </li>
            ))}
          </ol>
        </div>

        <figure className="relative m-0 overflow-hidden rounded-2xl bg-[linear-gradient(150deg,var(--brand-deep-2)_0%,var(--brand-deep)_100%)] p-7 text-white shadow-[0_30px_70px_-40px_rgba(7,26,54,0.7)] sm:p-9">
          <Quote className="absolute right-6 top-6 size-16 text-white/10" aria-hidden="true" />
          <div className="relative flex flex-col gap-4">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70">
              Founder's note
            </span>
            <blockquote className="m-0 text-[14px] font-normal leading-[1.72] text-white/85 sm:text-[15px]">
              “{PHILOSOPHY.founderMessage}”
            </blockquote>
            <figcaption className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/60">
              {BRAND.founderName} · M.Sc. Chemistry · IIT Gandhinagar · IIT JAM AIR 403
            </figcaption>
          </div>
        </figure>
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */

export const LandingTimeline: React.FC = () => (
  <section id="journey" className="bg-background py-16 sm:py-20 lg:py-24">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        eyebrow="Our third year · 2026"
        title={TIMELINE.heading}
        description="The students I have taught so far, the cohort I am teaching right now, and the standard I am holding to in year three."
        align="center"
      />

      <div className="relative mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
        <div
          aria-hidden="true"
          className="absolute left-[16.6%] right-[16.6%] top-[32px] hidden h-px bg-border md:block"
        />
        {TIMELINE.milestones.map((milestone, index) => (
          <div key={milestone.label} className="relative flex flex-col items-center text-center">
            <div
              className={`relative z-10 flex size-16 items-center justify-center rounded-2xl border-2 ${
                index === 1
                  ? 'border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                  : 'border-border bg-card text-primary'
              }`}
            >
              <span className="font-mono text-[20px] font-bold tracking-[-0.03em]">
                {milestone.value}
              </span>
            </div>
            <p className="m-0 mt-4 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-primary">
              {milestone.label}
            </p>
            <p className="m-0 mt-1 font-heading text-[14px] font-bold text-foreground">
              {milestone.unit}
            </p>
            <p className="m-0 mt-2.5 max-w-[32ch] text-[13px] leading-relaxed text-muted-foreground">
              {milestone.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  </section>
);
