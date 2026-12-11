import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function FinalCtaSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 px-6 py-12 text-center sm:px-12 sm:py-16">
          <h2 className="mx-auto max-w-2xl text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Ready to support every student before challenges become setbacks?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-slate-600">
            Start exploring how LearnWise AI brings clarity to student learning and academic
            support.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/get-started"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Explore How It Works
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
