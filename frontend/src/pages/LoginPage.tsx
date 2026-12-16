import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth, formatFirebaseAuthError } from '../context/AuthContext';
import { isFirebaseConfigured } from '../config/firebase';

export function LoginPage() {
  const navigate = useNavigate();
  const { signInWithGoogle, signInWithEmail, resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [adminCode, setAdminCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signInWithEmail(email, password, selectedRole, adminCode);
      navigate('/dashboard');
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle(false, selectedRole, adminCode);
      navigate('/dashboard');
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    setError(null);
    setResetMessage(null);
    if (!email.trim()) {
      setError('Enter your email address above to receive a password reset link.');
      return;
    }
    try {
      await resetPassword(email.trim());
      setResetMessage('Password reset email sent. Check your inbox.');
    } catch (err) {
      setError(formatFirebaseAuthError(err));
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
            <Link to="/get-started" className="text-xs font-medium text-blue-200 hover:text-white">
              Create account
            </Link>
          </div>

          <div className="mb-6 flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1E4B8F] text-white shadow-sm">
              <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 3L2 8.5L12 14L22 8.5L12 3Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6 11V16.5C6 18.433 8.68629 20 12 20C15.3137 20 18 18.433 18 16.5V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white">Sign In</h1>
          </div>

          <div>

          {!isFirebaseConfigured && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Firebase is not configured yet. Add your <code>VITE_FIREBASE_*</code> variables in{' '}
                <code>frontend/.env</code>.
              </span>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {resetMessage && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              {resetMessage}
            </div>
          )}

          <div className="mt-4">
            <span className="block text-xs font-medium text-blue-200">Sign in as</span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(['student', 'teacher', 'admin'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                    selectedRole === role
                      ? 'border-[#38BDF8] bg-[#0A74DA] text-white'
                      : 'border-white/20 bg-white/5 text-blue-100 hover:bg-white/10'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
            {selectedRole === 'admin' && (
              <div className="mt-3">
                <label htmlFor="admin-code" className="block text-xs font-medium text-blue-200">
                  Admin Passcode
                </label>
                <input
                  id="admin-code"
                  type="password"
                  value={adminCode}
                  onChange={(e) => setAdminCode(e.target.value)}
                  placeholder="Enter admin passcode"
                  className="mt-1 block w-full border-b border-white/40 bg-transparent px-1 py-1.5 text-sm text-white placeholder:text-white/40 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={submitting || !isFirebaseConfigured}
            className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/20" />
            <span className="text-xs font-medium uppercase text-blue-200">or</span>
            <div className="h-px flex-1 bg-white/20" />
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-blue-200">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@school.edu"
                className="mt-1 block w-full border-b border-white/40 bg-transparent px-1 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-xs font-medium text-blue-200">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={!isFirebaseConfigured}
                  className="text-xs font-medium text-blue-200 hover:text-white disabled:opacity-50"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative mt-1">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="block w-full border-b border-white/40 bg-transparent px-1 py-2 pr-14 text-sm text-white placeholder:text-white/40 focus:border-[#38BDF8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 text-xs font-medium text-blue-200 hover:text-white"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !isFirebaseConfigured}
              className="mt-2 w-full rounded-lg bg-[#0A74DA] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#0961B8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-blue-200">
            New to LearnWise AI?{' '}
            <Link to="/get-started" className="font-semibold text-white hover:underline">
              Create an account
            </Link>
          </p>
        </div>
        </div>
      </main>
    </div>
  );
}
