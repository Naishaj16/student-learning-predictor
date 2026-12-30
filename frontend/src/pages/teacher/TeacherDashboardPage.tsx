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
  fetchTeacherAnalytics,
  type TeacherDashboardData,
  type TeacherSubjectOption,
  type LearningResource,
  type ResourceType,
  type TeacherAnalyticsData,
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
  const [analytics, setAnalytics] = useState<TeacherAnalyticsData | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const [result, subList, resList, analyticsData] = await Promise.all([
          fetchTeacherDashboard(token),
          fetchTeacherSubjects(token),
          fetchTeacherResources(token),
          fetchTeacherAnalytics(token),
        ]);
        if (!active) return;
        setData(result);
        setSubjects(subList);
        setResources(resList);
        setAnalytics(analyticsData);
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

            {/* Reports & Analytics + Model Performance Evaluation */}
            {analytics && (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Reports &amp; Analytics
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Subject-wise performance, learning trends, and prediction statistics.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const header = 'Subject Code,Subject Name,Avg Score (%),Assessments,Avg Attendance (%),Flagged Topics\n';
                        const rows = analytics.subjectReports
                          .map(
                            (r) =>
                              `${r.subjectCode},"${r.subjectName}",${r.avgScore ?? ''},${r.assessmentCount},${r.avgAttendance ?? ''},${r.flaggedTopics}`
                          )
                          .join('\n');
                        const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'subject-performance-report.csv';
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Download CSV Report
                    </button>
                  </div>

                  {/* Prediction Statistics */}
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5">
                      <p className="text-xs font-medium text-emerald-700">Low Risk Students</p>
                      <p className="mt-1 text-xl font-semibold text-emerald-900">
                        {analytics.predictionStats.lowRisk}
                      </p>
                    </div>
                    <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3.5">
                      <p className="text-xs font-medium text-amber-700">Medium Risk Students</p>
                      <p className="mt-1 text-xl font-semibold text-amber-900">
                        {analytics.predictionStats.mediumRisk}
                      </p>
                    </div>
                    <div className="rounded-lg border border-red-200 bg-red-50/50 p-3.5">
                      <p className="text-xs font-medium text-red-700">High Risk Students</p>
                      <p className="mt-1 text-xl font-semibold text-red-900">
                        {analytics.predictionStats.highRisk}
                      </p>
                    </div>
                  </div>

                  {/* Subject-wise Performance Bar Chart */}
                  {analytics.subjectReports.some((r) => r.avgScore !== null) && (
                    <div className="mt-5 rounded-lg border border-slate-100 bg-slate-50/60 p-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Subject-wise Performance Graph (Avg Score %)
                      </h3>
                      <div className="mt-4 flex h-44 items-end gap-4 overflow-x-auto pb-2">
                        {analytics.subjectReports.map((r) => {
                          const score = r.avgScore ?? 0;
                          return (
                            <div key={r.subjectCode} className="flex min-w-[64px] flex-1 flex-col items-center gap-1.5">
                              <span className="text-xs font-semibold text-indigo-700">
                                {r.avgScore !== null ? `${score}%` : '—'}
                              </span>
                              <div className="flex h-28 w-full max-w-[44px] items-end rounded-t-md bg-slate-200/70">
                                <div
                                  className="w-full rounded-t-md bg-indigo-600 transition-all"
                                  style={{ height: `${Math.min(100, score)}%` }}
                                />
                              </div>
                              <span className="text-xs font-medium text-slate-600">{r.subjectCode}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Subject-wise Performance Table */}
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-medium uppercase text-slate-500">
                        <tr>
                          <th className="px-4 py-2.5">Subject</th>
                          <th className="px-4 py-2.5">Avg Score</th>
                          <th className="px-4 py-2.5">Assessments</th>
                          <th className="px-4 py-2.5">Avg Attendance</th>
                          <th className="px-4 py-2.5">Flagged Topics</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {analytics.subjectReports.map((r) => (
                          <tr key={r.subjectCode}>
                            <td className="px-4 py-2.5 font-medium text-slate-900">
                              {r.subjectCode} — {r.subjectName}
                            </td>
                            <td className="px-4 py-2.5 text-slate-700">
                              {r.avgScore !== null ? `${r.avgScore}%` : '—'}
                            </td>
                            <td className="px-4 py-2.5 text-slate-700">{r.assessmentCount}</td>
                            <td className="px-4 py-2.5 text-slate-700">
                              {r.avgAttendance !== null ? `${r.avgAttendance}%` : '—'}
                            </td>
                            <td className="px-4 py-2.5 text-slate-700">{r.flaggedTopics}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Learning Trends */}
                  {analytics.learningTrends.length > 0 && (
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Learning Trends (Avg Score by Date)
                      </h3>
                      {analytics.learningTrends.length >= 2 && (
                        <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50/60 p-3">
                          <svg viewBox="0 0 400 110" className="h-28 w-full overflow-visible">
                            <polyline
                              fill="none"
                              stroke="#4f46e5"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={analytics.learningTrends
                                .map((t, idx) => {
                                  const x =
                                    (idx / Math.max(1, analytics.learningTrends.length - 1)) * 360 + 20;
                                  const y = 95 - (Math.min(100, t.avgScore) / 100) * 80;
                                  return `${x},${y}`;
                                })
                                .join(' ')}
                            />
                            {analytics.learningTrends.map((t, idx) => {
                              const x =
                                (idx / Math.max(1, analytics.learningTrends.length - 1)) * 360 + 20;
                              const y = 95 - (Math.min(100, t.avgScore) / 100) * 80;
                              return (
                                <g key={t.date}>
                                  <circle cx={x} cy={y} r="4" fill="#4f46e5" />
                                  <text
                                    x={x}
                                    y={y - 8}
                                    textAnchor="middle"
                                    className="fill-slate-600 text-[9px] font-semibold"
                                  >
                                    {t.avgScore}%
                                  </text>
                                </g>
                              );
                            })}
                          </svg>
                        </div>
                      )}
                      <div className="mt-3 space-y-2">
                        {analytics.learningTrends.map((t) => (
                          <div key={t.date} className="flex items-center gap-3 text-xs">
                            <span className="w-24 shrink-0 text-slate-500">{t.date}</span>
                            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-indigo-600"
                                style={{ width: `${Math.min(100, t.avgScore)}%` }}
                              />
                            </div>
                            <span className="w-14 text-right font-semibold text-slate-700">
                              {t.avgScore}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Model Performance Evaluation */}
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="text-base font-semibold text-slate-900">
                    Model Performance Evaluation
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {analytics.modelEvaluation.modelName}
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-4">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="text-xs text-slate-500">Accuracy</p>
                      <p className="mt-1 text-xl font-semibold text-slate-900">
                        {Math.round(analytics.modelEvaluation.accuracy * 100)}%
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="text-xs text-slate-500">Precision</p>
                      <p className="mt-1 text-xl font-semibold text-slate-900">
                        {Math.round(analytics.modelEvaluation.precision * 100)}%
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="text-xs text-slate-500">Recall</p>
                      <p className="mt-1 text-xl font-semibold text-slate-900">
                        {Math.round(analytics.modelEvaluation.recall * 100)}%
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="text-xs text-slate-500">F1-Score</p>
                      <p className="mt-1 text-xl font-semibold text-slate-900">
                        {Math.round(analytics.modelEvaluation.f1Score * 100)}%
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Confusion Matrix (Actual vs. Predicted)
                    </h3>
                    <div className="mt-2 overflow-x-auto">
                      <table className="w-full max-w-lg border-collapse text-center text-xs">
                        <thead>
                          <tr>
                            <th className="border border-slate-200 bg-slate-50 px-3 py-2 text-left text-slate-500">
                              Actual \ Predicted
                            </th>
                            {analytics.modelEvaluation.labels.map((lbl) => (
                              <th
                                key={lbl}
                                className="border border-slate-200 bg-slate-50 px-3 py-2 font-semibold text-slate-700"
                              >
                                {lbl}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {analytics.modelEvaluation.confusionMatrix.map((row, rIdx) => (
                            <tr key={analytics.modelEvaluation.labels[rIdx]}>
                              <td className="border border-slate-200 bg-slate-50 px-3 py-2 text-left font-semibold text-slate-700">
                                {analytics.modelEvaluation.labels[rIdx]}
                              </td>
                              {row.map((val, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`border border-slate-200 px-3 py-2 font-semibold ${
                                    rIdx === cIdx
                                      ? 'bg-indigo-50 text-indigo-700'
                                      : 'bg-white text-slate-600'
                                  }`}
                                >
                                  {val}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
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
