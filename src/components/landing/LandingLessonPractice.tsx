import React from 'react';
import { ArrowRight, BookOpen, FlaskConical, CheckCircle2, RefreshCw } from 'lucide-react';
import { EVALUATION } from '../../lib/instituteContent';
import { SectionHeading } from './LandingPrimitives';

/**
 * A Lesson in Practice — the 4-step teaching loop with one authentic resource excerpt.
 */
export const LandingLessonPractice: React.FC = () => (
  <section id="lesson-practice" className="bg-background py-16 sm:py-20 lg:py-24" data-enter="fade-up">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        title="A lesson in practice"
        description="Understand → Practise → Test → Review. One loop, repeated honestly after every chapter."
      />

      {/* 4-step teaching loop */}
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            step: 1,
            icon: BookOpen,
            title: 'Understand',
            description: 'Concept explained from first principles. No memorisation without reasoning.',
            color: 'bg-primary/10 text-primary',
            iconColor: 'text-primary',
          },
          {
            step: 2,
            icon: FlaskConical,
            title: 'Practise',
            description: 'Guided problem-solving with immediate feedback. Errors caught early.',
            color: 'bg-blue/10 text-blue-600',
            iconColor: 'text-blue-600',
          },
          {
            step: 3,
            icon: CheckCircle2,
            title: 'Test',
            description: 'Chapter assessment written by the educator. Marked personally, not auto-graded.',
            color: 'bg-emerald/10 text-emerald-600',
            iconColor: 'text-emerald-600',
          },
          {
            step: 4,
            icon: RefreshCw,
            title: 'Review',
            description: 'Results analysed together. Next lesson targets exactly what needs work.',
            color: 'bg-amber/10 text-amber-600',
            iconColor: 'text-amber-600',
          },
        ].map((stage) => {
          const Icon = stage.icon;
          return (
            <article
              key={stage.step}
              className="lift group relative flex flex-col h-full rounded-2xl border border-border bg-card p-5 shadow-sm hover:border-primary/30"
              data-enter="fade-up"
              style={{ animationDelay: `${stage.step * 70}ms` }}
            >
              {/* Step number badge */}
              <div className="absolute -top-3 -left-3 flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-[14px]">
                {stage.step}
              </div>

              <div className="flex flex-col h-full">
                <div className={`flex size-12 items-center justify-center rounded-xl ${stage.color} ${stage.iconColor} mb-4`}>
                  <Icon className="size-6" aria-hidden="true" />
                </div>

                <h3 className="m-0 font-heading text-[17px] font-bold leading-tight tracking-[-0.015em] text-foreground">
                  {stage.title}
                </h3>

                <p className="m-0 mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                  {stage.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Authentic resource excerpt */}
      <div className="mt-12 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="m-0 font-heading text-[16px] font-bold text-foreground">
            What a chapter resource actually looks like
          </h3>
          <span className="rounded-full bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-primary">
            Chapter 4 · Quadratic Equations
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Resource preview 1 */}
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-primary mb-3">
              <BookOpen className="size-4" aria-hidden="true" />
              Concept Notes
            </div>
            <pre className="rounded-lg bg-muted/50 p-3 text-[11px] font-mono leading-snug text-foreground/85 overflow-x-auto">
{`Discriminant Δ = b² - 4ac
Δ > 0  →  Two distinct real roots
Δ = 0  →  One real root (repeated)
Δ < 0  →  No real roots

Root formula: x = (-b ± √Δ) / 2a

Sum of roots = -b/a
Product of roots = c/a`}
            </pre>
          </div>

          {/* Resource preview 2 */}
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-emerald-600 mb-3">
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Practice Set
            </div>
            <pre className="rounded-lg bg-muted/50 p-3 text-[11px] font-mono leading-snug text-foreground/85 overflow-x-auto">
{`1. Find the nature of roots:
   (a) 2x² + 3x + 1 = 0
   (b) x² - 4x + 4 = 0
   (c) 3x² + 2x + 5 = 0

2. If one root of x² - 5x + k = 0 is 2, find k.

3. Form a quadratic equation whose
   roots are 3 and -2.

4. For what value of k does the equation
   2x² + kx + 8 = 0 have equal roots?`}
            </pre>
          </div>

          {/* Resource preview 3 */}
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-amber-600 mb-3">
              <RefreshCw className="size-4" aria-hidden="true" />
              Assessment Feedback
            </div>
            <pre className="rounded-lg bg-muted/50 p-3 text-[11px] font-mono leading-snug text-foreground/85 overflow-x-auto">
{`Student: Aarav (Class 10)
Date: 2026-11-28
Chapter: Quadratic Equations

✓ Discriminant concept clear
✓ Root formula applied correctly
✗ Q2: Substitution error (k=6→k=-6)
✗ Q4: Forgot Δ=0 for equal roots

Focus: Substitution check, Δ=0 condition
Next: Perfect square trinomials + word problems`}

            </pre>
          </div>
        </div>

        <p className="m-0 mt-4 text-[12px] leading-relaxed text-muted-foreground text-center">
          Every student receives personalised notes, practice sets, and written feedback — prepared by the educator, not downloaded.
        </p>
      </div>
    </div>
  </section>
);