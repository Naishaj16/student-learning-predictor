import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchStudentPerformance, type AssessmentRecord, type AssessmentType } from '../../services/studentService';

export function StudentPerformancePage() {
  const { firebaseUser } = useAuth();
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [typeFilter, setTypeFilter] = useState<'all' | AssessmentType>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const data = await fetchStudentPerformance(token);
        if (active) setAssessments(data);
      } catch (err) {
        if (active) setError((err as Error).message || 'Failed to load performance');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  const filteredAssessments =
    typeFilter === 'all'
      ? assessments
      : assessments.filter((item) => item.assessmentType === typeFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Academic Performance</h1>
          <p className="mt-1 text-sm text-slate-600">
            Detailed scores across your quizzes, assignments, and exams.
          </p>
        </div>
        <div className="flex gap-1.5 rounded-lg border border-slate-200 bg-white p-1">
          {(['all', 'exam', 'quiz', 'assignment'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition ${
                typeFilter === type
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading assessments...</p>
        ) : filteredAssessments.length === 0 ? (
          <div className="p-10 text-center">
            <BarChart3 className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">No assessment records yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Assessment</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Subject</th>
                  <th className="px-6 py-3">Score</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAssessments.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-medium text-slate-900">{item.title}</td>
                    <td className="px-6 py-3.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-700">
                        {item.assessmentType || 'exam'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {item.subjectCode} — {item.subjectName}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-indigo-700">
                      {item.score} / {item.maxScore} ({item.percentage}%)
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {new Date(item.assessedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
