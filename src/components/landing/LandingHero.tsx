import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { BRAND, HERO, METRICS } from '../../lib/instituteContent';
import { Eyebrow } from './LandingPrimitives';

/**
 * Hero — one promise, one proof, one action.
 *
 * The headline is short enough to hold three lines at display size, the proof
 * sits in a quiet panel rather than a logo billboard, and the numbers live on
 * their own rail where they can be read without being added together.
 */
export const LandingHero: React.FC = () => (
  <section id="overview" className="relative overflow-hidden bg-background">
    {/* Soft blue light from the top edge — CSS only, no image. */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-56 h-[560px] bg-[radial-gradient(58%_58%_at_50%_0%,var(--primary-light)_0%,transparent_72%)] opacity-80"
    />

    <div className="relative mx-auto w-full max-w-[1200px] px-5 pb-14 pt-10 sm:px-8 sm:pb-16 sm:pt-14 lg:px-12 lg:pb-20 lg:pt-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] lg:items-start lg:gap-14">
        <div className="flex flex-col items-start gap-6" data-enter="fade-up">
          <Eyebrow>{HERO.eyebrow}</Eyebrow>

          <h1 className="max-w-[19ch] font-display text-[34px] font-bold leading-[1.04] tracking-[-0.03em] text-foreground sm:text-[46px] lg:text-[58px]">
            {HERO.title}
          </h1>

          <p className="max-w-[46ch] text-[16px] leading-[1.6] text-foreground/85 sm:text-[17px]">
            {HERO.lead}
          </p>

          <p className="max-w-[46ch] text-[14.5px] leading-[1.65] text-muted-foreground">
            {HERO.support}
          </p>

          <div className="flex w-full flex-col gap-2.5 pt-1 sm:w-auto sm:flex-row">
            <a
              href="#admissions"
              className="pressable inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-[15px] font-semibold text-primary-foreground shadow-sm hover:bg-[var(--primary-hover)]"
            >
              {HERO.primaryAction}
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href="#educator"
              className="pressable inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-[15px] font-semibold text-foreground hover:bg-muted"
            >
              {HERO.secondaryAction}
            </a>
          </div>
        </div>

        {/* Credential panel — the logo is the only image, so the proof is type. */}
        <aside
          className="relative"
          data-enter="scale-in"
          style={{ animationDelay: '140ms' }}
        >
          <div className="rounded-3xl border border-border bg-card/80 p-6 shadow-[0_30px_70px_-44px_rgba(7,26,54,0.5)] backdrop-blur-xl sm:p-7">
            <div className="flex items-center gap-4">
              <img
                src={BRAND.logoSrc}
                alt={`${BRAND.name} logo`}
                width={56}
                height={56}
                referrerPolicy="no-referrer"
                className="size-14 shrink-0 rounded-2xl border border-border bg-card object-contain p-1.5"
              />
              <div className="min-w-0">
                <p className="m-0 font-heading text-[15px] font-bold leading-tight text-foreground">
                  {BRAND.founderName}
                </p>
                <p className="m-0 mt-0.5 text-[12.5px] leading-snug text-muted-foreground">
                  Founder and teacher · {BRAND.location}
                </p>
              </div>
            </div>

            <div aria-hidden="true" className="my-5 h-px bg-border" />

            <dl className="m-0 flex flex-col gap-3 text-[13px]">
              {[
                { term: 'M.Sc. Chemistry', detail: 'IIT Gandhinagar' },
                { term: 'IIT JAM', detail: 'All India Rank 403' },
                { term: 'Postgraduate CGPA', detail: '8.45' },
                { term: 'Undergraduate CGPA', detail: '9.95' },
              ].map((row) => (
                <div key={row.term} className="flex items-baseline justify-between gap-4">
                  <dt className="m-0 text-muted-foreground">{row.term}</dt>
                  <dd className="m-0 text-right font-semibold text-foreground">{row.detail}</dd>
                </div>
              ))}
            </dl>

            <p className="m-0 mt-5 rounded-xl bg-primary/8 px-3.5 py-3 text-[12.5px] leading-relaxed text-foreground/80">
              Every class on this page is taught by me — there is no second teacher and no
              substitute.
            </p>
          </div>
        </aside>
      </div>

      {/*
        Numbers rail. Three separate groups, never summed, separated by hairlines
        instead of being boxed into cards.
      */}
      <dl
        className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3 lg:mt-16"
        data-enter="fade-up"
        style={{ animationDelay: '200ms' }}
      >
        <div className="bg-background px-5 py-5 sm:px-6">
          <dt className="m-0 font-mono text-[28px] font-bold leading-none tracking-[-0.03em] text-foreground tabular-nums">
            {METRICS.taughtFirstTwoYears}+
          </dt>
          <dd className="m-0 mt-2 max-w-[24ch] text-[12.5px] leading-snug text-muted-foreground">
            students taught across the first two academic years
          </dd>
        </div>

        <div className="bg-background px-5 py-5 sm:px-6">
          <dt className="m-0 font-mono text-[28px] font-bold leading-none tracking-[-0.03em] text-foreground tabular-nums">
            {METRICS.enrolled2026}
          </dt>
          <dd className="m-0 mt-2 max-w-[24ch] text-[12.5px] leading-snug text-muted-foreground">
            students enrolled with me in the 2026 session — my third year
          </dd>
        </div>

        <div className="bg-background px-5 py-5 sm:px-6">
          <dt className="m-0 grid grid-cols-3 gap-2">
            {[
              { value: METRICS.neetQualified, label: 'NEET' },
              { value: METRICS.jeeMainQualified, label: 'JEE Main' },
              { value: METRICS.jeeAdvancedQualified, label: 'JEE Adv.' },
            ].map((metric) => (
              <span key={metric.label} className="flex flex-col gap-1">
                <span className="font-mono text-[22px] font-bold leading-none tracking-[-0.03em] text-foreground tabular-nums">
                  {metric.value}
                </span>
                <span className="text-[10.5px] font-semibold uppercase leading-none tracking-[0.1em] text-muted-foreground">
                  {metric.label}
                </span>
              </span>
            ))}
          </dt>
          <dd className="m-0 mt-2.5 text-[12.5px] leading-snug text-muted-foreground">
            students who qualified each examination — three separate groups
          </dd>
        </div>
      </dl>

      <p className="m-0 mt-3 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
        <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
        Historical figures, shown for transparency. They are not a promise of future results.
      </p>
    </div>
  </section>
);
