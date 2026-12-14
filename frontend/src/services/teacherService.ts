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
