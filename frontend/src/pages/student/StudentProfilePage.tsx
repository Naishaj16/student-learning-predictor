import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchStudentProfile,
  updateStudentProfile,
  type StudentProfile,
} from '../../services/studentService';

export function StudentProfilePage() {
  const { firebaseUser } = useAuth();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    student_code: '',
    department: '',
    course: '',
    semester: '',
    academic_year: '',
    institution: '',
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const data = await fetchStudentProfile(token);
        if (!active) return;
        setProfile(data);
        setForm({
          name: data.name || '',
          student_code: data.student_code || '',
          department: data.department || '',
          course: data.course || '',
          semester: data.semester || '',
          academic_year: data.academic_year || '',
          institution: data.institution || '',
        });
      } catch (err) {
        if (active) setError((err as Error).message || 'Failed to load profile');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setError(null);
    setSavedMessage(null);
    setSaving(true);
    try {
      const token = await firebaseUser.getIdToken();
      const updated = await updateStudentProfile(token, form);
      setProfile(updated);
      setSavedMessage('Profile updated successfully.');
    } catch (err) {
      setError((err as Error).message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your academic details. Your email address is tied to your verified account.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedMessage && (
        <div className="flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedMessage}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="full-name" className="block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              id="full-name"
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              disabled
              value={profile?.email || ''}
              className="mt-1.5 block w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500"
            />
          </div>

          <div>
            <label htmlFor="student-code" className="block text-sm font-medium text-slate-700">
              Student ID
            </label>
            <input
              id="student-code"
              type="text"
              placeholder="e.g., STU-2026-041"
              value={form.student_code}
              onChange={(e) => setForm({ ...form, student_code: e.target.value })}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="department" className="block text-sm font-medium text-slate-700">
              Department
            </label>
            <input
              id="department"
              type="text"
              placeholder="e.g., Computer Science"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="course" className="block text-sm font-medium text-slate-700">
              Course / Program
            </label>
            <input
              id="course"
              type="text"
              placeholder="e.g., B.Tech CSE"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="semester" className="block text-sm font-medium text-slate-700">
              Semester
            </label>
            <input
              id="semester"
              type="text"
              placeholder="e.g., Semester 4"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="academic-year" className="block text-sm font-medium text-slate-700">
              Academic Year
            </label>
            <input
              id="academic-year"
              type="text"
              placeholder="e.g., 2026-2027"
              value={form.academic_year}
              onChange={(e) => setForm({ ...form, academic_year: e.target.value })}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="institution" className="block text-sm font-medium text-slate-700">
              Institution
            </label>
            <input
              id="institution"
              type="text"
              placeholder="Your school or university"
              value={form.institution}
              onChange={(e) => setForm({ ...form, institution: e.target.value })}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Enrolled Subjects Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Enrolled Subjects</h2>
        {!profile?.subjects || profile.subjects.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No subjects enrolled yet.</p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {profile.subjects.map((sub) => (
              <span
                key={sub.id}
                className="rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700"
              >
                {sub.code} — {sub.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
