import React from 'react';

export const LandingEducator: React.FC = () => (
  <section id="educator" className="border-y border-border bg-background py-14 sm:py-20">
    <div className="mx-auto grid w-full max-w-[1200px] gap-6 px-5 sm:px-8 md:grid-cols-[1fr_2fr] lg:px-12">
      <h2 className="m-0 font-display text-3xl font-bold tracking-tight">My academic background</h2>
      <div className="max-w-prose space-y-4 text-base leading-relaxed text-foreground">
        <p>I studied at K. V. Pendharkar College, affiliated with the University of Mumbai, and finished my undergraduate degree with a CGPA of 9.95. I ranked 403 in IIT JAM, then went on to IIT Gandhinagar for my M.Sc. in Chemistry (CGPA 8.45).</p>
        <p>In class, I like to ask one more question after a student gets the right answer: how did you get there? Their explanation tells me whether to move on or spend a little more time on that step.</p>
      </div>
    </div>
  </section>
);
