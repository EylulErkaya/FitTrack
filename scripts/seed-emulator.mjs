// Yerel Firebase emülatörüne örnek test hesabı ve föydeki (Adım 41.2)
// üç örnek aktiviteyi yükler. Gerçek Firebase projesine dokunmaz.
//
// Kullanım:
//   1) npm run emulators          (ayrı bir terminalde açık kalsın)
//   2) npm run seed:emulator
//   3) .env.local içine EXPO_PUBLIC_USE_EMULATOR=1 ve
//      EXPO_PUBLIC_FIREBASE_PROJECT_ID=demo-fittrack yazıp
//      npx expo start --web --clear
//
// Test hesabı (yalnızca emülatörde vardır):
//   e-posta: demo@fittrack.test
//   şifre:   demo-fittrack-123

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  setDoc,
  addDoc,
  collection,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';

const EMAIL = 'demo@fittrack.test';
const PASSWORD = 'demo-fittrack-123';
const NAME = 'Eylül';

const app = initializeApp({
  apiKey: 'demo-key',
  projectId: 'demo-fittrack',
});
const auth = getAuth(app);
const db = getFirestore(app);
connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
connectFirestoreEmulator(db, '127.0.0.1', 8080);

function gun(offset) {
  const d = new Date();
  d.setDate(d.getDate() - offset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const g = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${g}`;
}

const hiz = (km, sn) => Math.round((km / (sn / 3600)) * 10) / 10;

// Kısa bir bisiklet rotası (iki segment, araya duraklama girmiş gibi)
const rota = [];
for (let i = 0; i < 12; i++) {
  rota.push({
    latitude: 41.0369 + i * 0.0009,
    longitude: 28.9850 + Math.sin(i / 2) * 0.0012,
    segment: i < 7 ? 1 : 2,
  });
}

const aktiviteler = [
  {
    type: 'Yürüyüş', steps: 3000, stepSource: 'manual',
    duration: 1800, distance: 2.1, distanceSource: 'step_estimate',
    calories: 120, speed: hiz(2.1, 1800), date: gun(0),
    goalAtSave: 8000, route: [],
  },
  {
    type: 'Koşu', steps: 2500, stepSource: 'manual',
    duration: 1200, distance: 1.75, distanceSource: 'step_estimate',
    calories: 180, speed: hiz(1.75, 1200), date: gun(1),
    goalAtSave: 8000, route: [],
  },
  {
    type: 'Bisiklet', steps: 0, stepSource: 'none',
    duration: 2400, distance: 8, distanceSource: 'manual',
    calories: 240, speed: hiz(8, 2400), date: gun(2),
    goalAtSave: 8000, route: rota,
  },
];

let user;
try {
  user = (await createUserWithEmailAndPassword(auth, EMAIL, PASSWORD)).user;
} catch (e) {
  if (e.code !== 'auth/email-already-in-use') throw e;
  user = (await signInWithEmailAndPassword(auth, EMAIL, PASSWORD)).user;
}
await updateProfile(user, { displayName: NAME });

await setDoc(doc(db, 'users', user.uid), {
  name: NAME,
  email: EMAIL,
  dailyGoal: 8000,
  reminderEnabled: true,
  reminderHour: 20,
  reminderMinute: 0,
  createdAt: serverTimestamp(),
});

const ref = collection(db, 'users', user.uid, 'activities');
if ((await getDocs(ref)).empty) {
  for (const a of aktiviteler) {
    await addDoc(ref, { ...a, createdAt: serverTimestamp() });
  }
}

const rozetler = [
  ['first_activity', 'İlk Adım'],
  ['distance_5km', 'Kaşif'],
  ['streak_3', 'İstikrar'],
];
for (const [id, name] of rozetler) {
  await setDoc(doc(db, 'users', user.uid, 'achievements', id), {
    name,
    earnedAt: serverTimestamp(),
  });
}

console.log(`Emülatör hazır: ${EMAIL} (uid ${user.uid})`);
process.exit(0);
