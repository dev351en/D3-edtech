import React from 'react';
import { ArrowRight, LogIn } from 'lucide-react';
import { BRAND, METRICS, HERO } from '../../lib/instituteContent';

/** Hero background image */
const heroMain = '/images/hero-main.png';
/** Hero secondary image (educator panel) */
const heroEducator = '/assets/images/gate-profile.jpg';

/**
 * Hero — decision in 5 seconds.
 * Simple promise, one specific supporting paragraph, one enquiry CTA, one contact fallback.
 * Authentic educator photograph and credentials within first screen.
 */
export const LandingHero: React.FC = () => (
  <section id="overview" className="relative overflow-hidden bg-background">
    {/* Hero background image - subtle, behind content */}
    <div className="absolute inset-0" aria-hidden="true">
      <img
        src={heroMain}
        alt=""
        className="w-full h-full object-cover"
        loading="eager"
        fetchPriority="high"
      />
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/20" />
    </div>

    <div className="relative mx-auto w-full max-w-[1200px] px-5 pb-14 pt-10 sm:px-8 sm:pb-16 sm:pt-14 lg:px-12 lg:pb-20 lg:pt-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] lg:items-start lg:gap-14">
        <div className="flex flex-col items-start gap-6" data-enter="fade-up">
          {/* Clean headline — service first, credential as evidence */}
          <h1 className="max-w-[19ch] font-display text-[34px] font-bold leading-[1.04] tracking-[-0.03em] text-foreground sm:text-[46px] lg:text-[58px]">
            {HERO.title}
          </h1>

          <p className="max-w-[46ch] text-[16px] leading-[1.6] text-foreground/85 sm:text-[17px]">
            Home tuition · Individual · Small groups · Classes 1–12 · Boards · NEET · JEE · Olympiads.
          </p>

          <p className="max-w-[46ch] text-[14.5px] leading-[1.65] text-muted-foreground">
            Clear explanation. Practice. Feedback after each chapter. Schedule confirmed on enquiry.
          </p>

          {/* CTA row */}
          <div className="flex w-full flex-col gap-2.5 pt-1 sm:w-auto sm:flex-row">
            <a
              href="#admissions"
              className="pressable inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-[15px] font-semibold text-primary-foreground shadow-sm hover:bg-[var(--primary-hover)]"
            >
              Ask about a class
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href="/#signin"
              className="pressable inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-[15px] font-semibold text-foreground hover:bg-muted"
            >
              <LogIn className="size-4 text-primary" aria-hidden="true" />
              Sign in
            </a>
          </div>

          {/* Trust microcopy */}
          <p className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
            <span className="size-2 rounded-full bg-primary/20 flex items-center justify-center">
              <svg className="size-1.5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </span>
            Home tuition · Individual · Small groups · Schedule confirmed on enquiry
          </p>
        </div>

        {/* Educator proof panel — photo + credentials */}
        <aside
          className="relative"
          data-enter="scale-in"
          style={{ animationDelay: '140ms' }}
        >
          <div className="rounded-3xl border border-border bg-card/80 p-6 shadow-[0_30px_70px_-44px_rgba(79,70,229,0.35)] backdrop-blur-xl sm:p-7">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
              {/* Educator Photo */}
              <div className="relative shrink-0">
                <div className="aspect-square w-28 sm:w-32 rounded-2xl overflow-hidden border border-border bg-muted/50">
                  <img
                    src={heroEducator}
                    alt={`${BRAND.founderName} — M.Sc. Chemistry, IIT Gandhinagar`}
                    className="w-full h-full object-cover"
                    loading="eager"
                    width={128}
                    height={128}
                  />
                </div>
              </div>

              <div className="min-w-0 text-center sm:text-left">
                <p className="m-0 font-heading text-[18px] sm:text-[20px] font-bold leading-tight text-foreground">
                  {BRAND.founderName}
                </p>
                <p className="m-0 mt-1 text-[13px] sm:text-[14px] leading-snug text-muted-foreground">
                  M.Sc. Chemistry · IIT Gandhinagar · IIT JAM AIR 403
                </p>
                <p className="m-0 mt-0.5 text-[12.5px] sm:text-[13px] leading-snug text-muted-foreground">
                  Founder and teacher · {BRAND.location}
                </p>
              </div>
            </div>

            <div aria-hidden="true" className="my-5 h-px bg-border" />

            {/* Compact proof strip — three separate groups, never summed */}
            <dl className="grid grid-cols-3 gap-4 text-center sm:grid-cols-3" role="list">
              <div className="p-3 rounded-xl bg-muted/50" role="listitem">
                <dt className="m-0 font-mono text-[24px] font-bold leading-none tracking-[-0.03em] text-foreground">
                  {METRICS.taughtFirstTwoYears}+
                </dt>
                <dd className="m-0 mt-1 text-[11px] leading-snug text-muted-foreground">
                  Students taught (2 years)
                </dd>
              </div>
              <div className="p-3 rounded-xl bg-muted/50" role="listitem">
                <dt className="m-0 font-mono text-[24px] font-bold leading-none tracking-[-0.03em] text-foreground">
                  {METRICS.enrolled2026}
                </dt>
                <dd className="m-0 mt-1 text-[11px] leading-snug text-muted-foreground">
                  Enrolled 2026 (yr 3)
                </dd>
              </div>
              <div className="p-3 rounded-xl bg-muted/50" role="listitem">
                <dt className="m-0 font-mono text-[24px] font-bold leading-none tracking-[-0.03em] text-foreground">
                  {METRICS.neetQualified} / {METRICS.jeeMainQualified} / {METRICS.jeeAdvancedQualified}
                </dt>
                <dd className="m-0 mt-1 text-[11px] leading-snug text-muted-foreground">
                  NEET / JEE Main / JEE Adv.
                </dd>
              </div>
            </dl>

            <p className="m-0 mt-4 text-[11px] leading-relaxed text-muted-foreground text-center">
              Historical figures, shown for transparency. Not a promise of future results.
              <br />
              Three exam groups are separate and not assumed to contain unique students.
            </p>

            <p className="m-0 mt-5 rounded-xl bg-primary/8 px-3.5 py-3 text-[12.5px] leading-relaxed text-foreground/80 text-center">
              All classes are monitored by me; specialist teachers for specialist subjects if required.
            </p>
          </div>
        </aside>
      </div>
    </div>
  </section>
);