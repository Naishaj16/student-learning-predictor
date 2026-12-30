import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { StudentDashboardLayout } from './layouts/StudentDashboardLayout';
import { StudentOverviewPage } from './pages/student/StudentOverviewPage';
import { StudentProfilePage } from './pages/student/StudentProfilePage';
import { StudentSubjectsPage } from './pages/student/StudentSubjectsPage';
import { StudentPerformancePage } from './pages/student/StudentPerformancePage';
import { StudentAttendancePage } from './pages/student/StudentAttendancePage';
import { StudentStudyTrackerPage } from './pages/student/StudentStudyTrackerPage';
import { StudentProgressPage } from './pages/student/StudentProgressPage';
import { StudentRecommendationsPage } from './pages/student/StudentRecommendationsPage';
import { TeacherDashboardPage } from './pages/teacher/TeacherDashboardPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

function RoleBasedDashboard() {
  const { firebaseUser, userProfile, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        Loading your workspace...
      </div>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/login" replace />;
  }

  if (userProfile?.account_status === 'pending_teacher') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center">
          <h1 className="text-lg font-semibold text-slate-900">Teacher Approval Pending</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your teacher onboarding request is awaiting administrator approval.
          </p>
          <button
            type="button"
            onClick={() => logout()}
            className="mt-5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (userProfile?.role === 'teacher') {
    return <TeacherDashboardPage />;
  }

  if (userProfile?.role === 'admin') {
    return <AdminDashboardPage />;
  }

  return (
    <StudentDashboardLayout>
      <StudentOverviewPage />
    </StudentDashboardLayout>
  );
}
function ProtectedStudentRoute({ children }: { children: ReactNode }) {
  const { firebaseUser, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        Loading your workspace...
      </div>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/login" replace />;
  }

  if (userProfile && userProfile.role !== 'student') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center">
          <h1 className="text-lg font-semibold text-slate-900">Student Portal Only</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your account role ({userProfile.role}) does not have access to the student dashboard.
          </p>
        </div>
      </div>
    );
  }

  return <StudentDashboardLayout>{children}</StudentDashboardLayout>;
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/get-started" element={<RegisterPage />} />

          <Route path="/dashboard" element={<RoleBasedDashboard />} />
          <Route
            path="/dashboard/profile"
            element={
              <ProtectedStudentRoute>
                <StudentProfilePage />
              </ProtectedStudentRoute>
            }
          />
          <Route
            path="/dashboard/subjects"
            element={
              <ProtectedStudentRoute>
                <StudentSubjectsPage />
              </ProtectedStudentRoute>
            }
          />
          <Route
            path="/dashboard/performance"
            element={
              <ProtectedStudentRoute>
                <StudentPerformancePage />
              </ProtectedStudentRoute>
            }
          />
          <Route
            path="/dashboard/attendance"
            element={
              <ProtectedStudentRoute>
                <StudentAttendancePage />
              </ProtectedStudentRoute>
            }
          />
          <Route
            path="/dashboard/study-tracker"
            element={
              <ProtectedStudentRoute>
                <StudentStudyTrackerPage />
              </ProtectedStudentRoute>
            }
          />
          <Route
            path="/dashboard/progress"
            element={
              <ProtectedStudentRoute>
                <StudentProgressPage />
              </ProtectedStudentRoute>
            }
          />
          <Route
            path="/dashboard/recommendations"
            element={
              <ProtectedStudentRoute>
                <StudentRecommendationsPage />
              </ProtectedStudentRoute>
            }
          />

          <Route path="*" element={<LandingPage />} />
        </Routes>
      </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
