import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchPendingTeachers,
  approveTeacherAccount,
  fetchAdminOverview,
  deleteAdminResource,
  type PendingTeacher,
  type AdminOverviewData,
} from '../../services/adminService';

export function AdminDashboardPage() {
  const { firebaseUser, userProfile, logout } = useAuth();
  const [pending, setPending] = useState<PendingTeacher[]>([]);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPending = async () => {
    if (!firebaseUser) return;
    try {
      const token = await firebaseUser.getIdToken();
      const [list, ov] = await Promise.all([
        fetchPendingTeachers(token),
        fetchAdminOverview(token),
      ]);
      setPending(list);
      setOverview(ov);
    } catch (err) {
      setError((err as Error).message || 'Failed to load pending teachers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPending();
  }, [firebaseUser]);

  const handleApprove = async (userId: number) => {
    if (!firebaseUser) return;
    try {
      const token = await firebaseUser.getIdToken();
      await approveTeacherAccount(token, userId);
      setPending((prev) => prev.filter((t) => t.id !== userId));
    } catch (err) {
      setError((err as Error).message || 'Failed to approve teacher');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 text-slate-900">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold">LearnWise AI — Admin</span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-600 sm:inline">
              {userProfile?.name || firebaseUser?.email}
            </span>
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Teacher Approvals</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review and approve pending teacher onboarding requests.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          {loading ? (
            <p className="text-sm text-slate-500">Loading pending requests...</p>
          ) : pending.length === 0 ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                No pending teacher approvals
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {pending.map((teacher) => (
                <li
                  key={teacher.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">{teacher.name}</p>
                    <p className="text-xs text-slate-500">{teacher.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApprove(teacher.id)}
                    className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    Approve Teacher
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {overview && (
          <div className="mt-8 space-y-6">
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Total Assessments</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{overview.activity.assessments}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Study Logs</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{overview.activity.studyLogs}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Student Feedback</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{overview.activity.feedback}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Learning Resources</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{overview.activity.resources}</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-semibold text-slate-900">
                Subjects ({overview.subjects.length})
              </h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {overview.subjects.map((s) => (
                  <div key={s.id} className="rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm">
                    <span className="font-semibold text-indigo-700">{s.code}</span> — {s.name}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-semibold text-slate-900">
                Learning Resources ({overview.resources.length})
              </h2>
              {overview.resources.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">No resources uploaded yet.</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {overview.resources.map((r) => (
                    <div key={r.id} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-2.5 text-sm">
                      <div>
                        <span className="mr-2 rounded bg-indigo-50 px-2 py-0.5 text-xs font-medium uppercase text-indigo-700">
                          {r.resourceType}
                        </span>
                        <span className="font-medium text-slate-900">{r.title}</span>
                        <span className="ml-2 text-xs text-slate-500">({r.subjectCode})</span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!firebaseUser) return;
                          const token = await firebaseUser.getIdToken();
                          const updated = await deleteAdminResource(token, r.id);
                          setOverview(updated);
                        }}
                        className="text-xs font-medium text-red-600 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
