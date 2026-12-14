import { Platform } from 'react-native';

import {
  initializeApp,
  getApp,
  getApps,
} from 'firebase/app';

import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  connectAuthEmulator,
} from 'firebase/auth';

import {
  getFirestore,
  connectFirestoreEmulator,
} from 'firebase/firestore';

import AsyncStorage from
  '@react-native-async-storage/async-storage';

// Değerler .env dosyasından okunur (bkz. .env.example).
// .env yoksa örnek değerleri kendi Firebase projenizden aldığınız
// yapılandırma bilgileriyle değiştiriniz.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "KENDI_API_KEY_DEGERINIZ",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "KENDI_AUTH_DOMAIN_DEGERINIZ",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "KENDI_PROJECT_ID_DEGERINIZ",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "KENDI_STORAGE_BUCKET_DEGERINIZ",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "KENDI_SENDER_ID_DEGERINIZ",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "KENDI_APP_ID_DEGERINIZ",
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

let auth;

// Web önizlemesinde React Native kalıcılığı yoktur; tarayıcı kendi
// kalıcılığını (IndexedDB) kullanır. Mobilde föydeki yapı geçerlidir.
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else try {
  auth = initializeAuth(app, {
    persistence:
      getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app);
  } else {
    throw error;
  }
}

const db = getFirestore(app);

// İsteğe bağlı: EXPO_PUBLIC_USE_EMULATOR=1 verilirse uygulama gerçek
// proje yerine bilgisayardaki Firebase emülatörlerine bağlanır
// (npm run emulators). Ekran görüntüsü ve deneme için kullanılır.
if (process.env.EXPO_PUBLIC_USE_EMULATOR === '1') {
  const host = process.env.EXPO_PUBLIC_EMULATOR_HOST || '127.0.0.1';
  connectAuthEmulator(auth, `http://${host}:9099`, {
    disableWarnings: true,
  });
  connectFirestoreEmulator(db, host, 8080);
}

export { auth, db };
