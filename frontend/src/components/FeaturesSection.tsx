import {
  BarChart3,
  BrainCircuit,
  SearchCheck,
  ListChecks,
  TrendingUp,
  Users,
} from 'lucide-react';

const features = [
  {
    icon: BarChart3,
    title: 'Academic Performance Tracking',
    description:
      'Monitor grades, quiz scores, and assignment completion across terms in one organized view.',
  },
  {
    icon: BrainCircuit,
    title: 'Learning Difficulty Prediction',
    description:
      'Use machine learning models to flag early signs of academic risk before major exams.',
  },
  {
    icon: SearchCheck,
    title: 'Weak Topic Identification',
    description:
      'Break down broad subject scores into specific topics so students know exactly what to review.',
  },
  {
    icon: ListChecks,
    title: 'Personalized Study Plans',
    description:
      'Provide focused study recommendations aligned with each student’s current gaps and pace.',
  },
  {
    icon: TrendingUp,
    title: 'Student Progress Monitoring',
    description:
      'Track improvement over time to see whether interventions and study plans are working.',
  },
  {
    icon: Users,
    title: 'Teacher Analytics',
    description:
      'Give educators a class-wide view of common topic struggles and students needing support.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Key features built for clarity
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Focused tools for understanding student performance without overwhelming educators.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
