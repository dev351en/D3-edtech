import React from 'react';
import { ArrowRight, Compass, Home } from 'lucide-react';
import { BRAND, CONTACT } from '../../lib/instituteContent';
import { Button } from '../ui/button';

/**
 * 404 Page — Wrong path, recalculating route.
 * A playful but helpful dead end that guides back to the journey.
 */
export const LandingNotFound: React.FC = () => (
  <section id="not-found" className="min-h-[70vh] flex items-center justify-center bg-background px-5 sm:px-8 lg:px-12">
    <div className="mx-auto w-full max-w-[1200px] text-center">
      <div className="flex flex-col items-center gap-8" data-enter="fade-up">
        {/* Compass illustration */}
        <div className="relative flex shrink-0" data-enter="scale-in" style={{ animationDelay: '100ms' }}>
          <div className="aspect-square w-40 sm:w-48 rounded-2xl overflow-hidden border border-border bg-muted/50 flex items-center justify-center">
            <Compass className="size-16 sm:size-20 text-primary/30" aria-hidden="true" />
          </div>
        </div>

        <div data-enter="fade-up" style={{ animationDelay: '200ms' }}>
          <h1 className="font-display text-[48px] sm:text-[64px] lg:text-[80px] font-bold leading-[1.0] tracking-[-0.03em] text-foreground">
            404
          </h1>
          <p className="mt-4 max-w-[40ch] text-[18px] sm:text-[20px] leading-[1.6] text-muted-foreground">
            Wrong path — recalculating route. The page you're looking for doesn't exist or has moved.
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4" data-enter="fade-up" style={{ animationDelay: '300ms' }}>
          <Button
            size="lg"
            onClick={() => window.location.href = '#overview'}
            className="pressable"
          >
            <Home className="size-4 mr-2" aria-hidden="true" />
            Back to Base Camp
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => window.location.href = '#admissions'}
          >
            <Compass className="size-4 mr-2" aria-hidden="true" />
            Start an Enquiry
          </Button>
        </div>

        {/* Contact info */}
        <div className="mt-10 flex flex-col items-center gap-2 text-sm text-muted-foreground" data-enter="fade-up" style={{ animationDelay: '400ms' }}>
          <p className="flex items-center gap-2">
            <span className="font-medium text-foreground">{CONTACT.phoneDisplay}</span>
            <span aria-hidden="true">·</span>
            <span>{BRAND.location}</span>
          </p>
          <p className="max-w-[38ch] leading-relaxed">
            Available for calls: Mon–Sat, 9 AM – 5 PM
          </p>
        </div>
      </div>
    </div>
  </section>
);