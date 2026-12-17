import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth, formatFirebaseAuthError } from '../context/AuthContext';
import { isFirebaseConfigured } from '../config/firebase';

export function RegisterPage() {
  const navigate = useNavigate();
  const { signInWithGoogle, registerWithEmail } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState<'student' | 'teacher'>('student');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await registerWithEmail(name, email, password, accountType === 'teacher');
      navigate('/dashboard');
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleRegister = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle(accountType === 'teacher');
      navigate('/dashboard');
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#06215C] text-white">
      {/* Right Decorative Blue Curve + Student Illustration */}
      <div className="pointer-events-none fixed inset-y-0 right-0 hidden w-[45%] lg:block">
        <svg
          viewBox="0 0 500 800"
          preserveAspectRatio="none"
          className="h-full w-full"
          aria-hidden="true"
        >
          <path
            d="M180,0 C80,180 260,340 120,540 C40,650 90,740 140,800 L500,800 L500,0 Z"
            fill="#0A74DA"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center p-10 text-center">
          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white/15 backdrop-blur-xs">
            <svg className="h-14 w-14 text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 3L2 8.5L12 14L22 8.5L12 3Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M6 11V16.5C6 18.433 8.68629 20 12 20C15.3137 20 18 18.433 18 16.5V11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2 className="mt-6 text-2xl font-semibold text-white">LearnWise AI</h2>
          <p className="mt-2 max-w-xs text-sm text-blue-100">
            Understand learning. Identify challenges. Help every student grow.
          </p>
        </div>
      </div>

      {/* Left Form Container */}
      <main className="relative z-10 flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-[55%] lg:px-20">
        <div className="mx-auto w-full max-w-[380px]">
          <div className="mb-6 flex items-center justify-between">
            <Link to="/" className="text-xs font-medium text-blue-200 hover:text-white">
              &larr; Back to Home
            </Link>
            <Link to="/login" className="text-xs font-medium text-blue-200 hover:text-white">
              Sign in
            </Link>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">Create account</h1>
          <p className="mt-1.5 text-sm text-blue-200">
            Join LearnWise AI to track learning and progress.
          </p>

          {!isFirebaseConfigured && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-400/40 bg-amber-500/15 p-3 text-xs text-amber-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Firebase is not configured yet. Add your <code>VITE_FIREBASE_*</code> variables in{' '}
                <code>frontend/.env</code>.
              </span>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-400/40 bg-red-500/15 p-3 text-sm text-red-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-6">
            <span className="block text-xs font-medium text-blue-200">I am joining as a</span>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              {(['student', 'teacher'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setAccountType(role)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium capitalize transition ${
                    accountType === role
                      ? 'border-[#0A74DA] bg-[#0A74DA] text-white'
                      : 'border-white/15 bg-white/5 text-blue-100 hover:bg-white/10'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleRegister} className="mt-5 space-y-4">
            <div>
              <label htmlFor="name" className="block text-xs font-medium text-blue-200">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Johnson"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-blue-200/60 focus:border-[#0A74DA] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-medium text-blue-200">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-blue-200/60 focus:border-[#0A74DA] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium text-blue-200">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-blue-200/60 focus:border-[#0A74DA] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#0A74DA] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0961B8] disabled:opacity-60"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/15" />
            <span className="text-xs text-blue-200">or</span>
            <div className="h-px flex-1 bg-white/15" />
          </div>

          <button
            type="button"
            onClick={handleGoogleRegister}
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/15 disabled:opacity-60"
          >
            Continue with Google
          </button>
        </div>
      </main>
    </div>
  );
}
