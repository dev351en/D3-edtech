import { BRAND } from '../../lib/instituteContent';

const teachers = [
  {
    name: BRAND.founderName,
    photo: '/assets/images/gate-profile.jpg',
    subject: 'Chemistry',
    qualification: 'M.Sc. Chemistry, IIT Gandhinagar',
    detail: 'Founder of D3V3NDRA Classes. IIT JAM rank 403.',
  },
];

export function LandingEducator() {
  return (
    <section id="teachers" className="border-y border-border py-6 sm:py-8">
      <div
        id="educator"
        className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12"
      >
        <h2 className="font-display text-3xl font-bold tracking-tight">
          Teachers
        </h2>
        <div className="mt-3 grid gap-6 md:grid-cols-2">
          {teachers.map((teacher) => (
            <article key={teacher.name} className="flex items-center gap-4">
              <img
                src={teacher.photo}
                alt={teacher.name}
                width="112"
                height="112"
                loading="lazy"
                className="size-16 shrink-0 rounded-xl object-cover"
              />
              <div>
                <p className="text-sm text-muted-foreground">
                  {teacher.subject}
                </p>
                <h3 className="text-xl font-semibold">{teacher.name}</h3>
                <details className="text-sm text-muted-foreground"><summary className="cursor-pointer">Academic background</summary><p>{teacher.qualification}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {teacher.detail}
                </p></details>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
