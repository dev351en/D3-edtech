import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SectionHeading } from './LandingPrimitives';

export const LandingPortalAccess: React.FC = () => (
  <section id="portal-access" className="bg-muted/40 py-16 sm:py-20 lg:py-24">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-12">
        <div className="flex flex-col gap-6">
          <SectionHeading
            title="Already enrolled? Step into your workspace"
            description="Every learner receives a secure portal with the curriculum library, proctored assessments, performance analytics, and a verified UPI fee ledger."
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <PortalModuleCard
              title="Curriculum Library"
              description="Structured chapter PDFs, formula sheets, and recorded video lessons by batch."
            />
            <PortalModuleCard
              title="Proctored Assessments"
              description="Timed anti-copy online exams with live countdown auto-submit and instant grading."
            />
            <PortalModuleCard
              title="Performance Analytics"
              description="Historical score trends, cohort percentile rank, and prioritized focus topics."
            />
            <PortalModuleCard
              title="Tuition & UPI Ledger"
              description="Dedicated UPI QR codes per invoice with UTR verification and digital receipts."
            />
          </div>

          <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
            {['Structured batches', 'Server-graded timed exams', 'Verified UPI receipts'].map(
              (item) => (
                <li key={item} className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                  <span className="size-4 rounded-full bg-success/20 flex items-center justify-center">
                    <svg className="size-2.5 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </span>
                  {item}
                </li>
              )
            )}
          </ul>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 text-center">
          <div>
            <h3 className="m-0 font-heading text-[16px] font-bold text-foreground">
              Already have an account?
            </h3>
            <p className="m-0 mt-1 text-[13px] leading-relaxed text-muted-foreground">
              Access your curriculum, assessments, analytics, and fee ledger.
            </p>
          </div>

          <a
            href="/#signin"
            className="pressable mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-[15px] font-semibold text-primary-foreground shadow-sm hover:bg-[var(--primary-hover)]"
          >
            Sign in to your workspace
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>

          <p className="m-0 mt-4 text-[11.5px] leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">Demo:</span> email <code>demo.student</code> · password <code>student123</code>
          </p>
        </div>
      </div>
    </div>
  </section>
);

interface PortalModuleCardProps {
  title: string;
  description: string;
}

const PortalModuleCard: React.FC<PortalModuleCardProps> = ({ title, description }) => (
  <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
      <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M12 6.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM3 18.75a6 6 0 0112 0v2.25a.75.75 0 01-.75.75h-10.5A.75.75 0 013 21v-2.25zM18.894 20.237a.75.75 0 00.561-1.331A48.208 48.208 0 0012 18c-2.392 0-4.744.175-7.07.516a.75.75 0 10.56 1.331A49.558 49.558 0 0112 19c2.55 0 5.065.198 7.354.56a.75.75 0 00.54-1.323z" />
      </svg>
    </div>
    <div className="min-w-0">
      <p className="m-0 text-[13px] font-semibold text-foreground">{title}</p>
      <p className="m-0 mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{description}</p>
    </div>
  </div>
);