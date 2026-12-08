import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { DEFAULT_DAILY_STEP_GOAL } from '../utils/calculations';
import { cancelDailyReminder, syncReminderWithPrefs } from '../services/notifications';

const AuthContext = createContext(null);

export const DEFAULT_PROFILE = {
  displayName: '',
  dailyStepGoal: DEFAULT_DAILY_STEP_GOAL,
  reminderEnabled: false,
  reminderHour: 18,
  reminderMinute: 0,
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [initializing, setInitializing] = useState(true);

  // Oturum değişikliklerini dinle
  useEffect(() => {
    const stop = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) setProfile(null);
      setInitializing(false);
    });
    return stop;
  }, []);

  // users/{uid} profil dokümanını gerçek zamanlı dinle
  useEffect(() => {
    if (!user) return undefined;
    const stop = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        const data = snap.exists() ? { ...DEFAULT_PROFILE, ...snap.data() } : { ...DEFAULT_PROFILE };
        setProfile(data);
      },
      (error) => console.log('profile listener', error.code)
    );
    return stop;
  }, [user]);

  // Başka cihazda oturum açıldığında: izin varsa hatırlatıcıyı yeniden planla
  useEffect(() => {
    if (profile) syncReminderWithPrefs(profile).catch(() => {});
  }, [profile?.reminderEnabled, profile?.reminderHour, profile?.reminderMinute]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo(
    () => ({
      user,
      uid: user?.uid ?? null,
      profile,
      initializing,
      async register(email, password, displayName) {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        // Şifre Firestore'a yazılmaz; yalnızca profil bilgileri.
        await setDoc(doc(db, 'users', cred.user.uid), {
          ...DEFAULT_PROFILE,
          displayName: displayName.trim(),
          email: cred.user.email,
          createdAt: serverTimestamp(),
        });
        return cred.user;
      },
      login(email, password) {
        return signInWithEmailAndPassword(auth, email.trim(), password);
      },
      resetPassword(email) {
        return sendPasswordResetEmail(auth, email.trim());
      },
      async logout() {
        await cancelDailyReminder().catch(() => {});
        await signOut(auth);
      },
      updateProfile(patch) {
        return setDoc(doc(db, 'users', user.uid), { ...patch, updatedAt: serverTimestamp() }, { merge: true });
      },
    }),
    [user, profile, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth, AuthProvider içinde kullanılmalıdır.');
  return ctx;
}

export function authErrorMessage(error) {
  const map = {
    'auth/invalid-email': 'Geçersiz e-posta adresi.',
    'auth/email-already-in-use': 'Bu e-posta adresi zaten kayıtlı.',
    'auth/weak-password': 'Şifre en az 6 karakter olmalıdır.',
    'auth/invalid-credential': 'E-posta veya şifre hatalı.',
    'auth/user-not-found': 'Bu e-posta ile kayıtlı kullanıcı bulunamadı.',
    'auth/wrong-password': 'E-posta veya şifre hatalı.',
    'auth/too-many-requests': 'Çok fazla deneme yapıldı. Lütfen daha sonra tekrar deneyin.',
    'auth/network-request-failed': 'İnternet bağlantısı yok.',
  };
  return map[error?.code] || error?.message || 'Bir hata oluştu.';
}
