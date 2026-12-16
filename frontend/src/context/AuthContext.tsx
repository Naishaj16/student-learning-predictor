import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../config/firebase';
import {
  fetchCurrentUser,
  syncUserWithBackend,
  type UserProfile,
} from '../services/authService';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signInWithGoogle: (
    requestedTeacherOnboarding?: boolean,
    requestedRole?: 'student' | 'teacher' | 'admin',
    adminCode?: string
  ) => Promise<UserProfile>;
  signInWithEmail: (
    email: string,
    password: string,
    requestedRole?: 'student' | 'teacher' | 'admin',
    adminCode?: string
  ) => Promise<UserProfile>;
  registerWithEmail: (
    name: string,
    email: string,
    password: string,
    requestedTeacherOnboarding?: boolean
  ) => Promise<UserProfile>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const formatFirebaseAuthError = (error: unknown): string => {
  const code = (error as { code?: string })?.code;
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled.';
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by your browser. Please allow pop-ups and try again.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    default:
      return (error as Error)?.message || 'Authentication failed. Please try again.';
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const token = await user.getIdToken();
          const profile = await fetchCurrentUser(token);
          setUserProfile(profile);
        } catch {
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (
    requestedTeacherOnboarding = false,
    requestedRole?: 'student' | 'teacher' | 'admin',
    adminCode?: string
  ): Promise<UserProfile> => {
    const credential = await signInWithPopup(auth, googleProvider);
    const idToken = await credential.user.getIdToken();
    const { user } = await syncUserWithBackend(idToken, {
      name: credential.user.displayName || undefined,
      requestedTeacherOnboarding,
      requestedRole,
      adminCode,
    });
    setUserProfile(user);
    return user;
  };

  const signInWithEmail = async (
    email: string,
    password: string,
    requestedRole?: 'student' | 'teacher' | 'admin',
    adminCode?: string
  ): Promise<UserProfile> => {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const idToken = await credential.user.getIdToken();
    const { user } = await syncUserWithBackend(idToken, {
      requestedRole,
      adminCode,
    });
    setUserProfile(user);
    return user;
  };

  const registerWithEmail = async (
    name: string,
    email: string,
    password: string,
    requestedTeacherOnboarding = false
  ): Promise<UserProfile> => {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    if (name.trim()) {
      await updateProfile(credential.user, { displayName: name.trim() });
    }
    const idToken = await credential.user.getIdToken();
    const { user } = await syncUserWithBackend(idToken, {
      name: name.trim(),
      requestedTeacherOnboarding,
    });
    setUserProfile(user);
    return user;
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const logout = async () => {
    await signOut(auth);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        userProfile,
        loading,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
