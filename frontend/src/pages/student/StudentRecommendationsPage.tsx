import { useEffect, useState } from 'react';
import { BookOpen, ClipboardList, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchStudentRecommendations,
  fetchStudyPlan,
  type RecommendationItem,
  type StudyPlanDay,
} from '../../services/studentService';

export function StudentRecommendationsPage() {
  const { firebaseUser } = useAuth();
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [studyPlan, setStudyPlan] = useState<StudyPlanDay[]>([]);
  const [filter, setFilter] = useState<'all' | 'topic' | 'assessment' | 'attendance'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const [data, planData] = await Promise.all([
          fetchStudentRecommendations(token),
          fetchStudyPlan(token),
        ]);
        if (active) {
          setItems(data);
          setStudyPlan(planData);
        }
      } catch (err) {
        if (active) setError((err as Error).message || 'Failed to load recommendations');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  const filtered = filter === 'all' ? items : items.filter((i) => i.weaknessType === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">AI-Based Recommendations</h1>
          <p className="mt-1 text-sm text-slate-600">
            Personalized learning materials, practice exercises, and revision activities based on your identified weaknesses.
          </p>
        </div>
        <div className="flex gap-1.5 rounded-lg border border-slate-200 bg-white p-1">
          {(['all', 'topic', 'assessment', 'attendance'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilter(type)}
              className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition ${
                filter === type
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

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Analyzing performance and generating recommendations...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
          <p className="mt-3 text-sm font-medium text-slate-700">
            No urgent weaknesses detected right now
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      item.priority === 'high' ? 'text-red-500' : 'text-amber-500'
                    }`}
                  />
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">{item.title}</h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.subjectCode} — {item.subjectName}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                    item.priority === 'high'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {item.priority} priority
                </span>
              </div>

              <p className="mt-3 rounded-lg bg-slate-50 px-3.5 py-2 text-xs text-slate-700">
                {item.reason}
              </p>

              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <div className="rounded-lg border border-slate-100 bg-blue-50/40 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-800">
                    <BookOpen className="h-3.5 w-3.5" />
                    Learning Materials
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    {item.learningMaterials.map((m, idx) => (
                      <li key={idx}>• {m}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-slate-100 bg-indigo-50/40 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-800">
                    <ClipboardList className="h-3.5 w-3.5" />
                    Practice Exercises
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    {item.practiceExercises.map((ex, idx) => (
                      <li key={idx}>• {ex}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-slate-100 bg-emerald-50/40 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <RotateCcw className="h-3.5 w-3.5" />
                    Revision Activities
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    {item.revisionActivities.map((rev, idx) => (
                      <li key={idx}>• {rev}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && studyPlan.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Personalized 7-Day Study Plan
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Generated from your weak topics and enrolled subjects.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {studyPlan.map((d) => (
              <div key={d.day} className="rounded-lg border border-slate-100 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-indigo-700">{d.day}</span>
                  <span className="text-slate-500">{d.durationMinutes} min</span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-900">{d.focus}</p>
                <p className="mt-1 text-xs text-slate-600">{d.activity}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
