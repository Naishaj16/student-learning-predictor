const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api';

export interface PendingTeacher {
  id: number;
  name: string;
  email: string;
  role: string;
  account_status: string;
  auth_provider: string;
  created_at: string;
}

export const fetchPendingTeachers = async (idToken: string): Promise<PendingTeacher[]> => {
  const res = await fetch(`${API_URL}/admin/pending-teachers`, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load pending teachers');
  return data.pendingTeachers;
};

export const approveTeacherAccount = async (idToken: string, userId: number): Promise<void> => {
  const res = await fetch(`${API_URL}/admin/approve-teacher/${userId}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${idToken}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to approve teacher');
};

export const fetchAllUsers = async (idToken: string): Promise<PendingTeacher[]> => {
  const res = await fetch(`${API_URL}/admin/users`, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load users');
  return data.users;
};

export interface AdminOverviewData {
  subjects: { id: number; code: string; name: string; department: string | null; credits: number }[];
  resources: { id: number; title: string; resourceType: string; url: string; subjectCode: string; createdAt: string }[];
  activity: { assessments: number; studyLogs: number; feedback: number; resources: number };
}

export const fetchAdminOverview = async (idToken: string): Promise<AdminOverviewData> => {
  const res = await fetch(`${API_URL}/admin/overview`, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load admin overview');
  return data;
};

export const deleteAdminResource = async (idToken: string, id: number): Promise<AdminOverviewData> => {
  const res = await fetch(`${API_URL}/admin/resources/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${idToken}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to delete resource');
  return data;
};
