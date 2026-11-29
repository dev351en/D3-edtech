import React from 'react';
import { Tag } from 'antd';
import { ArrowRight, GraduationCap, Award, Users } from 'lucide-react';
import { BRAND, HERO, METRICS } from '../../lib/instituteContent';

/**
 * Hero — one clear promise, one proof line, one action.
 * Type-led with the logo mark; no external images.
 */
export const LandingHero: React.FC = () => {
  return (
    <section
      id="overview"
      className="relative overflow-hidden border-b border-border bg-background"
      data-enter="fade-up"
    >
      <div className="relative mx-auto max-w-[1200px] px-5 py-14 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <div className="grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          {/* Copy — left */}
          <div className="flex flex-col gap-5 pt-1 lg:pt-4">
            <Tag
              color="blue"
              className="!m-0 !inline-flex !w-fit !items-center !gap-2 !rounded-full !border-0 !bg-primary/10 !px-3 !py-1 !text-[11px] !font-semibold !uppercase !tracking-[0.12em] !text-primary"
            >
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              {HERO.eyebrow}
            </Tag>

            <h1 className="font-display text-[32px] font-bold leading-[1.08] tracking-tight text-foreground sm:text-[44px] lg:text-[56px]">
              {HERO.title}
            </h1>

            <p className="max-w-xl text-[16px] leading-relaxed text-foreground/85 sm:text-[17px]">
              {HERO.subtitle}
            </p>

            <p className="max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
              {HERO.support}
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <a
                href="#admissions"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-[15px] font-semibold text-primary-foreground shadow-sm transition-opacity duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:opacity-90 active:scale-[0.98]"
              >
                Start an admission enquiry
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <a
                href="#educator"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-[15px] font-semibold text-foreground shadow-sm transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:bg-muted active:scale-[0.98]"
              >
                Meet Devendra Dubey
              </a>
            </div>

            <dl
              className="mt-1 flex flex-col gap-2 border-t border-border pt-5 text-[13px] text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2"
            >
              <div className="inline-flex items-center gap-1.5">
                <dt className="m-0 font-mono font-bold text-primary">{METRICS.taughtFirstTwoYears}+</dt>
                <dd className="m-0">students taught in the first two years</dd>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <dt className="m-0 font-mono font-bold text-primary">{METRICS.enrolled2026}</dt>
                <dd className="m-0">enrolled with me in the 2026 session</dd>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <dt className="m-0 font-mono font-bold text-primary">
                  {METRICS.neetQualified} NEET · {METRICS.jeeMainQualified} JEE Main ·{' '}
                  {METRICS.jeeAdvancedQualified} JEE Advanced
                </dt>
                <dd className="m-0">qualifiers</dd>
              </div>
            </dl>
          </div>

          {/* Visual — right: logo mark with credential badges */}
          <figure
            className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted"
            data-enter="scale-in"
            style={{ animationDelay: '150ms' }}
          >
            <div className="flex w-full flex-col items-center gap-6 p-7 text-center">
              <img
                src={BRAND.logoSrc}
                alt={`${BRAND.name} logo`}
                width={160}
                height={160}
                referrerPolicy="no-referrer"
                className="max-h-[45%] max-w-[45%] rounded-xl bg-card object-contain p-2 shadow-lg"
              />
              <div className="flex flex-col items-center justify-center gap-x-6 gap-y-3 text-[13px] text-muted-foreground">
                <div className="inline-flex items-center gap-1.5">
                  <GraduationCap className="size-4 text-primary" aria-hidden="true" />
                  <span>IIT Gandhinagar Postgraduate</span>
                </div>
                <div className="inline-flex items-center gap-1.5">
                  <Award className="size-4 text-primary" aria-hidden="true" />
                  <span>IIT JAM AIR 403</span>
                </div>
                <div className="inline-flex items-center gap-1.5">
                  <Users className="size-4 text-primary" aria-hidden="true" />
                  <span>{METRICS.taughtFirstTwoYears}+ students taught</span>
                </div>
              </div>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
};
