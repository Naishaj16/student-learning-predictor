import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, BarChart3, AlertCircle, LogOut, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchTeacherDashboard,
  fetchTeacherSubjects,
  recordStudentAssessment,
  recordStudentAttendance,
  fetchTeacherResources,
  createTeacherResource,
  deleteTeacherResource,
  type TeacherDashboardData,
  type TeacherSubjectOption,
  type LearningResource,
  type ResourceType,
} from '../../services/teacherService';

export function TeacherDashboardPage() {
  const { firebaseUser, userProfile, logout } = useAuth();
  const [data, setData] = useState<TeacherDashboardData | null>(null);
  const [subjects, setSubjects] = useState<TeacherSubjectOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [studentId, setStudentId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [title, setTitle] = useState('');
  const [assessmentType, setAssessmentType] = useState<'exam' | 'quiz' | 'assignment'>('exam');
  const [score, setScore] = useState('');
  const [attendedClasses, setAttendedClasses] = useState('');
  const [totalClasses, setTotalClasses] = useState('');
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [resTitle, setResTitle] = useState('');
  const [resType, setResType] = useState<ResourceType>('notes');
  const [resUrl, setResUrl] = useState('');
  const [resFileName, setResFileName] = useState<string | null>(null);
  const [resDesc, setResDesc] = useState('');
  const [savingResource, setSavingResource] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const [result, subList, resList] = await Promise.all([
          fetchTeacherDashboard(token),
          fetchTeacherSubjects(token),
          fetchTeacherResources(token),
        ]);
        if (!active) return;
        setData(result);
        setSubjects(subList);
        setResources(resList);
        if (result.students.length > 0) setStudentId(String(result.students[0].id));
        if (subList.length > 0) setSubjectId(String(subList[0].id));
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

  const handleRecordAssessment = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !studentId || !subjectId) return;
    setError(null);
    setSaving(true);
    try {
      const token = await firebaseUser.getIdToken();
      const updated = await recordStudentAssessment(token, {
        studentId: Number(studentId),
        subjectId: Number(subjectId),
        title,
        assessmentType,
        score: Number(score),
      });
      setData(updated);
      setTitle('');
      setScore('');
    } catch (err) {
      setError((err as Error).message || 'Failed to record assessment');
    } finally {
      setSaving(false);
    }
  };

  const handleRecordAttendance = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !studentId || !subjectId) return;
    setError(null);
    setSavingAttendance(true);
    try {
      const token = await firebaseUser.getIdToken();
      const updated = await recordStudentAttendance(token, {
        studentId: Number(studentId),
        subjectId: Number(subjectId),
        attendedClasses: Number(attendedClasses),
        totalClasses: Number(totalClasses),
      });
      setData(updated);
      setAttendedClasses('');
      setTotalClasses('');
    } catch (err) {
      setError((err as Error).message || 'Failed to record attendance');
    } finally {
      setSavingAttendance(false);
    }
  };

  const handleCreateResource = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !subjectId || !resTitle.trim() || !resUrl.trim()) return;
    setError(null);
    setSavingResource(true);
    try {
      const token = await firebaseUser.getIdToken();
      const updated = await createTeacherResource(token, {
        subjectId: Number(subjectId),
        title: resTitle.trim(),
        resourceType: resType,
        url: resUrl.trim(),
        description: resDesc.trim() || undefined,
      });
      setResources(updated);
      setResTitle('');
      setResUrl('');
      setResFileName(null);
      setResDesc('');
    } catch (err) {
      setError((err as Error).message || 'Failed to add resource');
    } finally {
      setSavingResource(false);
    }
  };

  const handleDeleteResource = async (id: number) => {
    if (!firebaseUser) return;
    try {
      const token = await firebaseUser.getIdToken();
      const updated = await deleteTeacherResource(token, id);
      setResources(updated);
    } catch (err) {
      setError((err as Error).message || 'Failed to delete resource');
    }
  };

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

            {/* Record Assessment Form */}
            {data.students.length > 0 && subjects.length > 0 && (
              <form
                onSubmit={handleRecordAssessment}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <h2 className="text-base font-semibold text-slate-900">Record Assessment Score</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                  <select
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {data.students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.code} — {sub.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={assessmentType}
                    onChange={(e) => setAssessmentType(e.target.value as 'exam' | 'quiz' | 'assignment')}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="exam">Exam</option>
                    <option value="quiz">Quiz</option>
                    <option value="assignment">Assignment</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Assessment title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    required
                    min={0}
                    max={100}
                    placeholder="Score (0-100)"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />
                    {saving ? 'Saving...' : 'Add Score'}
                  </button>
                </div>
              </form>
            )}

            {/* Record Attendance Form */}
            {data.students.length > 0 && subjects.length > 0 && (
              <form
                onSubmit={handleRecordAttendance}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <h2 className="text-base font-semibold text-slate-900">Record Attendance</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  <select
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {data.students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.code} — {sub.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    required
                    min={0}
                    placeholder="Attended classes"
                    value={attendedClasses}
                    onChange={(e) => setAttendedClasses(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    required
                    min={0}
                    placeholder="Total classes"
                    value={totalClasses}
                    onChange={(e) => setTotalClasses(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={savingAttendance}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />
                    {savingAttendance ? 'Saving...' : 'Save Attendance'}
                  </button>
                </div>
              </form>
            )}

            {/* Learning Resource Management */}
            {subjects.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-semibold text-slate-900">
                  Learning Resource Management
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Upload and organize notes, PDFs, videos, and practice materials by subject.
                </p>
                <form onSubmit={handleCreateResource} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.code} — {sub.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={resType}
                    onChange={(e) => setResType(e.target.value as ResourceType)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="notes">Notes</option>
                    <option value="pdf">PDF</option>
                    <option value="video">Video</option>
                    <option value="practice">Practice Material</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Resource title"
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required={!resFileName}
                    placeholder="Resource URL (https://...) or upload file"
                    value={resFileName ? `File: ${resFileName}` : resUrl}
                    onChange={(e) => {
                      setResFileName(null);
                      setResUrl(e.target.value);
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100">
                    <span>{resFileName ? 'Change File' : 'Upload PDF / Notes'}</span>
                    <input
                      type="file"
                      accept=".pdf,.txt,.md,.doc,.docx,.ppt,.pptx"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setResFileName(file.name);
                        if (!resTitle.trim()) {
                          setResTitle(file.name.replace(/\.[^.]+$/, ''));
                        }
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setResUrl(reader.result);
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={savingResource}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />
                    {savingResource ? 'Adding...' : 'Add Resource'}
                  </button>
                </form>

                {resources.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                    {resources.map((r) => (
                      <div
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-4 py-2.5 text-sm"
                      >
                        <div>
                          <span className="mr-2 rounded bg-indigo-50 px-2 py-0.5 text-xs font-medium uppercase text-indigo-700">
                            {r.resourceType}
                          </span>
                          <a
                            href={r.url}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-slate-900 hover:text-indigo-600"
                          >
                            {r.title}
                          </a>
                          <span className="ml-2 text-xs text-slate-500">({r.subjectCode})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteResource(r.id)}
                          className="text-xs font-medium text-red-600 hover:text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Early Warning Notifications */}
            {data.warnings && data.warnings.length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50/60 p-6">
                <div className="flex items-center gap-2 text-red-800">
                  <AlertCircle className="h-5 w-5" />
                  <h2 className="text-base font-semibold">
                    Early Warning Notifications ({data.warnings.length})
                  </h2>
                </div>
                <div className="mt-3 space-y-2">
                  {data.warnings.map((w) => (
                    <div
                      key={w.studentId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-white px-4 py-3 text-sm"
                    >
                      <span className="text-slate-800">{w.message}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          w.severity === 'high'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {w.severity} risk
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Student Topic Feedback */}
            {data.studentFeedback && data.studentFeedback.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-semibold text-slate-900">
                  Student Difficult-Topic Feedback
                </h2>
                <div className="mt-3 space-y-3">
                  {data.studentFeedback.map((fb) => (
                    <div
                      key={fb.id}
                      className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-slate-900">
                          {fb.studentName} — {fb.topicName} ({fb.subjectCode})
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                            fb.difficultyLevel === 'high'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {fb.difficultyLevel} difficulty
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{fb.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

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
