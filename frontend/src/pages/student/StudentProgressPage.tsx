import { useEffect, useState, type FormEvent } from 'react';
import { TrendingUp, MessageSquarePlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchStudentProgress,
  fetchStudentSubjects,
  fetchStudentFeedback,
  submitStudentFeedback,
  fetchPredictionHistory,
  type TopicProgressRecord,
  type TopicFeedbackRecord,
  type PredictionHistoryItem,
} from '../../services/studentService';

export function StudentProgressPage() {
  const { firebaseUser } = useAuth();
  const [topics, setTopics] = useState<TopicProgressRecord[]>([]);
  const [subjects, setSubjects] = useState<{ id: number; code: string; name: string }[]>([]);
  const [feedbackList, setFeedbackList] = useState<TopicFeedbackRecord[]>([]);
  const [predictionHistory, setPredictionHistory] = useState<PredictionHistoryItem[]>([]);
  const [subjectId, setSubjectId] = useState('');
  const [topicName, setTopicName] = useState('');
  const [difficultyLevel, setDifficultyLevel] = useState<'moderate' | 'high'>('high');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const [progData, subjData, fbData, histData] = await Promise.all([
          fetchStudentProgress(token),
          fetchStudentSubjects(token),
          fetchStudentFeedback(token),
          fetchPredictionHistory(token),
        ]);
        if (active) {
          setTopics(progData);
          setSubjects(subjData);
          if (subjData.length > 0) {
            setSubjectId(String(subjData[0].id));
          }
          setFeedbackList(fbData);
          setPredictionHistory(histData);
        }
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

  const handleFeedbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !subjectId || !topicName.trim() || !comment.trim()) return;
    setError(null);
    setSubmitting(true);
    try {
      const token = await firebaseUser.getIdToken();
      const updated = await submitStudentFeedback(token, {
        subjectId: Number(subjectId),
        topicName: topicName.trim(),
        difficultyLevel,
        comment: comment.trim(),
      });
      setFeedbackList(updated);
      setTopicName('');
      setComment('');
    } catch (err) {
      setError((err as Error).message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Learning Progress</h1>
        <p className="mt-1 text-sm text-slate-600">
          Topic-level completion across your enrolled subjects and difficult-topic feedback.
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

      {/* Share Difficult Topic Feedback */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">Share Difficult Topic Feedback</h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Let your teachers know which topics you find challenging so they can help.
        </p>

        <form onSubmit={handleFeedbackSubmit} className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Topic name (e.g. Dynamic Programming)"
              value={topicName}
              onChange={(e) => setTopicName(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={difficultyLevel}
              onChange={(e) => setDifficultyLevel(e.target.value as 'moderate' | 'high')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="high">High Difficulty</option>
              <option value="moderate">Moderate Difficulty</option>
            </select>
          </div>
          <textarea
            required
            rows={2}
            placeholder="Describe what you find difficult about this topic..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={submitting || subjects.length === 0}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>

        {feedbackList.length > 0 && (
          <div className="mt-6 space-y-3 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Your Submitted Feedback
            </h3>
            {feedbackList.map((fb) => (
              <div key={fb.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-900">
                    {fb.topicName} ({fb.subjectCode})
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                      fb.difficultyLevel === 'high'
                        ? 'bg-red-50 text-red-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {fb.difficultyLevel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{fb.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Prediction History */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Prediction History</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Track how your learning risk level changes over time.
        </p>
        {predictionHistory.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No prediction history recorded yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2">Date</th>
                  <th className="px-4 py-2">Risk Level</th>
                  <th className="px-4 py-2">Confidence</th>
                  <th className="px-4 py-2">Avg Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {predictionHistory.map((h) => (
                  <tr key={h.id}>
                    <td className="px-4 py-2 text-slate-600">
                      {new Date(h.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-2 font-medium text-slate-900">{h.riskLevel}</td>
                    <td className="px-4 py-2 text-slate-600">
                      {h.confidence !== null ? `${Math.round(h.confidence * 100)}%` : '—'}
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      {h.overallAverage !== null ? `${h.overallAverage}%` : '—'}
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
