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
