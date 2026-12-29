import { useEffect, useState } from 'react';
import { BarChart3, Eye, X, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchStudentPerformance, type AssessmentRecord, type AssessmentType } from '../../services/studentService';

export function StudentPerformancePage() {
  const { firebaseUser } = useAuth();
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [typeFilter, setTypeFilter] = useState<'all' | AssessmentType>('all');
  const [selectedItem, setSelectedItem] = useState<AssessmentRecord | null>(null);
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

  // Compute comparison against previous assessment in the same subject
  const previousDeltaById = new Map<number, number | null>();
  const bySubject = new Map<string, AssessmentRecord[]>();
  for (const a of assessments) {
    const list = bySubject.get(a.subjectCode) || [];
    list.push(a);
    bySubject.set(a.subjectCode, list);
  }
  for (const list of bySubject.values()) {
    const chronological = [...list].sort(
      (a, b) => new Date(a.assessedAt).getTime() - new Date(b.assessedAt).getTime() || a.id - b.id
    );
    chronological.forEach((item, idx) => {
      if (idx === 0) {
        previousDeltaById.set(item.id, null);
      } else {
        const diff = Math.round((item.percentage - chronological[idx - 1].percentage) * 10) / 10;
        previousDeltaById.set(item.id, diff);
      }
    });
  }

  const latestOverallDelta =
    assessments.length >= 2
      ? Math.round((assessments[0].percentage - assessments[1].percentage) * 10) / 10
      : null;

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

      {!loading && assessments.length >= 2 && latestOverallDelta !== null && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Latest vs. Previous Assessment
            </p>
            <p className="mt-0.5 text-sm text-slate-700">
              {assessments[0].title} ({assessments[0].percentage}%) compared to{' '}
              {assessments[1].title} ({assessments[1].percentage}%)
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
              latestOverallDelta > 0
                ? 'bg-emerald-50 text-emerald-700'
                : latestOverallDelta < 0
                ? 'bg-red-50 text-red-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {latestOverallDelta > 0 ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : latestOverallDelta < 0 ? (
              <TrendingDown className="h-3.5 w-3.5" />
            ) : (
              <Minus className="h-3.5 w-3.5" />
            )}
            {latestOverallDelta > 0 ? `+${latestOverallDelta}%` : `${latestOverallDelta}%`}
          </span>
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
                  <th className="px-6 py-3">vs. Previous</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3 text-right">Action</th>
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
                    <td className="px-6 py-3.5">
                      {(() => {
                        const delta = previousDeltaById.get(item.id);
                        if (delta === null || delta === undefined) {
                          return <span className="text-xs text-slate-400">Baseline</span>;
                        }
                        return (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold ${
                              delta > 0
                                ? 'text-emerald-600'
                                : delta < 0
                                ? 'text-red-600'
                                : 'text-slate-500'
                            }`}
                          >
                            {delta > 0 ? `+${delta}%` : `${delta}%`}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {new Date(item.assessedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      {item.assessmentType === 'assignment' && (
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium capitalize text-indigo-700">
                  {selectedItem.assessmentType}
                </span>
                <h2 className="mt-2 text-lg font-semibold text-slate-900">{selectedItem.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Subject</span>
                <span className="font-medium text-slate-900">
                  {selectedItem.subjectCode} — {selectedItem.subjectName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Score</span>
                <span className="font-semibold text-indigo-700">
                  {selectedItem.score} / {selectedItem.maxScore} ({selectedItem.percentage}%)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date</span>
                <span className="text-slate-700">
                  {new Date(selectedItem.assessedAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
