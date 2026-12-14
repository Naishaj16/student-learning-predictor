import { useEffect, useState, type FormEvent } from 'react';
import { Clock, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchStudentStudyLogs,
  createStudentStudyLog,
  fetchStudentSubjects,
  type StudyLogRecord,
  type SubjectItem,
} from '../../services/studentService';

export function StudentStudyTrackerPage() {
  const { firebaseUser } = useAuth();
  const [logs, setLogs] = useState<StudyLogRecord[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [subjectId, setSubjectId] = useState('');
  const [hours, setHours] = useState('1.5');

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const [logData, subData] = await Promise.all([
          fetchStudentStudyLogs(token),
          fetchStudentSubjects(token),
        ]);
        if (!active) return;
        setLogs(logData);
        setSubjects(subData);
        if (subData.length > 0) setSubjectId(String(subData[0].id));
      } catch (err) {
        if (active) setError((err as Error).message || 'Failed to load study tracker');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  const handleLogStudy = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !subjectId) return;
    setError(null);
    setSubmitting(true);
    try {
      const token = await firebaseUser.getIdToken();
      const updated = await createStudentStudyLog(token, {
        subjectId: Number(subjectId),
        hours: Number(hours),
      });
      setLogs(updated);
    } catch (err) {
      setError((err as Error).message || 'Failed to log study hours');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Study Tracker</h1>
        <p className="mt-1 text-sm text-slate-600">
          Log your study sessions and track time spent per subject.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleLogStudy} className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Log Study Session</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="study-subject" className="block text-xs font-medium text-slate-600">
              Subject
            </label>
            <select
              id="study-subject"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="study-hours" className="block text-xs font-medium text-slate-600">
              Hours
            </label>
            <input
              id="study-hours"
              type="number"
              step="0.5"
              min="0.5"
              max="24"
              required
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting || subjects.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {submitting ? 'Saving...' : 'Log Hours'}
            </button>
          </div>
        </div>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Recent Study Sessions</h2>
        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading study logs...</p>
        ) : logs.length === 0 ? (
          <div className="py-10 text-center">
            <Clock className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">No study sessions logged yet</p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {logs.map((log) => (
              <li key={log.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900">
                    {log.subjectCode} — {log.subjectName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(log.loggedAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="font-semibold text-indigo-700">{log.hours} hrs</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
