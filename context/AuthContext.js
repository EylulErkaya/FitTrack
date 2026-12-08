import {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';

import {
  profiliGetir,
} from '../services/firestoreService';

import {
  hatirlaticiAyarla,
  hatirlaticiIptal,
} from '../services/notificationService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      currentUser => {
        setUser(currentUser);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  // Adım 39: Oturum açıldığında bildirim tercihini yükleme
  useEffect(() => {
    if (!user?.uid || loading || registering) {
      return;
    }

    let cancelled = false;

    const uid = user.uid;

    async function bildirimleriEsitle() {
      try {
        const profile = await profiliGetir(uid);

        if (
          cancelled ||
          auth.currentUser?.uid !== uid
        ) {
          return;
        }

        if (profile?.reminderEnabled) {
          await hatirlaticiAyarla(
            uid,
            profile.reminderHour ?? 18,
            profile.reminderMinute ?? 0
          );

          // İşlem sırasında oturum kapatılmışsa temizle.
          if (
            cancelled ||
            auth.currentUser?.uid !== uid
          ) {
            await hatirlaticiIptal(uid);
          }

        } else {
          await hatirlaticiIptal(uid);
        }

      } catch (error) {
        console.log(
          'Bildirim senkronizasyonu:',
          error.message
        );
      }
    }

    bildirimleriEsitle();

    return () => {
      cancelled = true;
    };

  }, [user?.uid, loading, registering]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        registering,
        setRegistering,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
