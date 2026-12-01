import React from 'react';
import { ArrowRight, LogIn } from 'lucide-react';
import { LandingEducator } from './LandingEducator';
import { HERO } from '../../lib/instituteContent';

/** Hero background image */
const heroMain = '/images/hero-main.png';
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

          <p className="max-w-[46ch] text-base leading-relaxed text-foreground/85 sm:text-lg">
            Home tuition and small-group classes for students in Classes 1 to
            12, from primary maths to board exams, NEET and JEE.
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
        </div>
        <LandingEducator />
      </div>
    </div>
  </section>
);
