import { Navigate, Link } from 'react-router-dom';
import { BookOpen, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function DashboardPlaceholderPage() {
  const { firebaseUser, userProfile, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        Loading your profile...
      </div>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 text-slate-900">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold">LearnWise AI</span>
          </Link>

          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h1 className="text-xl font-semibold text-slate-900">
            Welcome, {userProfile?.name || firebaseUser.displayName || firebaseUser.email}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Your Firebase account is verified and linked to your LearnWise AI profile.
          </p>

          {userProfile && (
            <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium uppercase text-slate-400">Role</dt>
                <dd className="mt-1 text-sm font-medium capitalize text-slate-900">
                  {userProfile.role}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase text-slate-400">Account Status</dt>
                <dd className="mt-1 text-sm font-medium capitalize text-slate-900">
                  {userProfile.account_status.replace('_', ' ')}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase text-slate-400">Auth Provider</dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {userProfile.auth_provider}
                </dd>
              </div>
            </dl>
          )}
        </div>
      </main>
    </div>
  );
}
