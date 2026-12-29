import { useEffect, useState, type FormEvent } from 'react';
import { BookMarked, Plus, AlertCircle, FileText, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchStudentSubjects,
  addStudentSubject,
  fetchStudentResources,
  type SubjectItem,
  type StudentLearningResource,
} from '../../services/studentService';

export function StudentSubjectsPage() {
  const { firebaseUser } = useAuth();
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [resources, setResources] = useState<StudentLearningResource[]>([]);
  const [resourceFilter, setResourceFilter] = useState<'all' | 'notes' | 'pdf' | 'video' | 'practice'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [credits, setCredits] = useState('3');

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const [data, resData] = await Promise.all([
          fetchStudentSubjects(token),
          fetchStudentResources(token),
        ]);
        if (active) {
          setSubjects(data);
          setResources(resData);
        }
      } catch (err) {
        if (active) setError((err as Error).message || 'Failed to load subjects');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  const handleAddSubject = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setError(null);
    setSubmitting(true);
    try {
      const token = await firebaseUser.getIdToken();
      const updated = await addStudentSubject(token, {
        code,
        name,
        department: department || undefined,
        credits: Number(credits) || 3,
      });
      setSubjects(updated);
      setCode('');
      setName('');
      setDepartment('');
      setCredits('3');
    } catch (err) {
      setError((err as Error).message || 'Failed to add subject');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">My Subjects</h1>
        <p className="mt-1 text-sm text-slate-600">
          View your enrolled subjects or add a new subject to your academic profile.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleAddSubject}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <h2 className="text-base font-semibold text-slate-900">Enroll in a Subject</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="sub-code" className="block text-xs font-medium text-slate-600">
              Subject Code
            </label>
            <input
              id="sub-code"
              type="text"
              required
              placeholder="e.g., CS201"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="sub-name" className="block text-xs font-medium text-slate-600">
              Subject Name
            </label>
            <input
              id="sub-name"
              type="text"
              required
              placeholder="e.g., Data Structures"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="sub-dept" className="block text-xs font-medium text-slate-600">
              Department (optional)
            </label>
            <input
              id="sub-dept"
              type="text"
              placeholder="e.g., Computer Science"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="sub-credits" className="block text-xs font-medium text-slate-600">
              Credits
            </label>
            <input
              id="sub-credits"
              type="number"
              min={1}
              max={12}
              value={credits}
              onChange={(e) => setCredits(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {submitting ? 'Adding...' : 'Add Subject'}
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Enrolled Subjects</h2>
        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading subjects...</p>
        ) : subjects.length === 0 ? (
          <div className="py-10 text-center">
            <BookMarked className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">No subjects enrolled yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Use the form above to add your current semester subjects.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((sub) => (
              <div
                key={sub.id}
                className="rounded-lg border border-slate-200 bg-slate-50/50 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                    {sub.code}
                  </span>
                  <span className="text-xs text-slate-500">{sub.credits} credits</span>
                </div>
                <h3 className="mt-2.5 text-sm font-semibold text-slate-900">{sub.name}</h3>
                {sub.department && (
                  <p className="mt-1 text-xs text-slate-500">{sub.department}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Learning Resources */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Learning Resources</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Notes, PDFs, videos, and practice materials shared by your teachers.
            </p>
          </div>
          <div className="flex gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-1">
            {(['all', 'notes', 'pdf', 'video', 'practice'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setResourceFilter(type)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition ${
                  resourceFilter === type
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {resources.filter((r) => resourceFilter === 'all' || r.resourceType === resourceFilter).length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No learning resources available yet.</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {resources
              .filter((r) => resourceFilter === 'all' || r.resourceType === resourceFilter)
              .map((r) => (
                <a
                  key={r.id}
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  download={r.url.startsWith('data:') ? `${r.title}` : undefined}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/60 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/30"
                >
                  <div className="flex items-start gap-2.5">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">{r.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {r.subjectCode} — {r.subjectName} ·{' '}
                        <span className="uppercase">{r.resourceType}</span>
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
                </a>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
