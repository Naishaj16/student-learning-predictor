import { useEffect, useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchStudentAttendance, type AttendanceRecord } from '../../services/studentService';

export function StudentAttendancePage() {
  const { firebaseUser } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const data = await fetchStudentAttendance(token);
        if (active) setRecords(data);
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
          {records.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                {item.subjectCode}
              </span>
              <h2 className="mt-2.5 text-sm font-semibold text-slate-900">{item.subjectName}</h2>
              <p className="mt-3 text-2xl font-semibold text-slate-900">{item.percentage}%</p>
              <p className="mt-1 text-xs text-slate-500">
                {item.attendedClasses} of {item.totalClasses} classes attended
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
