import { GraduationCap, BookOpenCheck, Building2 } from 'lucide-react';

const groups = [
  {
    icon: GraduationCap,
    role: 'For Students',
    points: [
      'Understand which topics need extra practice',
      'Follow clear, manageable study recommendations',
      'Build confidence through steady, measurable progress',
    ],
  },
  {
    icon: BookOpenCheck,
    role: 'For Teachers',
    points: [
      'Spot struggling learners earlier in the term',
      'See which concepts the whole class finds difficult',
      'Focus classroom time on high-impact support',
    ],
  },
  {
    icon: Building2,
    role: 'For Administrators',
    points: [
      'Gain a structured view of academic readiness',
      'Support faculty with consistent early-warning tools',
      'Allocate tutoring and academic resources effectively',
    ],
  },
];

export function BenefitsSection() {
  return (
    <section className="border-t border-slate-100 bg-slate-50/50 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Designed for the entire learning community
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Everyone involved in a student’s education gets the right level of insight.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {groups.map((group) => {
            const Icon = group.icon;
            return (
              <div
                key={group.role}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{group.role}</h3>
                </div>
                <ul className="mt-5 space-y-3">
                  {group.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
