const steps = [
  {
    step: '01',
    title: 'Collect learning data',
    description:
      'Bring together assignment scores, quiz results, attendance, and topic-level assessment records.',
  },
  {
    step: '02',
    title: 'Analyze academic performance',
    description:
      'Evaluate trends over time to distinguish temporary dips from recurring learning challenges.',
  },
  {
    step: '03',
    title: 'Identify weak subjects and topics',
    description:
      'Pinpoint the exact subjects, chapters, or concepts where a student is losing ground.',
  },
  {
    step: '04',
    title: 'Generate personalized recommendations',
    description:
      'Suggest targeted practice areas and structured study plans tailored to each learner.',
  },
  {
    step: '05',
    title: 'Help teachers provide timely support',
    description:
      'Equip educators with clear insights so they can step in with the right guidance early.',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="border-y border-slate-100 bg-slate-50/60 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            How LearnWise AI works
          </h2>
          <p className="mt-3 text-base text-slate-600">
            A structured workflow designed to turn everyday academic data into practical support.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((item) => (
            <div
              key={item.step}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-indigo-200"
            >
              <span className="text-xs font-semibold tracking-wider text-indigo-600">
                STEP {item.step}
              </span>
              <h3 className="mt-2.5 text-base font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
