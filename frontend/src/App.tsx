import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { StudentDashboardLayout } from './layouts/StudentDashboardLayout';
import { StudentOverviewPage } from './pages/student/StudentOverviewPage';
import { StudentProfilePage } from './pages/student/StudentProfilePage';
import { StudentSubjectsPage } from './pages/student/StudentSubjectsPage';
import { StudentSectionPlaceholderPage } from './pages/student/StudentSectionPlaceholderPage';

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
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/get-started" element={<RegisterPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedStudentRoute>
                <StudentOverviewPage />
              </ProtectedStudentRoute>
            }
          />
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
                <StudentSectionPlaceholderPage
                  title="Academic Performance"
                  description="Subject-wise marks, quiz scores, and assessment trends."
                />
              </ProtectedStudentRoute>
            }
          />
          <Route
            path="/dashboard/attendance"
            element={
              <ProtectedStudentRoute>
                <StudentSectionPlaceholderPage
                  title="Attendance"
                  description="Course attendance records and session history."
                />
              </ProtectedStudentRoute>
            }
          />
          <Route
            path="/dashboard/study-tracker"
            element={
              <ProtectedStudentRoute>
                <StudentSectionPlaceholderPage
                  title="Study Tracker"
                  description="Log and review your weekly study hours by subject."
                />
              </ProtectedStudentRoute>
            }
          />
          <Route
            path="/dashboard/progress"
            element={
              <ProtectedStudentRoute>
                <StudentSectionPlaceholderPage
                  title="Learning Progress"
                  description="Track topic completion across your enrolled subjects."
                />
              </ProtectedStudentRoute>
            }
          />
          <Route
            path="/dashboard/recommendations"
            element={
              <ProtectedStudentRoute>
                <StudentSectionPlaceholderPage
                  title="Recommendations"
                  description="Personalized study plans and topic focus suggestions."
                />
              </ProtectedStudentRoute>
            }
          />

          <Route path="*" element={<LandingPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
