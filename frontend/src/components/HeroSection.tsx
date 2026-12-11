import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertCircle, BookMarked } from 'lucide-react';

export function HeroSection() {
  return (
    <section id="home" className="border-b border-slate-100 bg-slate-50/50 py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-6">
          <p className="inline-block rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-medium text-indigo-700">
            Understand learning. Identify challenges. Help every student grow.
          </p>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]">
            Spot learning difficulties early, before students fall behind.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            LearnWise AI analyzes academic performance across assignments, quizzes, and topic
            assessments to surface where a student is struggling—giving educators and learners
            clear, actionable guidance.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to="/get-started"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              Explore How It Works
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Illustrative Preview
                </p>
                <h2 className="mt-0.5 text-base font-semibold text-slate-900">
                  Student Topic Readiness Overview
                </h2>
              </div>
              <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                Term 2
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">Linear Equations</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    On Track
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full w-4/5 rounded-full bg-indigo-500" />
                </div>
              </div>

              <div className="rounded-lg border border-amber-200/80 bg-amber-50/40 p-3.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">Quadratic Functions</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Needs Support
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-amber-100">
                  <div className="h-full w-2/5 rounded-full bg-amber-500" />
                </div>
                <p className="mt-2 text-xs text-slate-600">
                  Suggested focus: Factoring &amp; vertex form practice exercises
                </p>
              </div>

              <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">Data &amp; Probability</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700">
                    <BookMarked className="h-3.5 w-3.5" />
                    In Progress
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full w-3/5 rounded-full bg-blue-500" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
