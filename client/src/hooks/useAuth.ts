import { useState, useEffect, useCallback } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  auth,
  isConfigured,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from '../config/firebase';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Graceful mock fallback when Firebase is not configured
    if (!isConfigured || !auth) {
      const stored = localStorage.getItem('mock_auth_user');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          setUser(null);
        }
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setError(null);
    if (!isConfigured || !auth) {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          const mockUser: AuthUser = { uid: 'mock-uid', email, displayName: null };
          localStorage.setItem('mock_auth_user', JSON.stringify(mockUser));
          setUser(mockUser);
          resolve();
        }, 500);
      });
    }
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      setUser({
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(message);
      throw err;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    setError(null);
    if (!isConfigured || !auth) {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          const mockUser: AuthUser = { uid: 'mock-uid', email, displayName: null };
          localStorage.setItem('mock_auth_user', JSON.stringify(mockUser));
          setUser(mockUser);
          resolve();
        }, 500);
      });
    }
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      setUser({
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      setError(message);
      throw err;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = useCallback(async () => {
    setError(null);
    if (!isConfigured || !auth) {
      localStorage.removeItem('mock_auth_user');
      setUser(null);
      return;
    }
    try {
      await signOut(auth);
      setUser(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Logout failed';
      setError(message);
      throw err;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { user, loading, error, login, register, logout };
}
