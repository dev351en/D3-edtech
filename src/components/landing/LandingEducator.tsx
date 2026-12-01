import { BRAND } from '../../lib/instituteContent';

const teachers = [
  {
    name: BRAND.founderName,
    photo: '/assets/images/gate-profile.jpg',
    role: 'Founder and teacher',
    qualification: 'M.Sc. Chemistry, IIT Gandhinagar',
    detail: 'IIT JAM All India Rank 403',
  },
];

export function LandingEducator() {
  return (
    <section id="teachers" aria-labelledby="teachers-title" className="min-w-0 scroll-mt-24 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-7">
      <div id="educator" className="scroll-mt-24">
        <h2 id="teachers-title" className="text-sm font-semibold text-primary">Teachers</h2>
        {teachers.map((teacher) => (
          <article key={teacher.name} className="mt-4 flex flex-wrap items-center gap-5">
            <img src={teacher.photo} alt={teacher.name} width={144} height={144}
              className="size-28 shrink-0 rounded-xl object-cover sm:size-36" />
            <div className="min-w-[14ch] flex-1">
              <p className="text-sm text-muted-foreground">{teacher.role}</p>
              <h3 className="mt-1 font-display text-2xl font-bold leading-tight sm:text-3xl">{teacher.name}</h3>
              <p className="mt-2 text-lg font-semibold leading-snug">{teacher.qualification}</p>
              <p className="mt-2 text-sm text-muted-foreground">{teacher.detail}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
