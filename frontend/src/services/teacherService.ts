const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api';

export interface TeacherStudentSummary {
  id: number;
  name: string;
  email: string;
  avgScore: number | null;
  attendancePct: number | null;
  flaggedTopics: number;
}

export interface TeacherWarning {
  studentId: number;
  studentName: string;
  studentEmail: string;
  severity: 'high' | 'medium';
  message: string;
}

export interface TeacherStudentFeedback {
  id: number;
  studentName: string;
  subjectCode: string;
  subjectName: string;
  topicName: string;
  difficultyLevel: 'moderate' | 'high';
  comment: string;
  createdAt: string;
}

export interface TeacherDashboardData {
  metrics: {
    totalStudents: number;
    classAverage: number | null;
    studentsNeedingAttention: number;
  };
  students: TeacherStudentSummary[];
  warnings?: TeacherWarning[];
  studentFeedback?: TeacherStudentFeedback[];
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

export type ResourceType = 'notes' | 'pdf' | 'video' | 'practice';

export interface LearningResource {
  id: number;
  subjectId?: number;
  subjectCode: string;
  subjectName: string;
  title: string;
  resourceType: ResourceType;
  url: string;
  description: string | null;
  createdAt: string;
}

export const fetchTeacherResources = async (idToken: string): Promise<LearningResource[]> => {
  const res = await fetch(`${API_URL}/teacher/resources`, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load resources');
  return data.resources;
};

export const createTeacherResource = async (
  idToken: string,
  payload: {
    subjectId: number;
    title: string;
    resourceType: ResourceType;
    url: string;
    description?: string;
  }
): Promise<LearningResource[]> => {
  const res = await fetch(`${API_URL}/teacher/resources`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to create resource');
  return data.resources;
};

export const deleteTeacherResource = async (
  idToken: string,
  id: number
): Promise<LearningResource[]> => {
  const res = await fetch(`${API_URL}/teacher/resources/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${idToken}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to delete resource');
  return data.resources;
};

export interface SubjectReport {
  subjectCode: string;
  subjectName: string;
  avgScore: number | null;
  assessmentCount: number;
  avgAttendance: number | null;
  flaggedTopics: number;
}

export interface LearningTrendPoint {
  date: string;
  avgScore: number;
  count: number;
}

export interface ModelEvaluation {
  modelName: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  labels: string[];
  confusionMatrix: number[][];
}

export interface TeacherAnalyticsData {
  subjectReports: SubjectReport[];
  learningTrends: LearningTrendPoint[];
  predictionStats: {
    lowRisk: number;
    mediumRisk: number;
    highRisk: number;
  };
  modelEvaluation: ModelEvaluation;
}

export const fetchTeacherAnalytics = async (idToken: string): Promise<TeacherAnalyticsData> => {
  const res = await fetch(`${API_URL}/teacher/analytics`, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load analytics');
  return data;
};
