const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api';

export interface TeacherStudentSummary {
  id: number;
  name: string;
  email: string;
  avgScore: number | null;
  attendancePct: number | null;
  flaggedTopics: number;
}

export interface TeacherDashboardData {
  metrics: {
    totalStudents: number;
    classAverage: number | null;
    studentsNeedingAttention: number;
  };
  students: TeacherStudentSummary[];
}

export const fetchTeacherDashboard = async (idToken: string): Promise<TeacherDashboardData> => {
  const res = await fetch(`${API_URL}/teacher/dashboard`, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load teacher dashboard');
  return data;
};

export interface TeacherSubjectOption {
  id: number;
  code: string;
  name: string;
}

export const fetchTeacherSubjects = async (idToken: string): Promise<TeacherSubjectOption[]> => {
  const res = await fetch(`${API_URL}/teacher/subjects`, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load subjects');
  return data.subjects;
};

export const recordStudentAssessment = async (
  idToken: string,
  payload: {
    studentId: number;
    subjectId: number;
    title: string;
    assessmentType?: 'exam' | 'quiz' | 'assignment';
    score: number;
    maxScore?: number;
  }
): Promise<TeacherDashboardData> => {
  const res = await fetch(`${API_URL}/teacher/assessments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to record assessment');
  return data;
};

export const recordStudentAttendance = async (
  idToken: string,
  payload: {
    studentId: number;
    subjectId: number;
    attendedClasses: number;
    totalClasses: number;
  }
): Promise<TeacherDashboardData> => {
  const res = await fetch(`${API_URL}/teacher/attendance`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to record attendance');
  return data;
};
