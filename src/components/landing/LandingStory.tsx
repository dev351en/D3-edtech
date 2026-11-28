import React, { useState } from 'react';
import { Award, BookOpenCheck, FlaskConical, GraduationCap, MapPin, Quote, Sparkles, User } from 'lucide-react';
import { Card, Divider, Tag, Typography } from 'antd';
import { EDUCATOR, PHILOSOPHY, TIMELINE, BRAND, METRICS } from '../../lib/instituteContent';
import { SectionHeading } from './LandingPrimitives';

const { Title, Text, Paragraph } = Typography;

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
    <circle cx="100" cy="100" r="70" stroke="var(--primary)" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 6" />
    <path d="M40 118c-8-12-9-28-4-42M40 118c10 2 20-2 26-9M46 100c-8-9-11-22-8-34M46 100c10 1 19-4 24-11" stroke="var(--primary)" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M160 118c8-12 9-28 4-42M160 118c-10 2-20-2-26-9M154 100c8-9 11-22 8-34M154 100c-10 1-19-4-24-11" stroke="var(--primary)" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M100 52 150 72l-50 20-50-20 50-20Z" fill="var(--primary)" fillOpacity="0.5" />
    <path d="M68 82v18c0 8 14 14 32 14s32-6 32-14V82" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M150 72v22" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
    <circle cx="150" cy="99" r="4" fill="var(--primary)" />
    <path d="M90 112h20M94 112v10l-13 22a7 7 0 0 0 6 10h26a7 7 0 0 0 6-10l-13-22v-10" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M85 148h30l-6.5 11a4 4 0 0 1-3.5 2H95a4 4 0 0 1-3.5-2L85 148Z" fill="url(#emblem-flask)" />
    <circle cx="97" cy="155" r="2" fill="var(--primary)" />
    <circle cx="106" cy="159" r="1.6" fill="var(--primary)" />
  </svg>
);

const QualificationIcon: React.FC<{ index: number }> = ({ index }) => {
  const Icon = index === 0 ? GraduationCap : index === 1 ? BookOpenCheck : Award;
  return <Icon className="size-5" aria-hidden="true" />;
};

/* ------------------------------------------------------------------ */
/* Educator — one screen, photo-led moment                             */
/* ------------------------------------------------------------------ */

export const LandingEducator: React.FC = () => {
  const [bioExpanded, setBioExpanded] = useState(false);
  const visibleBio = bioExpanded ? EDUCATOR.biography : EDUCATOR.biography.slice(0, 3);

  return (
    <section
      id="educator"
      className="scroll-mt-24 border-b border-border bg-muted/30 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Meet your educator"
          title="Devendra Dubey — M.Sc. Chemistry, IIT Gandhinagar"
          description="An educator with a strong academic background in chemistry and a commitment to conceptual, student-centred teaching."
        />

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          {/* Credentials card — left */}
          <Card
            className="h-full border-border shadow-sm"
            style={{ background: 'var(--card)' }}
          >
            <div className="flex flex-col gap-5 p-6">
              <div className="mx-auto aspect-square w-full max-w-[240px]">
                <AcademicEmblem />
              </div>

              <div className="text-center">
                <Title level={4} className="!m-0 font-heading text-lg font-bold text-foreground">
                  {BRAND.founderName}
                </Title>
                <div className="mt-2 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="size-4" aria-hidden="true" />
                  <span>{BRAND.location}</span>
                </div>
                <Text type="secondary" className="!mt-2 !block !text-sm !text-muted-foreground">
                  Concept-first mentorship for school and competitive preparation
                </Text>
              </div>

              <Divider className="!my-4" />

              <div className="grid grid-cols-3 divide-x divide-border text-center">
                <div className="px-2 py-2">
                  <Title level={3} className="!m-0 font-mono text-2xl font-bold text-foreground">9.95</Title>
                  <Text type="secondary" className="!mt-1 !block !text-[11px] !font-medium !uppercase !tracking-[0.1em] !text-muted-foreground">UG CGPA</Text>
                </div>
                <div className="px-2 py-2">
                  <Title level={3} className="!m-0 font-mono text-2xl font-bold text-foreground">8.45</Title>
                  <Text type="secondary" className="!mt-1 !block !text-[11px] !font-medium !uppercase !tracking-[0.1em] !text-muted-foreground">PG CGPA</Text>
                </div>
                <div className="px-2 py-2">
                  <Title level={3} className="!m-0 font-mono text-2xl font-bold text-primary">403</Title>
                  <Text type="secondary" className="!mt-1 !block !text-[11px] !font-medium !uppercase !tracking-[0.1em] !text-muted-foreground">IIT JAM AIR</Text>
                </div>
              </div>

              <Divider className="!my-4" />

              <div className="flex flex-wrap justify-center gap-1.5">
                {EDUCATOR.badges.map((badge) => (
                  <Tag
                    key={badge}
                    color="blue"
                    className="!m-0 !inline-flex !items-center !gap-1 !rounded-full !border-0 !bg-primary/10 !px-2.5 !py-1 !text-[11px] !font-semibold !uppercase !tracking-[0.12em] !text-primary"
                  >
                    <Sparkles className="size-3" aria-hidden="true" />
                    {badge}
                  </Tag>
                ))}
              </div>
            </div>
          </Card>

          {/* Qualifications + Biography — right */}
          <div className="flex flex-col gap-5">
            <div className="space-y-3">
              {EDUCATOR.qualifications.map((qual, index) => (
                <Card
                  key={qual.title}
                  className="border-border shadow-sm"
                  style={{ background: 'var(--card)' }}
                >
                  <div className="flex items-start gap-3.5 p-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <QualificationIcon index={index} />
                    </div>
                    <div className="min-w-0">
                      <Title level={5} className="!m-0 font-heading text-sm font-bold leading-snug text-foreground">
                        {qual.title}
                      </Title>
                      <Text type="secondary" className="!mt-1 !block !text-xs !leading-relaxed !text-muted-foreground">
                        {qual.institution}
                        {qual.affiliation ? ` · ${qual.affiliation}` : ''}
                        {qual.department ? ` · ${qual.department}` : ''}
                      </Text>
                      {(qual.grade || qual.rank) && (
                        <Tag
                          color="blue"
                          className="!mt-2 !inline-flex !rounded-md !bg-primary/10 !px-2 !py-0.5 !font-mono !text-[11px] !font-semibold !text-primary"
                        >
                          {qual.grade ?? qual.rank}
                        </Tag>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="border-border shadow-sm" style={{ background: 'var(--card)' }}>
              <div className="p-5">
                <div className="mb-3 flex items-center gap-2">
                  <FlaskConical className="size-4 text-primary" aria-hidden="true" />
                  <Title level={5} className="!m-0 font-heading text-sm font-bold text-foreground">Biography</Title>
                </div>
                <div className="space-y-2.5 text-[14px] leading-relaxed text-muted-foreground">
                  {visibleBio.map((paragraph) => (
                    <Paragraph key={paragraph.slice(0, 40)} className="!m-0">{paragraph}</Paragraph>
                  ))}
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setBioExpanded((value) => !value)}
                    aria-expanded={bioExpanded}
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    {bioExpanded ? 'Show less' : 'Read the full journey'}
                  </button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Philosophy — one screen, type-led moment                            */
/* ------------------------------------------------------------------ */

export const LandingPhilosophy: React.FC = () => (
  <section
    id="philosophy"
    className="scroll-mt-24 border-b border-border bg-background py-16 sm:py-20 lg:py-24"
  >
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div className="flex flex-col gap-6">
          <SectionHeading
            eyebrow="Our teaching philosophy"
            title={PHILOSOPHY.heading}
            description={PHILOSOPHY.intro}
          />

          <ul className="space-y-2.5" role="list">
            {PHILOSOPHY.principles.map((principle) => (
              <li key={principle} className="flex items-start gap-3 rounded-lg border border-border bg-card px-4 py-3 text-[13.5px] leading-snug text-foreground/85">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                {principle}
              </li>
            ))}
          </ul>
        </div>

        <figure className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-[#071A36] via-[#0A2347] to-[#071A36] p-7 sm:p-9 text-white shadow-xl">
          <Quote className="absolute right-6 top-6 size-16 text-white/10" aria-hidden="true" />
          <div className="relative flex flex-col gap-4">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70">
              Founder's note
            </span>
            <blockquote className="font-heading text-[18px] font-medium leading-relaxed text-white/95 sm:text-[20px]">
              "{PHILOSOPHY.founderMessage}"
            </blockquote>
            <figcaption className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
              {BRAND.founderName} · M.Sc. Chemistry · IIT Gandhinagar · IIT JAM AIR 403
            </figcaption>
          </div>
        </figure>
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Timeline — one screen, clean milestone cards                        */
/* ------------------------------------------------------------------ */

export const LandingTimeline: React.FC = () => (
  <section
    id="journey"
    className="scroll-mt-24 border-b border-border bg-muted/30 py-16 sm:py-20 lg:py-24"
  >
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <SectionHeading
        eyebrow="Our third year · 2026"
        title={TIMELINE.heading}
        description="A transparent look at the students we have supported, the cohort we are teaching today, and the standard we continue to hold."
        align="center"
      />

      <div className="relative mt-12 grid gap-6 md:grid-cols-3">
        <div
          aria-hidden="true"
          className="absolute left-[16.6%] right-[16.6%] top-[56px] hidden h-px bg-border md:block"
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
              <span className="font-mono text-xl font-bold">{milestone.value}</span>
            </div>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">{milestone.label}</p>
            <p className="mt-1 font-heading text-sm font-bold text-foreground">{milestone.unit}</p>
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-muted-foreground">{milestone.detail}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);