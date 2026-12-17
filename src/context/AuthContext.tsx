import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  setPersistence,
  browserLocalPersistence,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import type { AppUser } from '../types';
import { MASTER_ADMIN_EMAIL } from '../utils/treasury';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  profile: AppUser | null;
  loading: boolean;
  authError: string | null;
  isAdmin: boolean;
  isApproved: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function syncUserProfile(user: FirebaseUser): Promise<void> {
  if (!db) return;
  const email = (user.email ?? '').toLowerCase();
  const isMaster = email === MASTER_ADMIN_EMAIL;
  const userRef = doc(db, 'users', user.uid);
  const existing = await getDoc(userRef);

  if (!existing.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email ?? '',
      displayName: user.displayName ?? user.email ?? 'Miembro Titans',
      photoURL: user.photoURL ?? '',
      status: isMaster ? 'approved' : 'pending',
      role: isMaster ? 'admin' : 'member',
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    });
    return;
  }

  if (isMaster) {
    await updateDoc(userRef, {
      displayName: user.displayName ?? user.email ?? 'Administrador Titans',
      photoURL: user.photoURL ?? '',
      status: 'approved',
      role: 'admin',
      lastLoginAt: serverTimestamp(),
    });
  } else {
    // Regla Firestore: el usuario solo puede actualizar displayName, photoURL y lastLoginAt
    await updateDoc(userRef, {
      displayName: user.displayName ?? user.email ?? 'Miembro Titans',
      photoURL: user.photoURL ?? '',
      lastLoginAt: serverTimestamp(),
    });
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setLoading(false);
      return;
    }

    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      setFirebaseUser(user);

      if (!user) {
        setProfile(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        await syncUserProfile(user);
      } catch (err) {
        console.error('Error sincronizando perfil de usuario:', err);
        setAuthError(
          'No se pudo sincronizar tu perfil en Firestore. Verifica las reglas de seguridad o la conexión.'
        );
      }

      const userRef = doc(db!, 'users', user.uid);
      unsubscribeProfile = onSnapshot(
        userRef,
        (snap) => {
          if (snap.exists()) {
            setProfile(snap.data() as AppUser);
          } else {
            const isMaster = (user.email ?? '').toLowerCase() === MASTER_ADMIN_EMAIL;
            setProfile({
              uid: user.uid,
              email: user.email ?? '',
              displayName: user.displayName ?? '',
              photoURL: user.photoURL ?? '',
              status: isMaster ? 'approved' : 'pending',
              role: isMaster ? 'admin' : 'member',
            });
          }
          setLoading(false);
        },
        (err) => {
          console.error('Error escuchando documento de usuario:', err);
          setAuthError('Error al validar el estado de tu cuenta.');
          setLoading(false);
        }
      );
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!auth) {
      setAuthError('Firebase no está configurado todavía en el archivo .env.');
      return;
    }
    setAuthError(null);
    try {
      await setPersistence(auth, browserLocalPersistence);
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        return;
      }
      console.error('Error en inicio de sesión con Google:', err);
      setAuthError(
        'No se pudo iniciar sesión con Google. Intenta nuevamente y permite ventanas emergentes.'
      );
    }
  }, []);

  const logout = useCallback(async () => {
    if (!auth) return;
    setAuthError(null);
    await signOut(auth);
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const emailLower = (firebaseUser?.email ?? profile?.email ?? '').toLowerCase();
  const isAdmin =
    emailLower === MASTER_ADMIN_EMAIL &&
    (firebaseUser?.emailVerified ?? true);
  const isApproved = isAdmin || profile?.status === 'approved';

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        loading,
        authError,
        isAdmin,
        isApproved,
        signInWithGoogle,
        logout,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
}
