import React from 'react';
import { Tag } from 'antd';
import { ArrowRight, GraduationCap, Award, Users } from 'lucide-react';
import { BRAND, CONTACT, METRICS } from '../../lib/instituteContent';

/**
 * Hero — clean, focused, single screen.
 * Type-led with subtle logo mark, no external images.
 */
export const LandingHero: React.FC = () => {
  return (
    <section
      id="overview"
      className="relative overflow-hidden border-b border-border bg-background"
      data-enter="fade-up"
    >
      <div className="relative mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-28">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-start">
          {/* Copy — left */}
          <div className="flex flex-col gap-6 pt-2 lg:pt-6">
            <Tag
              color="blue"
              className="!m-0 !inline-flex !items-center !gap-2 !rounded-full !border-0 !bg-primary/10 !px-3 !py-1 !text-[11px] !font-semibold !uppercase !tracking-[0.12em] !text-primary"
            >
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              Admissions open · 2026 session
            </Tag>

            <h1 className="font-display text-[38px] font-bold leading-[1.05] tracking-tight text-foreground sm:text-[52px] lg:text-[64px]">
              Academic coaching that builds understanding, not memorisation
            </h1>

            <p className="max-w-xl text-[17px] leading-relaxed text-muted-foreground sm:text-[18px]">
              Home tuition, individual mentorship and group classes guided by an IIT Gandhinagar postgraduate.
              Structured teaching, comprehensive materials, and regular evaluations.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href="#admissions"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-all hover:opacity-90 active:scale-[0.98]"
              >
                Enquire About Admissions
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <a
                href="#educator"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-7 py-3.5 text-base font-semibold text-foreground shadow-sm transition-colors hover:bg-muted active:scale-[0.98]"
              >
                Meet the Educator
              </a>
            </div>

            <dl className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] text-muted-foreground" role="list">
              <div className="inline-flex items-center gap-1.5">
                <span className="font-mono text-primary font-bold">{METRICS.taughtFirstTwoYears}+</span>
                <span>students taught in first two years</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <span className="font-mono text-primary font-bold">{METRICS.enrolled2026}</span>
                <span>enrolled in 2026 session</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <span className="font-mono text-primary font-bold">3rd</span>
                <span>teaching year</span>
              </div>
            </dl>
          </div>

          {/* Visual — right: refined logo mark with credentials */}
          <figure className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-muted flex items-center justify-center" data-enter="scale-in" style={{ animationDelay: '150ms' }}>
            <div className="flex flex-col items-center gap-6 text-center p-8 w-full">
              <img
                src={BRAND.logoSrc}
                alt={`${BRAND.name} logo`}
                referrerPolicy="no-referrer"
                className="size-32 sm:size-40 rounded-xl bg-card object-contain p-2 shadow-lg"
              />
              <div className="flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-3 text-[13px] text-muted-foreground">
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
                  <span>{METRICS.taughtFirstTwoYears}+ Students Taught</span>
                </div>
              </div>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
};