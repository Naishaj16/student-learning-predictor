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

export type AssessmentType = 'exam' | 'quiz' | 'assignment';

export interface AssessmentRecord {
  id: number;
  title: string;
  assessmentType: AssessmentType;
  score: number;
  maxScore: number;
  percentage: number;
  assessedAt: string;
  subjectCode: string;
  subjectName: string;
}

export interface AttendanceRecord {
  id: number;
  subjectCode: string;
  subjectName: string;
  attendedClasses: number;
  totalClasses: number;
  percentage: number;
}

export interface StudyLogRecord {
  id: number;
  hours: number;
  loggedAt: string;
  subjectId: number;
  subjectCode: string;
  subjectName: string;
}

export interface TopicProgressRecord {
  id: number;
  topicName: string;
  progressPercent: number;
  needsAttention: boolean;
  attentionReason: string | null;
  subjectCode: string;
  subjectName: string;
}

export const fetchStudentPerformance = async (idToken: string): Promise<AssessmentRecord[]> => {
  const res = await fetch(`${API_URL}/student/performance`, { headers: authHeaders(idToken) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load performance');
  return data.assessments;
};

export const fetchStudentAttendance = async (idToken: string): Promise<AttendanceRecord[]> => {
  const res = await fetch(`${API_URL}/student/attendance`, { headers: authHeaders(idToken) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load attendance');
  return data.attendance;
};

export const fetchStudentStudyLogs = async (idToken: string): Promise<StudyLogRecord[]> => {
  const res = await fetch(`${API_URL}/student/study-logs`, { headers: authHeaders(idToken) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load study logs');
  return data.studyLogs;
};

export const createStudentStudyLog = async (
  idToken: string,
  payload: { subjectId: number; hours: number; loggedAt?: string }
): Promise<StudyLogRecord[]> => {
  const res = await fetch(`${API_URL}/student/study-logs`, {
    method: 'POST',
    headers: authHeaders(idToken),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to log study hours');
  return data.studyLogs;
};

export const fetchStudentProgress = async (idToken: string): Promise<TopicProgressRecord[]> => {
  const res = await fetch(`${API_URL}/student/progress`, { headers: authHeaders(idToken) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load learning progress');
  return data.topics;
};

export interface LearningPrediction {
  available: boolean;
  reason?: string;
  risk_level?: 'Low' | 'Medium' | 'High';
  confidence?: number;
  recommendations?: string[];
}

export const fetchStudentPrediction = async (idToken: string): Promise<LearningPrediction> => {
  const res = await fetch(`${API_URL}/student/prediction`, { headers: authHeaders(idToken) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load prediction');
  return data;
};

export interface RecommendationItem {
  id: string;
  title: string;
  subjectCode: string;
  subjectName: string;
  weaknessType: 'topic' | 'assessment' | 'attendance';
  priority: 'high' | 'medium';
  reason: string;
  learningMaterials: string[];
  practiceExercises: string[];
  revisionActivities: string[];
}

export const fetchStudentRecommendations = async (
  idToken: string
): Promise<RecommendationItem[]> => {
  const res = await fetch(`${API_URL}/student/recommendations`, {
    headers: authHeaders(idToken),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load recommendations');
  return data.recommendations;
};

export interface TopicFeedbackRecord {
  id: number;
  topicName: string;
  difficultyLevel: 'moderate' | 'high';
  comment: string;
  createdAt: string;
  subjectCode: string;
  subjectName: string;
}

export const fetchStudentFeedback = async (idToken: string): Promise<TopicFeedbackRecord[]> => {
  const res = await fetch(`${API_URL}/student/feedback`, { headers: authHeaders(idToken) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load feedback');
  return data.feedback;
};

export const submitStudentFeedback = async (
  idToken: string,
  payload: { subjectId: number; topicName: string; difficultyLevel: 'moderate' | 'high'; comment: string }
): Promise<TopicFeedbackRecord[]> => {
  const res = await fetch(`${API_URL}/student/feedback`, {
    method: 'POST',
    headers: { ...authHeaders(idToken), 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to submit feedback');
  return data.feedback;
};

export interface StudentLearningResource {
  id: number;
  subjectCode: string;
  subjectName: string;
  title: string;
  resourceType: 'notes' | 'pdf' | 'video' | 'practice';
  url: string;
  description: string | null;
  createdAt: string;
}

export const fetchStudentResources = async (
  idToken: string
): Promise<StudentLearningResource[]> => {
  const res = await fetch(`${API_URL}/student/resources`, { headers: authHeaders(idToken) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load learning resources');
  return data.resources;
};

export interface PredictionHistoryItem {
  id: number;
  riskLevel: string;
  confidence: number | null;
  overallAverage: number | null;
  attendancePct: number | null;
  createdAt: string;
}

export const fetchPredictionHistory = async (idToken: string): Promise<PredictionHistoryItem[]> => {
  const res = await fetch(`${API_URL}/student/prediction-history`, { headers: authHeaders(idToken) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load prediction history');
  return data.history;
};

export interface StudyPlanDay {
  day: string;
  focus: string;
  durationMinutes: number;
  activity: string;
  priority: string;
}

export const fetchStudyPlan = async (idToken: string): Promise<StudyPlanDay[]> => {
  const res = await fetch(`${API_URL}/student/study-plan`, { headers: authHeaders(idToken) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load study plan');
  return data.plan;
};

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
}

export const fetchQuizQuestions = async (idToken: string): Promise<QuizQuestion[]> => {
  const res = await fetch(`${API_URL}/student/quiz`, { headers: authHeaders(idToken) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load quiz');
  return data.questions;
};

export const submitQuizAnswers = async (
  idToken: string,
  payload: { subjectId: number; title: string; answers: { questionId: number; selectedIndex: number }[] }
): Promise<{ score: number; maxScore: number; correct: number; total: number; percentage: number }> => {
  const res = await fetch(`${API_URL}/student/quiz`, {
    method: 'POST',
    headers: { ...authHeaders(idToken), 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to submit quiz');
  return data;
};
