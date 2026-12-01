import React from 'react';
import { Skeleton } from '../ui/skeleton';

/** Hero background image */
const heroMain = '/images/hero-main.png';
/** Hero secondary image (educator panel) */
const heroEducator = '/assets/images/gate-profile.jpg';

/** Class tile images mapped by catalogue grade */
const CLASS_TILES: Record<number, string> = {
  1: '/images/classes/d3v3ndra_class_1_2_512.png',
  3: '/images/classes/d3v3ndra_class_3_5_512.png',
  6: '/images/classes/d3v3ndra_class_6_8_512.png',
  9: '/images/classes/d3v3ndra_class_9_10_512.png',
  11: '/images/classes/d3v3ndra_class_11_12_512.png',
  13: '/images/classes/d3v3ndra_olympiads_512.png',
};

const CLASS_GRADES = [1, 3, 6, 9, 11, 13] as const;

/**
 * Skeleton loader for LandingHero section — uses actual images for SEO pre-render
 */
export function LandingHeroSkeleton() {
  return (
    <section id="overview" className="relative overflow-hidden bg-background" aria-hidden="true">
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
          <div className="flex flex-col items-start gap-6">
            <Skeleton className="max-w-[19ch] h-[58px] rounded" />
            <Skeleton className="max-w-[46ch] h-6 w-full" />
            <Skeleton className="max-w-[46ch] h-5 w-3/4" />
            <div className="flex w-full flex-col gap-2.5 pt-1 sm:w-auto sm:flex-row">
              <Skeleton className="h-12 w-48 rounded-xl" />
              <Skeleton className="h-12 w-48 rounded-xl" />
            </div>
            <Skeleton className="h-4 w-1/2" />
          </div>

          <aside className="relative">
            <div className="rounded-3xl border border-border bg-card/80 p-6 shadow-[0_30px_70px_-44px_rgba(79,70,229,0.35)] backdrop-blur-xl sm:p-7">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                <div className="relative shrink-0">
                  <div className="aspect-square w-28 sm:w-32 rounded-2xl overflow-hidden border border-border bg-muted/50">
                    <img
                      src={heroEducator}
                      alt="Devendra Dubey — M.Sc. Chemistry, IIT Gandhinagar"
                      className="w-full h-full object-cover"
                      loading="eager"
                      width={128}
                      height={128}
                    />
                  </div>
                </div>
                <div className="min-w-0 text-center sm:text-left">
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-56" />
                  <Skeleton className="h-4 w-48" />
                </div>
              </div>
              <Skeleton className="my-5 h-px w-full" />
              <dl className="grid grid-cols-3 gap-4 text-center sm:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-3 rounded-xl bg-muted/50">
                    <Skeleton className="h-10 w-16 mx-auto mb-1" />
                    <Skeleton className="h-3 w-24 mx-auto" />
                  </div>
                ))}
              </dl>
              <Skeleton className="mt-4 h-4 w-3/4 mx-auto" />
              <Skeleton className="mt-5 h-12 w-full rounded-xl" />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

/**
 * Skeleton loader for LandingClasses section — uses actual class tile images for SEO pre-render
 */
export function LandingClassesSkeleton() {
  return (
    <section id="classes" className="bg-muted/40 py-16 sm:py-20 lg:py-24" aria-hidden="true">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-[40ch] mx-auto text-center">
          <Skeleton className="h-8 w-3/4 mx-auto mb-2" />
          <Skeleton className="h-5 w-5/6 mx-auto" />
        </div>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CLASS_GRADES.map((grade) => (
            <article key={grade} className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <img
                src={CLASS_TILES[grade]}
                alt={`Class ${grade} — academic illustration`}
                className="w-full h-[200px] object-cover"
                loading="lazy"
                width={512}
                height={320}
              />
              <div className="flex flex-1 flex-col gap-3 p-5">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-5/6" />
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3].map((j) => (
                    <Skeleton key={j} className="h-6 w-20 rounded-md" />
                  ))}
                </div>
                <Skeleton className="mt-auto h-10 w-full" />
              </div>
            </article>
          ))}
        </div>
        <Skeleton className="mt-6 h-4 w-1/2 mx-auto" />
      </div>
    </section>
  );
}

/**
 * Skeleton loader for LandingEducator section
 */
export function LandingEducatorSkeleton() {
  return (
    <section id="educator" className="bg-background py-16 sm:py-20 lg:py-24" aria-hidden="true">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-[40ch] mx-auto text-center">
          <Skeleton className="h-8 w-1/2 mx-auto mb-2" />
          <Skeleton className="h-5 w-5/6 mx-auto" />
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-8">
          <Skeleton className="rounded-2xl border border-border bg-card p-6 h-64" />
          <div className="space-y-5">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-4 h-28" />
            ))}
            <Skeleton className="rounded-2xl border border-border bg-card p-5 h-40" />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Skeleton loader for LandingResults section
 */
export function LandingResultsSkeleton() {
  return (
    <section id="results" className="bg-muted/40 py-12 sm:py-16" aria-hidden="true">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-[40ch] mx-auto text-center">
          <Skeleton className="h-8 w-1/2 mx-auto mb-2" />
          <Skeleton className="h-5 w-5/6 mx-auto" />
        </div>
        <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="flex flex-col rounded-xl border border-border bg-card p-4 h-48" />
          ))}
        </div>
        <Skeleton className="mt-4 h-3 w-3/4 mx-auto" />
      </div>
    </section>
  );
}

/**
 * Skeleton loader for LandingAdmissions section
 */
export function LandingAdmissionsSkeleton() {
  return (
    <section id="admissions" className="bg-background py-16 sm:py-20 lg:py-24" aria-hidden="true">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-[40ch] mx-auto text-center">
          <Skeleton className="h-8 w-1/2 mx-auto mb-2" />
          <Skeleton className="h-5 w-5/6 mx-auto" />
        </div>
        <div className="mt-10 max-w-xl mx-auto">
          <form className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="flex flex-col gap-2 h-20" />
            ))}
            <Skeleton className="h-12 w-full" />
          </form>
        </div>
      </div>
    </section>
  );
}

/**
 * Skeleton loader for LandingPortalAccess section
 */
export function LandingPortalAccessSkeleton() {
  return (
    <section id="portal-access" className="bg-muted/40 py-16 sm:py-20 lg:py-24" aria-hidden="true">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-12">
          <div className="flex flex-col gap-6">
            <div className="max-w-[40ch] mx-auto text-center">
              <Skeleton className="h-8 w-1/2 mx-auto mb-2" />
              <Skeleton className="h-5 w-5/6 mx-auto" />
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 h-28" />
              ))}
            </div>
          </div>
          <Skeleton className="rounded-2xl border border-border bg-card p-5 h-40 text-center" />
        </div>
      </div>
    </section>
  );
}

/**
 * Skeleton loader for LandingFaq section
 */
export function LandingFaqSkeleton() {
  return (
    <section id="faq" className="bg-muted/40 py-16 sm:py-20 lg:py-24" aria-hidden="true">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-[40ch] mx-auto text-center">
          <Skeleton className="h-8 w-1/2 mx-auto mb-2" />
          <Skeleton className="h-5 w-5/6 mx-auto" />
        </div>
        <div className="mt-10 max-w-2xl mx-auto space-y-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 h-16" />
          ))}
        </div>
      </div>
    </section>
  );
}
