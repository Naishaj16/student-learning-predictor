import { useEffect, useState } from 'react';
import { Lightbulb, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchStudentProgress, type TopicProgressRecord } from '../../services/studentService';

export function StudentRecommendationsPage() {
  const { firebaseUser } = useAuth();
  const [topics, setTopics] = useState<TopicProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const data = await fetchStudentProgress(token);
        if (active) setTopics(data.filter((t) => t.needsAttention));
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Recommendations</h1>
        <p className="mt-1 text-sm text-slate-600">
          Focused study suggestions based on topics needing attention.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        {loading ? (
          <p className="text-sm text-slate-500">Loading recommendations...</p>
        ) : topics.length === 0 ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              No urgent study recommendations right now
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {topics.map((topic) => (
              <div
                key={topic.id}
                className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/50 p-4"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Review {topic.topicName} ({topic.subjectCode})
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {topic.attentionReason || 'Schedule extra practice sessions for this topic.'}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-700">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Current progress: {topic.progressPercent}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
