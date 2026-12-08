import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  getDocs,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { buildActivityData, validateActivity } from '../utils/calculations';

export const activitiesCol = (uid) => collection(db, 'users', uid, 'activities');
export const activityDoc = (uid, id) => doc(db, 'users', uid, 'activities', id);

/** Create: yeni aktivite kaydı (addDoc). Türetilmiş alanlar burada hesaplanır. */
export async function createActivity(uid, input, extra = {}) {
  const error = validateActivity(input);
  if (error) throw new Error(error);
  const data = buildActivityData(input);
  const ref = await addDoc(activitiesCol(uid), {
    ...data,
    source: extra.source || 'manual',
    route: extra.route || [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { id: ref.id, ...data };
}

/** Update: aktiviteyi düzenler; mesafe ve kalori yeniden hesaplanır (updateDoc). */
export async function updateActivity(uid, id, input) {
  const error = validateActivity(input);
  if (error) throw new Error(error);
  const data = buildActivityData(input);
  await updateDoc(activityDoc(uid, id), { ...data, updatedAt: serverTimestamp() });
  return data;
}

/** Delete: aktiviteyi siler (deleteDoc). Kazanılmış rozetler geri alınmaz. */
export function deleteActivity(uid, id) {
  return deleteDoc(activityDoc(uid, id));
}

/** Tek seferlik okuma (getDocs) */
export async function fetchActivities(uid) {
  const snap = await getDocs(activitiesCol(uid));
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }));
}

/** Gerçek zamanlı okuma (onSnapshot). Dönen fonksiyon aboneliği kapatır. */
export function subscribeActivities(uid, onData, onError) {
  const q = query(activitiesCol(uid), orderBy('date', 'desc'));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
    (error) => {
      console.log('activities listener', error.code);
      onError?.(error);
    }
  );
}
