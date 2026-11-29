'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth } from '@/app/config/firebase';
import { IS_DEMO_MODE } from '@/lib/demoMode';

interface User {
  uid: string;
  email: string;
  username: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const DEMO_USER_KEY = 'dailyflow_demo_user';
const DEFAULT_DEMO_USER: User = {
  uid: 'demo-user',
  email: 'zen@dailyflow.local',
  username: 'zen',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (IS_DEMO_MODE) {
      const saved = typeof window !== 'undefined' ? localStorage.getItem(DEMO_USER_KEY) : null;
      if (saved) {
        try {
          setUser(JSON.parse(saved));
        } catch {
          setUser(DEFAULT_DEMO_USER);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          username: firebaseUser.email?.split('@')[0] || 'User',
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    if (IS_DEMO_MODE) {
      const cleanName = email.trim() ? email.trim().split('@')[0] : 'zen';
      const demoUser: User = {
        uid: 'demo-user',
        email: email.trim() || 'zen@dailyflow.local',
        username: cleanName,
      };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
      setUser(demoUser);
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      console.error('Sign in error:', error);
      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/user-not-found' ||
        error.code === 'auth/wrong-password'
      ) {
        throw new Error('Username atau password salah');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Format email tidak valid');
      } else if (error.code === 'auth/too-many-requests') {
        throw new Error('Terlalu banyak percobaan login. Coba lagi nanti.');
      } else {
        throw new Error('Login gagal. Silakan coba lagi.');
      }
    }
  };

  const signUp = async (email: string, password: string) => {
    if (IS_DEMO_MODE) {
      await signIn(email, password);
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      console.error('Sign up error:', error);
      if (error.code === 'auth/email-already-in-use') {
        throw new Error('Email sudah terdaftar');
      } else if (error.code === 'auth/weak-password') {
        throw new Error('Password terlalu lemah');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Format email tidak valid');
      } else {
        throw new Error('Registrasi gagal. Silakan coba lagi.');
      }
    }
  };

  const signInWithGoogle = async () => {
    if (IS_DEMO_MODE) {
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(DEFAULT_DEMO_USER));
      setUser(DEFAULT_DEMO_USER);
      return;
    }

    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error('Google sign in error:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Login dibatalkan');
      } else if (error.code === 'auth/popup-blocked') {
        throw new Error('Popup diblokir oleh browser. Harap izinkan popup.');
      } else {
        throw new Error('Login dengan Google gagal. Silakan coba lagi.');
      }
    }
  };

  const signOut = async () => {
    if (IS_DEMO_MODE) {
      localStorage.removeItem(DEMO_USER_KEY);
      setUser(null);
      return;
    }

    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error('Sign out error:', error);
      throw new Error('Logout gagal. Silakan coba lagi.');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
