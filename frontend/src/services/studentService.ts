const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api';

export interface SubjectItem {
  id: number;
  code: string;
  name: string;
  department: string | null;
  credits: number;
  enrolled_at: string;
}

export interface StudentProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  account_status: string;
  student_code: string | null;
  department: string | null;
  course: string | null;
  semester: string | null;
  academic_year: string | null;
  institution: string | null;
  updated_at: string;
  subjects: SubjectItem[];
}

export interface StudentDashboardData {
  profile: StudentProfile;
  metrics: {
    overallAverage: number | null;
    attendancePercentage: number | null;
    totalStudyHours: number | null;
    completedTopics: number;
    enrolledSubjectsCount: number;
  };
  subjectPerformance: Array<{ subject: string; score: number }>;
  recentAssessments: Array<{ id: number; title: string; subject: string; score: number; date: string }>;
  learningProgress: Array<{ topic: string; progress: number }>;
  topicsNeedingAttention: Array<{ topic: string; subject: string; reason: string }>;
}

const authHeaders = (idToken: string) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${idToken}`,
});

export const fetchStudentDashboard = async (idToken: string): Promise<StudentDashboardData> => {
  const res = await fetch(`${API_URL}/student/dashboard`, {
    headers: authHeaders(idToken),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load dashboard');
  return data;
};

export const fetchStudentProfile = async (idToken: string): Promise<StudentProfile> => {
  const res = await fetch(`${API_URL}/student/profile`, {
    headers: authHeaders(idToken),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load profile');
  return data.profile;
};

export const updateStudentProfile = async (
  idToken: string,
  payload: {
    name: string;
    student_code: string;
    department: string;
    course: string;
    semester: string;
    academic_year: string;
    institution: string;
  }
): Promise<StudentProfile> => {
  const res = await fetch(`${API_URL}/student/profile`, {
    method: 'PUT',
    headers: authHeaders(idToken),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update profile');
  return data.profile;
};

export const fetchStudentSubjects = async (idToken: string): Promise<SubjectItem[]> => {
  const res = await fetch(`${API_URL}/student/subjects`, {
    headers: authHeaders(idToken),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load subjects');
  return data.subjects;
};

export const addStudentSubject = async (
  idToken: string,
  payload: { code: string; name: string; department?: string; credits?: number }
): Promise<SubjectItem[]> => {
  const res = await fetch(`${API_URL}/student/subjects`, {
    method: 'POST',
    headers: authHeaders(idToken),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to add subject');
  return data.subjects;
};
