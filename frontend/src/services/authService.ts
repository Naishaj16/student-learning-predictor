const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api';

export interface UserProfile {
  id: number;
  firebase_uid: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  account_status: 'active' | 'pending_teacher' | 'suspended';
  auth_provider: string;
  created_at: string;
  updated_at: string;
}

export const syncUserWithBackend = async (
  idToken: string,
  options?: {
    name?: string;
    requestedTeacherOnboarding?: boolean;
    requestedRole?: 'student' | 'teacher' | 'admin';
    adminCode?: string;
  }
): Promise<{ user: UserProfile; isNew: boolean }> => {
  const response = await fetch(`${API_URL}/auth/sync`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      name: options?.name,
      requestedTeacherOnboarding: options?.requestedTeacherOnboarding ?? false,
      requestedRole: options?.requestedRole,
      adminCode: options?.adminCode,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to sync user profile');
  }
  return data;
};

export const fetchCurrentUser = async (idToken: string): Promise<UserProfile> => {
  const response = await fetch(`${API_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to load user profile');
  }
  return data.user;
};
