import { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchStudentProgress, type TopicProgressRecord } from '../../services/studentService';

export function StudentProgressPage() {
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
        if (active) setTopics(data);
      } catch (err) {
        if (active) setError((err as Error).message || 'Failed to load learning progress');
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
        <h1 className="text-xl font-semibold text-slate-900">Learning Progress</h1>
        <p className="mt-1 text-sm text-slate-600">
          Topic-level completion across your enrolled subjects.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        {loading ? (
          <p className="text-sm text-slate-500">Loading topic progress...</p>
        ) : topics.length === 0 ? (
          <div className="py-10 text-center">
            <TrendingUp className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">No topic progress recorded yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {topics.map((topic) => (
              <div key={topic.id} className="rounded-lg border border-slate-100 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{topic.topicName}</p>
                    <p className="text-xs text-slate-500">
                      {topic.subjectCode} — {topic.subjectName}
                    </p>
                  </div>
                  <span className="font-semibold text-indigo-700">{topic.progressPercent}%</span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${topic.progressPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
