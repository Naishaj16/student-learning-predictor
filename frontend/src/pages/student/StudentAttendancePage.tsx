import { useEffect, useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchStudentAttendance,
  fetchStudentPerformance,
  type AttendanceRecord,
  type AssessmentRecord,
} from '../../services/studentService';

export function StudentAttendancePage() {
  const { firebaseUser } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const [attData, perfData] = await Promise.all([
          fetchStudentAttendance(token),
          fetchStudentPerformance(token),
        ]);
        if (active) {
          setRecords(attData);
          setAssessments(perfData);
        }
      } catch (err) {
        if (active) setError((err as Error).message || 'Failed to load attendance');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  const getSubjectAvg = (subjectCode: string): number | null => {
    const matching = assessments.filter((a) => a.subjectCode === subjectCode);
    if (matching.length === 0) return null;
    const sum = matching.reduce((acc, a) => acc + a.percentage, 0);
    return Math.round((sum / matching.length) * 10) / 10;
  };

  const pairedData = records
    .map((r) => ({
      subjectCode: r.subjectCode,
      subjectName: r.subjectName,
      attendance: r.percentage,
      score: getSubjectAvg(r.subjectCode),
    }))
    .filter((d): d is { subjectCode: string; subjectName: string; attendance: number; score: number } => d.score !== null);

  const computeCorrelation = (): { r: number; label: string } | null => {
    if (pairedData.length < 2) return null;
    const n = pairedData.length;
    const meanX = pairedData.reduce((s, d) => s + d.attendance, 0) / n;
    const meanY = pairedData.reduce((s, d) => s + d.score, 0) / n;
    let num = 0;
    let denX = 0;
    let denY = 0;
    for (const d of pairedData) {
      const dx = d.attendance - meanX;
      const dy = d.score - meanY;
      num += dx * dy;
      denX += dx * dx;
      denY += dy * dy;
    }
    const den = Math.sqrt(denX * denY);
    if (den === 0) return { r: 0, label: 'No variance across subjects' };
    const r = Math.round((num / den) * 100) / 100;
    let label = 'Weak or no linear relationship';
    if (r >= 0.7) label = 'Strong positive relationship (higher attendance aligns with higher scores)';
    else if (r >= 0.4) label = 'Moderate positive relationship';
    else if (r <= -0.4) label = 'Negative relationship';
    return { r, label };
  };

  const correlation = computeCorrelation();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Attendance</h1>
        <p className="mt-1 text-sm text-slate-600">
          Subject-wise class attendance summary.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading attendance...
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <CalendarCheck className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-700">No attendance records yet</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {records.map((item) => {
            const avgScore = getSubjectAvg(item.subjectCode);
            return (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                  {item.subjectCode}
                </span>
                <h2 className="mt-2.5 text-sm font-semibold text-slate-900">{item.subjectName}</h2>
                <p className="mt-3 text-2xl font-semibold text-slate-900">{item.percentage}%</p>
                <p className="mt-1 text-xs text-slate-500">
                  {item.attendedClasses} of {item.totalClasses} classes attended
                </p>
                {avgScore !== null && (
                  <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                    Avg. Assessment Score:{' '}
                    <span className="font-semibold text-indigo-700">{avgScore}%</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!loading && pairedData.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Attendance vs. Academic Performance Analysis
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {correlation
                  ? `Correlation (r = ${correlation.r}): ${correlation.label}`
                  : 'Add scores in at least 2 subjects to compute correlation.'}
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {pairedData.map((d) => (
              <div key={d.subjectCode} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>
                    {d.subjectCode} — {d.subjectName}
                  </span>
                  <span className="text-slate-500">
                    Attendance {d.attendance}% · Avg Score {d.score}%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${Math.min(100, d.attendance)}%` }}
                    />
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${Math.min(100, d.score)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
