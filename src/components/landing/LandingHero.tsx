import React from 'react';
import { Tag } from 'antd';
import { ArrowRight, GraduationCap, Award, Users } from 'lucide-react';
import { BRAND, CONTACT, METRICS } from '../../lib/instituteContent';

/**
 * Hero — one screen, one main action, no external images.
 * Service type: type-led hero with subtle visual, flat ground.
 */
export const LandingHero: React.FC = () => {
  return (
    <section
      id="overview"
      className="relative scroll-mt-20 overflow-hidden border-b border-border bg-background"
      data-enter="fade-up"
    >
      <div className="relative mx-auto w-full max-w-[1200px] px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-14 items-start">
          {/* Copy — left */}
          <div className="flex flex-col gap-6 pt-4 lg:pt-8">
            <Tag
              color="blue"
              className="!m-0 !inline-flex !items-center !gap-2 !rounded-full !border-0 !bg-primary/10 !px-3 !py-1 !text-[11px] !font-semibold !uppercase !tracking-[0.12em] !text-primary"
            >
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              Admissions open · 2026 session
            </Tag>

            <h1 className="font-heading text-[36px] font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-[48px] lg:text-[56px]">
              Academic coaching that builds understanding, not memorisation
            </h1>

            <p className="max-w-xl text-[16px] leading-relaxed text-muted-foreground sm:text-[17px]">
              Home tuition, individual mentorship and group classes guided by an IIT Gandhinagar postgraduate.
              Structured teaching, comprehensive materials, and regular evaluations for school and competitive preparation.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href="#admissions"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                Enquire About Admissions
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <a
                href="#educator"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-base font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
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

          {/* Visual — right: subtle brand mark, no external images */}
          <figure className="relative aspect-[4/3] sm:aspect-[5/4] overflow-hidden rounded-2xl border border-border bg-muted flex items-center justify-center">
            <div className="flex flex-col items-center gap-6 text-center p-8">
              <img
                src={BRAND.logoSrc}
                alt={`${BRAND.name} logo`}
                referrerPolicy="no-referrer"
                className="size-32 rounded-xl bg-card object-contain p-2 shadow-lg"
              />
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[13px] text-muted-foreground">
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