import { BRAND, METRICS } from '../../lib/instituteContent';

const teachers = [
  {
    name: BRAND.founderName,
    photo: '/assets/images/gate-profile.jpg',
    role: 'Founder and teacher',
    qualification: 'M.Sc. Chemistry, IIT Gandhinagar',
    detail: `IIT JAM All India Rank ${METRICS.iitJamRank}`,
  },
];

/**
 * Teacher proof block inside the hero. The founder's credentials are the
 * institute's main selling point, so they sit on the first screen next to the
 * student numbers that back them up. Adding a second teacher means adding one
 * object to this array.
 */
export function LandingEducator() {
  return (
    <section
      id="teachers"
      aria-labelledby="teachers-title"
      className="min-w-0 scroll-mt-24 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-7"
    >
      <div id="educator" className="scroll-mt-24">
        <h2 id="teachers-title" className="text-sm font-semibold text-primary">
          Teachers
        </h2>
        {teachers.map((teacher) => (
          <article key={teacher.name} className="mt-4 flex flex-wrap items-center gap-5">
            <img
              src={teacher.photo}
              alt={teacher.name}
              width={144}
              height={144}
              loading="eager"
              className="size-28 shrink-0 rounded-xl object-cover sm:size-36"
            />
            <div className="min-w-[14ch] flex-1">
              <p className="text-sm text-muted-foreground">{teacher.role}</p>
              <h3 className="mt-1 font-display text-2xl font-bold leading-tight sm:text-3xl">
                {teacher.name}
              </h3>
              <p className="mt-2 text-lg font-semibold leading-snug">
                {teacher.qualification}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{teacher.detail}</p>
            </div>
          </article>
        ))}

        <div aria-hidden="true" className="my-5 h-px bg-border" />

        <p className="m-0 text-sm leading-relaxed">
          {METRICS.taughtFirstTwoYears}+ students taught in my first two years.{' '}
          <strong>{METRICS.enrolled2026} students enrolled in 2026.</strong>
        </p>
        <p className="m-0 mt-2 text-sm leading-relaxed text-muted-foreground">
          Among my students, {METRICS.neetQualified} qualified NEET,{' '}
          {METRICS.jeeMainQualified} qualified JEE Main and{' '}
          {METRICS.jeeAdvancedQualified} qualified JEE Advanced.{' '}
          <a className="text-primary hover:underline" href="#results">
            See the results
          </a>
        </p>
      </div>
    </section>
  );
}