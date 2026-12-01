import React from 'react';
import {
  ACHIEVEMENTS,

} from '../../lib/instituteContent';
import { SectionHeading } from './LandingPrimitives';

export const LandingResults: React.FC = () => (
  <section id="results" className="bg-muted/40 py-12 sm:py-16" data-enter="fade-up">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
      <SectionHeading
        title="Student results"
        description="Historical outcomes — not a promise of future results."
      />

      <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3">
        {ACHIEVEMENTS.map((achievement, index) => (
          <article
            key={achievement.id}
            className="lift flex flex-col rounded-xl border border-border bg-card p-4 shadow-sm"
            data-enter="fade-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between gap-2">
              <a href={achievement.id==='neet'?'https://neet.nta.nic.in/':achievement.id==='jee-main'?'https://jeemain.nta.nic.in/':'https://jeeadv.ac.in/'}><img src={`/images/${achievement.id==='neet'?'neet-nmc':achievement.id==='jee-main'?'jee-main-nta':'jee-advanced-official'}.png`} alt={achievement.id==='neet'?'National Medical Commission - official NEET site':achievement.id==='jee-main'?'National Testing Agency - official JEE Main site':'Official JEE Advanced site'} className="h-12 w-24 rounded-md bg-white object-contain p-1" /></a>
              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {achievement.exam}
              </span>
            </div>

            <p className="m-0 mt-4 font-mono text-[36px] font-bold leading-none tracking-[-0.03em] text-foreground tabular-nums">
              {achievement.count}
            </p>

            <h3 className="m-0 mt-2 font-heading text-[13px] font-bold leading-snug text-foreground">
              students qualified {achievement.exam}
            </h3>
          </article>
        ))}
      </div>


    </div>
  </section>
);