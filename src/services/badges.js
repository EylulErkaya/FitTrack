import { collection, doc, onSnapshot, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { computeTotals, longestStreak, stepsByDay } from '../utils/calculations';

// Sabit doküman kimlikleri, aynı rozetin tekrar verilmesini önler.
export const BADGES = [
  {
    id: 'first_activity',
    title: 'İlk Adım',
    description: 'İlk aktiviteni kaydettin.',
    icon: '👟',
    check: ({ totals }) => totals.count >= 1,
  },
  {
    id: 'daily_goal',
    title: 'Hedef Avcısı',
    description: 'Bir günlük adım hedefini tamamladın.',
    icon: '🎯',
    check: ({ byDay, goal }) => Object.values(byDay).some((s) => s >= goal),
  },
  {
    id: 'distance_5km',
    title: 'Kaşif',
    description: 'Toplam mesafen 5 km\'ye ulaştı.',
    icon: '🧭',
    check: ({ totals }) => totals.distance >= 5,
  },
  {
    id: 'active_week',
    title: 'Aktif Hafta',
    description: 'Arka arkaya 7 farklı gün aktivite yaptın.',
    icon: '📅',
    check: ({ streak }) => streak >= 7,
  },
  {
    id: 'marathon',
    title: 'Maraton Yolcusu',
    description: 'Toplam mesafen 42,195 km\'ye ulaştı.',
    icon: '🏅',
    check: ({ totals }) => totals.distance >= 42.195,
  },
];

export function evaluateBadges(activities, goal) {
  const ctx = {
    totals: computeTotals(activities),
    byDay: stepsByDay(activities),
    streak: longestStreak(activities),
    goal,
  };
  return BADGES.filter((b) => b.check(ctx)).map((b) => b.id);
}

/**
 * Kazanılan rozetleri transaction ile yazar: doküman varsa dokunmaz, yoksa oluşturur.
 * Yalnızca yeni oluşturulan rozetleri döndürür (bildirim için).
 */
export async function awardBadges(uid, activities, goal) {
  const earnedIds = evaluateBadges(activities, goal);
  const created = [];
  for (const id of earnedIds) {
    const ref = doc(db, 'users', uid, 'achievements', id);
    const isNew = await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (snap.exists()) return false;
      tx.set(ref, { badgeId: id, earnedAt: serverTimestamp() });
      return true;
    });
    if (isNew) created.push(BADGES.find((b) => b.id === id));
  }
  return created;
}

export function subscribeAchievements(uid, onData) {
  return onSnapshot(
    collection(db, 'users', uid, 'achievements'),
    (snap) => onData(Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]))),
    (error) => console.log('achievements listener', error.code)
  );
}
