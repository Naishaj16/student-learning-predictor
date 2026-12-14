import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  CalendarCheck,
  Clock,
  CheckCircle2,
  BookOpen,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchStudentDashboard,
  fetchStudentPrediction,
  type StudentDashboardData,
  type LearningPrediction,
} from '../../services/studentService';

export function StudentOverviewPage() {
  const { firebaseUser } = useAuth();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [prediction, setPrediction] = useState<LearningPrediction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const [dashboard, pred] = await Promise.all([
          fetchStudentDashboard(token),
          fetchStudentPrediction(token).catch(() => null),
        ]);
        if (active) {
          setData(dashboard);
          setPrediction(pred);
        }
      } catch (err) {
        if (active) setError((err as Error).message || 'Failed to load dashboard');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading your overview...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error || 'Unable to load dashboard data.'}
      </div>
    );
  }

  const { metrics, subjectPerformance, recentAssessments, learningProgress, topicsNeedingAttention } =
    data;

  const statCards = [
    {
      label: 'Overall Academic Average',
      value: metrics.overallAverage !== null ? `${metrics.overallAverage}%` : 'No records yet',
      icon: BarChart3,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Attendance Percentage',
      value:
        metrics.attendancePercentage !== null
          ? `${metrics.attendancePercentage}%`
          : 'No records yet',
      icon: CalendarCheck,
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Total Study Hours',
      value: metrics.totalStudyHours !== null ? `${metrics.totalStudyHours} hrs` : 'No records yet',
      icon: Clock,
      accent: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Completed Learning Topics',
      value: `${metrics.completedTopics}`,
      subtext: `${metrics.enrolledSubjectsCount} enrolled subject(s)`,
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Academic Overview</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your subjects, assessments, and learning progress in one place.
          </p>
        </div>
        <Link
          to="/dashboard/subjects"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
        >
          Manage Subjects
        </Link>
      </div>

      {/* Top Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-lg font-semibold text-slate-900">{card.value}</p>
              {card.subtext && <p className="mt-1 text-xs text-slate-500">{card.subtext}</p>}
            </div>
          );
        })}
      </div>

      {/* AI Learning Difficulty Prediction */}
      {prediction?.available && (
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                AI Learning Difficulty Risk Assessment
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Based on your academic average, attendance, study hours, and flagged topics.
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                prediction.risk_level === 'High'
                  ? 'bg-red-100 text-red-700'
                  : prediction.risk_level === 'Medium'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {prediction.risk_level} Risk ({prediction.confidence}% confidence)
            </span>
          </div>
          {prediction.recommendations && prediction.recommendations.length > 0 && (
            <ul className="mt-3 space-y-1 text-xs text-slate-700">
              {prediction.recommendations.map((rec) => (
                <li key={rec}>• {rec}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Subject-wise Performance */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-base font-semibold text-slate-900">Subject-wise Performance</h2>
            <BarChart3 className="h-4 w-4 text-slate-400" />
          </div>
          {subjectPerformance.length === 0 ? (
            <div className="py-10 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-700">No assessment records yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Subject-wise performance will appear here once your assessments are recorded.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {subjectPerformance.map((item) => (
                <div key={item.subject}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-700">{item.subject}</span>
                    <span className="text-slate-600">{item.score}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${Math.min(100, Math.max(0, item.score))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Assessment Results */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Assessment Results</h2>
            <CheckCircle2 className="h-4 w-4 text-slate-400" />
          </div>
          {recentAssessments.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-700">No assessment records yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Completed quizzes, assignments, and exams will be listed here.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {recentAssessments.map((item) => (
                <li key={item.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.subject}</p>
                  </div>
                  <span className="font-semibold text-indigo-700">{item.score}%</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Learning Progress */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-base font-semibold text-slate-900">Learning Progress</h2>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </div>
          {learningProgress.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-700">No learning progress logged yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Enroll in your subjects to begin tracking topic completion.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {learningProgress.map((item) => (
                <div key={item.topic} className="text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-700">{item.topic}</span>
                    <span className="text-slate-500">{item.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Topics Needing Attention */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-base font-semibold text-slate-900">Topics Needing Attention</h2>
            <AlertCircle className="h-4 w-4 text-slate-400" />
          </div>
          {topicsNeedingAttention.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-700">No flagged topics yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Topics requiring extra review will appear here once assessment data is analyzed.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {topicsNeedingAttention.map((item) => (
                <li
                  key={item.topic}
                  className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 text-sm"
                >
                  <p className="font-medium text-slate-900">{item.topic}</p>
                  <p className="text-xs text-slate-600">{item.subject} — {item.reason}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
