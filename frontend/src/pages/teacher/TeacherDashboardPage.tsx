import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, BarChart3, AlertCircle, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchTeacherDashboard, type TeacherDashboardData } from '../../services/teacherService';

export function TeacherDashboardPage() {
  const { firebaseUser, userProfile, logout } = useAuth();
  const [data, setData] = useState<TeacherDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const result = await fetchTeacherDashboard(token);
        if (active) setData(result);
      } catch (err) {
        if (active) setError((err as Error).message || 'Failed to load teacher dashboard');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 text-slate-900">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold">LearnWise AI — Teacher</span>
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

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Class Overview</h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor student performance and spot learners who may need early support.
          </p>
        </div>

        {loading && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading class analytics...
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {data && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Total Students</span>
                  <Users className="h-4 w-4 text-indigo-600" />
                </div>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  {data.metrics.totalStudents}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Class Average</span>
                  <BarChart3 className="h-4 w-4 text-blue-600" />
                </div>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  {data.metrics.classAverage !== null ? `${data.metrics.classAverage}%` : 'No data'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Students Needing Attention</span>
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                </div>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  {data.metrics.studentsNeedingAttention}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-base font-semibold text-slate-900">Student Performance</h2>
              </div>
              {data.students.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No student records found yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-medium uppercase text-slate-500">
                      <tr>
                        <th className="px-6 py-3">Student</th>
                        <th className="px-6 py-3">Average Score</th>
                        <th className="px-6 py-3">Attendance</th>
                        <th className="px-6 py-3">Flagged Topics</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.students.map((student) => (
                        <tr key={student.id} className="hover:bg-slate-50/60">
                          <td className="px-6 py-3.5">
                            <p className="font-medium text-slate-900">{student.name}</p>
                            <p className="text-xs text-slate-500">{student.email}</p>
                          </td>
                          <td className="px-6 py-3.5 text-slate-700">
                            {student.avgScore !== null ? `${student.avgScore}%` : '—'}
                          </td>
                          <td className="px-6 py-3.5 text-slate-700">
                            {student.attendancePct !== null ? `${student.attendancePct}%` : '—'}
                          </td>
                          <td className="px-6 py-3.5">
                            {student.flaggedTopics > 0 ? (
                              <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                                {student.flaggedTopics} topic(s)
                              </span>
                            ) : (
                              <span className="text-xs text-slate-500">On track</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
