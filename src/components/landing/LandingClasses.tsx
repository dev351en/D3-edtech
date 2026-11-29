import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  COURSE_CATALOGUE,
  requestEnquiryPrefill,
} from '../../lib/instituteContent';
import { ClassShieldCrest } from '../AcademyIllustrations';
import { SectionHeading } from './LandingPrimitives';

/**
 * Custom academic SVG illustrations for each grade band.
 * Original vector art — no stock photography.
 */
const ClassIllustration: React.FC<{ grade: number }> = ({ grade }) => {
  // Primary (1-5): Number line with counting blocks
  if (grade === 1) {
    return (
      <svg viewBox="0 0 400 250" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="w-full h-full">
        <defs>
          <linearGradient id="primary-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--brand-light)" stopOpacity="0.6" />
            <stop offset="100%" stopColor="var(--brand-light)" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <rect width="400" height="250" fill="url(#primary-bg)" />
        {/* Number line */}
        <line x1="60" y1="160" x2="340" y2="160" stroke="var(--brand-blue)" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n, i) => (
          <g key={n} transform={`translate(${60 + i * 28}, 160)`}>
            <circle cx="0" cy="0" r="14" fill="var(--brand-navy)" opacity="0.9" />
            <text x="0" y="4" textAnchor="middle" fontSize="12" fontWeight="700" fill="white" fontFamily="JetBrains Mono, monospace">{n}</text>
          </g>
        ))}
        {/* Counting blocks below */}
        <g transform="translate(80, 190)">
          {[1, 2, 3, 4].map((n, i) => (
            <g key={n} transform={`translate(${i * 50}, 0)`}>
              <rect x="-20" y="0" width="40" height="40" rx="6" fill="var(--brand-blue)" opacity="0.3" stroke="var(--brand-blue)" strokeWidth="2" />
              <circle cx="0" cy="20" r={4 + n * 2} fill="var(--brand-navy)" opacity={0.3 + n * 0.1} />
            </g>
          ))}
        </g>
      </svg>
    );
  }

  // Middle (6-8): Coordinate graph with parabola
  if (grade === 6) {
    return (
      <svg viewBox="0 0 400 250" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="w-full h-full">
        <defs>
          <linearGradient id="middle-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--brand-light)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>
        <rect width="400" height="250" fill="url(#middle-bg)" />
        {/* Grid */}
        <g stroke="var(--brand-blue)" strokeWidth="0.5" opacity="0.3">
          <>
            {[50, 100, 150, 200, 250, 300, 350].map(x => <line key={x} x1={x} y1="30" x2={x} y2="220" />)}
            {[50, 100, 150, 200].map(y => <line key={y} x1="50" y1={y} x2="350" y2={y} />)}
          </>
        </g>
        {/* Axes */}
        <line x1="200" y1="30" x2="200" y2="220" stroke="var(--brand-navy)" strokeWidth="2" strokeLinecap="round" />
        <line x1="50" y1="125" x2="350" y2="125" stroke="var(--brand-navy)" strokeWidth="2" strokeLinecap="round" />
        {/* Parabola y = 0.002(x-200)^2 - 40 */}
        <path
          d="M50,205 Q200,45 350,205"
          stroke="var(--brand-blue)"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          opacity="0.9"
        />
        {/* Vertex point */}
        <circle cx="200" cy="85" r="6" fill="var(--brand-navy)" />
        <text x="200" y="70" textAnchor="middle" fontSize="10" fill="var(--brand-navy)" fontWeight="600" fontFamily="JetBrains Mono, monospace">Vertex</text>
        {/* Axis labels */}
        <text x="360" y="135" fontSize="11" fill="var(--brand-navy)" fontFamily="JetBrains Mono, monospace">x</text>
        <text x="210" y="40" textAnchor="middle" fontSize="11" fill="var(--brand-navy)" fontFamily="JetBrains Mono, monospace">y</text>
      </svg>
    );
  }

  // Secondary (9-10): Molecular structure
  if (grade === 9) {
    return (
      <svg viewBox="0 0 400 250" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="w-full h-full">
        <defs>
          <linearGradient id="secondary-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--brand-light)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>
        <rect width="400" height="250" fill="url(#secondary-bg)" />
        {/* Water molecule H2O */}
        <g transform="translate(200, 125)">
          {/* Oxygen */}
          <circle cx="0" cy="0" r="28" fill="var(--brand-navy)" opacity="0.9" />
          <text x="0" y="6" textAnchor="middle" fontSize="18" fontWeight="700" fill="white" fontFamily="JetBrains Mono, monospace">O</text>
          {/* Hydrogens */}
          <g transform="rotate(-45)">
            <circle cx="65" cy="0" r="18" fill="var(--brand-blue)" opacity="0.8" />
            <text x="65" y="5" textAnchor="middle" fontSize="14" fontWeight="700" fill="white" fontFamily="JetBrains Mono, monospace">H</text>
            <line x1="28" y1="0" x2="47" y2="0" stroke="var(--brand-navy)" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          </g>
          <g transform="rotate(105)">
            <circle cx="65" cy="0" r="18" fill="var(--brand-blue)" opacity="0.8" />
            <text x="65" y="5" textAnchor="middle" fontSize="14" fontWeight="700" fill="white" fontFamily="JetBrains Mono, monospace">H</text>
            <line x1="28" y1="0" x2="47" y2="0" stroke="var(--brand-navy)" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          </g>
          {/* Bond angle label */}
          <text x="0" y="-70" textAnchor="middle" fontSize="10" fill="var(--brand-navy)" fontFamily="JetBrains Mono, monospace">104.5°</text>
        </g>
        {/* Methane CH4 - small */}
        <g transform="translate(320, 50) scale(0.4)">
          <circle cx="0" cy="0" r="28" fill="var(--brand-blue)" opacity="0.7" />
          <text x="0" y="6" textAnchor="middle" fontSize="18" fontWeight="700" fill="white" fontFamily="JetBrains Mono, monospace">C</text>
          {[-45, 45, -135, 135].map(angle => (
            <g key={angle} transform={`rotate(${angle})`}>
              <circle cx="65" cy="0" r="16" fill="var(--brand-navy)" opacity="0.6" />
              <text x="65" y="5" textAnchor="middle" fontSize="14" fontWeight="700" fill="white" fontFamily="JetBrains Mono, monospace">H</text>
              <line x1="28" y1="0" x2="47" y2="0" stroke="var(--brand-navy)" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
            </g>
          ))}
        </g>
      </svg>
    );
  }

  // Senior (11-12): Physics diagram - projectile motion + circuit
  return (
    <svg viewBox="0 0 400 250" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="w-full h-full">
      <defs>
        <linearGradient id="senior-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand-light)" stopOpacity="0.5" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
      </defs>
      <rect width="400" height="250" fill="url(#senior-bg)" />
      {/* Projectile motion trajectory */}
      <path
        d="M50,200 Q200,50 350,200"
        stroke="var(--brand-blue)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.8"
        strokeDasharray="8 4"
      />
      {/* Launch point */}
      <circle cx="50" cy="200" r="6" fill="var(--brand-navy)" />
      <text x="50" y="225" textAnchor="middle" fontSize="9" fill="var(--brand-navy)" fontFamily="JetBrains Mono, monospace">Launch</text>
      {/* Velocity vectors along trajectory */}
      <g stroke="var(--brand-navy)" strokeWidth="2" fill="var(--brand-navy)">
        <g transform="translate(100,170) rotate(-60)">
          <line x1="0" y1="0" x2="25" y2="0" strokeWidth="2" />
          <polygon points="25,0 18,-4 18,4" />
        </g>
        <g transform="translate(200,125) rotate(-20)">
          <line x1="0" y1="0" x2="25" y2="0" strokeWidth="2" />
          <polygon points="25,0 18,-4 18,4" />
        </g>
        <g transform="translate(300,170) rotate(20)">
          <line x1="0" y1="0" x2="25" y2="0" strokeWidth="2" />
          <polygon points="25,0 18,-4 18,4" />
        </g>
      </g>
      {/* Gravity vector */}
      <g transform="translate(200,125)" stroke="var(--brand-navy)" strokeWidth="2" fill="var(--brand-navy)">
        <line x1="0" y1="0" x2="0" y2="40" />
        <polygon points="0,40 -4,32 4,32" />
      </g>
      <text x="200" y="175" textAnchor="middle" fontSize="9" fill="var(--brand-navy)" fontFamily="JetBrains Mono, monospace">g</text>
      {/* Simple circuit on right */}
      <g transform="translate(320, 50) scale(0.6)">
        {/* Battery */}
        <rect x="0" y="0" width="40" height="60" rx="4" stroke="var(--brand-navy)" strokeWidth="2" fill="none" />
        <line x1="5" y1="25" x2="15" y2="25" stroke="var(--brand-navy)" strokeWidth="3" />
        <line x1="25" y1="35" x2="35" y2="35" stroke="var(--brand-navy)" strokeWidth="1.5" />
        {/* Resistor */}
        <rect x="60" y="10" width="50" height="40" rx="4" stroke="var(--brand-navy)" strokeWidth="2" fill="none" />
        <text x="85" y="35" textAnchor="middle" fontSize="10" fill="var(--brand-navy)" fontFamily="JetBrains Mono, monospace">R</text>
        {/* LED */}
        <circle cx="140" cy="30" r="18" stroke="var(--brand-navy)" strokeWidth="2" fill="none" />
        <polygon points="140,18 134,30 146,30" fill="var(--brand-blue)" opacity="0.6" />
        <text x="140" y="55" textAnchor="middle" fontSize="9" fill="var(--brand-navy)" fontFamily="JetBrains Mono, monospace">LED</text>
        {/* Wires */}
        <line x1="40" y1="30" x2="60" y2="30" stroke="var(--brand-navy)" strokeWidth="2" />
        <line x1="110" y1="30" x2="122" y2="30" stroke="var(--brand-navy)" strokeWidth="2" />
        <line x1="140" y1="48" x2="140" y2="65" stroke="var(--brand-navy)" strokeWidth="2" />
        <line x1="140" y1="65" x2="20" y2="65" stroke="var(--brand-navy)" strokeWidth="2" />
        <line x1="20" y1="65" x2="20" y2="30" stroke="var(--brand-navy)" strokeWidth="2" />
      </g>
    </svg>
  );
};

export const LandingClasses: React.FC = () => (
  <section id="classes" className="bg-muted/40 py-16 sm:py-20 lg:py-24" data-enter="fade-up">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        title="School preparation and competitive exams, in the classes I actually run"
        description="Every programme runs on the same three rails: the concept explained properly, the resources prepared by me, and a test after each chapter."
      />

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {COURSE_CATALOGUE.map((course, index) => (
          <article
            key={course.grade}
            className="lift group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:border-primary/30"
            data-enter="fade-up"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <ClassIllustration grade={course.grade} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <ClassShieldCrest
                  classNumber={course.grade}
                  classLabel={course.name}
                  size="lg"
                  className="drop-shadow-md"
                />
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/90 bg-black/40 backdrop-blur-sm px-2 py-1 rounded">
                  {course.track}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-5">
              <div>
                <h3 className="m-0 font-heading text-[17px] font-bold leading-tight tracking-[-0.015em] text-foreground">
                  {course.name}
                </h3>
              </div>

              <p className="m-0 text-[13px] leading-relaxed text-muted-foreground">
                {course.focus}
              </p>

              <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" role="list">
                {course.subjects.map((subject) => (
                  <li
                    key={subject}
                    className="rounded-md border border-border bg-muted/60 px-2 py-1 text-[11px] font-medium text-foreground/80"
                  >
                    {subject}
                  </li>
                ))}
              </ul>

              <a
                href="#admissions"
                onClick={() => requestEnquiryPrefill({ studentClass: course.formValue })}
                className="pressable mt-auto inline-flex items-center gap-1.5 pt-1 text-[13px] font-semibold text-primary hover:underline"
              >
                Enquire about {course.name}
                <ArrowRight
                  className="size-3.5 transition-transform duration-200 ease-[var(--ease-smooth)] group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="m-0 mt-6 text-center text-[12.5px] leading-relaxed text-muted-foreground">
        Programme availability, batch schedules and fee arrangements are confirmed during admission
        enquiries.
      </p>
    </div>
  </section>
);