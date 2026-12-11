export function ProblemSolutionSection() {
  return (
    <section id="about" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Why early identification matters
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Learning gaps rarely appear all at once. They build quietly across missed concepts,
            rushed assessments, and unaddressed topic difficulties.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              The Challenge
            </span>
            <h3 className="mt-2 text-lg font-semibold text-slate-900">
              Struggles are often noticed too late
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              In busy classrooms, teachers only see the full picture after midterm or final exams.
              By then, a student may have already lost confidence in foundational topics that
              later lessons depend on.
            </p>
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-6 sm:p-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              The LearnWise AI Approach
            </span>
            <h3 className="mt-2 text-lg font-semibold text-slate-900">
              Clear signals for timely support
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              LearnWise AI organizes ongoing coursework and assessment results to highlight
              specific subjects and topics that need attention, helping teachers intervene early
              and giving students focused study plans.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
