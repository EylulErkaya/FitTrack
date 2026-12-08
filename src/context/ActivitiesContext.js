import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { subscribeActivities } from '../services/activities';
import { subscribeAchievements } from '../services/badges';

const ActivitiesContext = createContext(null);

/**
 * Tek bir onSnapshot aboneliği tüm ekranlara (Dashboard, Geçmiş, Rozetler) veri sağlar.
 * UID değiştiğinde veya oturum kapandığında eski abonelik useEffect temizleme fonksiyonu ile kapatılır.
 */
export function ActivitiesProvider({ children }) {
  const { uid } = useAuth();
  const [activities, setActivities] = useState([]);
  const [achievements, setAchievements] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setActivities([]);
    setAchievements({});
    if (!uid) return undefined;
    setLoading(true);
    const stopActivities = subscribeActivities(
      uid,
      (list) => {
        setActivities(list);
        setLoading(false);
        setError(null);
      },
      (e) => {
        setError(e);
        setLoading(false);
      }
    );
    const stopAchievements = subscribeAchievements(uid, setAchievements);
    return () => {
      stopActivities();
      stopAchievements();
    };
  }, [uid]);

  return (
    <ActivitiesContext.Provider value={{ activities, achievements, loading, error }}>
      {children}
    </ActivitiesContext.Provider>
  );
}

export function useActivities() {
  const ctx = useContext(ActivitiesContext);
  if (!ctx) throw new Error('useActivities, ActivitiesProvider içinde kullanılmalıdır.');
  return ctx;
}
