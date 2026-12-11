import { BookOpen } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2.5 text-slate-900">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="text-base font-semibold">LearnWise AI</span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
              Understand learning. Identify challenges. Help every student grow.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Navigation</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <a href="#home" className="hover:text-indigo-600">
                  Home
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-indigo-600">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-indigo-600">
                  Features
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-indigo-600">
                  About
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Contact</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>contact@learnwise.edu</li>
              <li>Academic Support &amp; Inquiries</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-6 text-xs text-slate-500">
          &copy; {new Date().getFullYear()} LearnWise AI. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
