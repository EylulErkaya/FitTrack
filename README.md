# FitTrack

Fiziksel aktivite takip uygulaması — **React Native, JavaScript ve Expo** (SDK 58) ile geliştirilmiştir.
Kullanıcı hesapları **Firebase Authentication**, aktiviteler ve rozetler **Cloud Firestore** üzerinde tutulur.

## Özellikler

| Konu | Uygulamadaki karşılığı |
| --- | --- |
| Authentication ve UID | E-posta/şifre ile kayıt, giriş, çıkış, şifre sıfırlama (`sendPasswordResetEmail`). Oturum `initializeAuth` + `getReactNativePersistence(AsyncStorage)` ile cihazda korunur, `onAuthStateChanged` + Context API ile ekranlara aktarılır. |
| Firestore ve CRUD | `addDoc` (yeni aktivite), `onSnapshot` (geçmiş), `updateDoc` (düzenleme), `deleteDoc` (silme), `setDoc` (profil). |
| Security Rules | `firestore.rules`: her kullanıcı yalnızca kendi `users/{uid}` verisine erişir; alan türü/aralık doğrulaması; rozetler yalnızca oluşturulabilir. |
| Gerçek zamanlı veri | Tek bir `onSnapshot` aboneliği Dashboard, Geçmiş ve Rozetler ekranını besler; UID değişince/çıkışta abonelik kapatılır. |
| Sensörler | Pedometer (adım), Accelerometer (ivme büyüklüğü `√(x²+y²+z²)`), Gyroscope (açısal hız). 200 ms örnekleme, grafikte son 30 örnek; ekran görünmüyorken dinleyiciler kapatılır. |
| GPS ve mesafe | `watchPositionAsync` ile rota, Haversine ile mesafe. Düşük doğruluk (>30 m) ve olağan dışı hız sıçramaları elenir; duraklama sonrası yeni segment başlar ve segmentler haritada birbirine bağlanmaz (`Polyline`). Firestore'a en fazla 200 rota noktası yazılır. |
| Bildirimler | `expo-notifications`: Android kanalı → izin → günlük hatırlatma (`DAILY` tetikleyici). Planlama kimliği cihazda (AsyncStorage), tercihler Firestore'da. Saat değişince ve çıkışta eski bildirim iptal edilir. Hedef/rozet bildirimleri yalnızca yeni başarıda gönderilir. |
| Rozetler | İlk Adım, Hedef Avcısı, Kaşif (≥ 5 km), Aktif Hafta (7 gün seri), Maraton Yolcusu (≥ 42,195 km). Sabit doküman kimlikleri + transaction ile tekrar ödüllendirme önlenir. |
| Arayüz | Marck Script (başlık), Andika (gövde); pastel lavanta, mavi, gül kurusu ve şeftali kartlar; WCAG AA kontrastlı butonlar; grafiklerde renk yanında sayısal değer ve ✓ işaretleri. |

### Basitleştirilmiş hesaplamalar (`src/utils/calculations.js`)

- Adımdan mesafe: `adım × 0,7 m` (3.000 adım → 2,10 km)
- Kalori: dakika başı Yürüyüş 4, Koşu 10, Bisiklet 5,5 kcal

Föydeki örnek veriler (Yürüyüş 30 dk/3.000 adım, Koşu 20 dk/2.500 adım, Bisiklet 40 dk/8 km manuel)
Dashboard'da **5.500 adım · 11,85 km · 540 kcal · 90 dk** sonucunu verir (`npm test` ile doğrulanır).

## Veri modeli

```
users/{uid}                   // displayName, email, dailyStepGoal, reminderEnabled, reminderHour, reminderMinute
  activities/{activityId}     // type, steps, duration (sn), distance (km), calories, date (YYYY-MM-DD),
                              // distanceSource ('gps' | 'steps' | 'manual'), source ('tracker' | 'manual'),
                              // route [{latitude, longitude, segment}], createdAt, updatedAt
  achievements/{badgeId}      // badgeId, earnedAt
```

## Kurulum

1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
2. [Firebase Console](https://console.firebase.google.com)'da bir proje oluşturun:
   - **Authentication → Sign-in method → E-posta/Şifre**'yi etkinleştirin.
   - **Firestore Database** oluşturun.
   - **Proje ayarları → Genel** bölümünden bir **Web uygulaması** ekleyin.
3. `.env.example` dosyasını `.env` olarak kopyalayın ve web uygulaması değerlerini girin.
4. Güvenlik kurallarını yükleyin: `firestore.rules` içeriğini **Firestore → Rules** sekmesine yapıştırıp yayınlayın
   (veya Firebase CLI ile `firebase deploy --only firestore:rules`).
5. Uygulamayı başlatın ve Expo Go ile QR kodu okutun:
   ```bash
   npx expo start
   ```

### Expo Go sınırlamaları

- Android Expo Go, Pedometer için gereken `ACTIVITY_RECOGNITION` iznini içermez; adım sayar kullanılamazsa
  aktivite bitişinde adım ve mesafe **manuel** girilebilir. Tam destek için development build:
  `npx expo run:android` veya `eas build --profile development`.
- Arka plan GPS takibi yapılmaz; konum yalnızca uygulama ön plandayken izlenir. Konum izni reddedilirse manuel mesafe seçeneği sunulur.
- Push bildirimleri kullanılmaz; yalnızca yerel bildirimler.
- Firestore'a yazma için internet gerekir; kalıcı çevrim dışı aktivite kuyruğu yoktur.

## Test senaryoları

- **Adım 30 – Firebase bağlantısı:** Yeni hesap oluşturun → *Authentication → Users*'da e-posta ve UID'yi, *Firestore → Data*'da `users/{uid}` dokümanını kontrol edin. Örnek üç aktiviteyi manuel ekleyip Dashboard değerlerini doğrulayın.
- **Adım 31 – Gerçek zamanlı veri:** Geçmiş ekranı açıkken Firebase Console'da bir aktivitenin `steps` alanını değiştirin; telefonda değer yeniden başlatmadan güncellenir. Türetilmiş alanları (mesafe, kalori) tutarlı hale getirmek için aktiviteyi uygulamadan düzenleyip kaydedin.
- **Adım 32 – Güvenlik kuralları:** İki test hesabı (A: 3 aktivite, B: 2 aktivite) oluşturun. Rules Playground'da A'nın B'nin aktivitesine, B'nin A'nınkine ve oturumsuz erişimin **reddedildiğini** doğrulayın. Kuralları asla `allow read, write: if true;` yapmayın.

## Proje yapısı

```
src/
  app/                 Expo Router ekranları
    (auth)/            login, register, forgot
    (tabs)/            index (Dashboard), track (Aktivite), history, badges, profile
    activity/          new (manuel ekleme), [id] (detay / düzenle / sil)
  components/          UI bileşenleri, grafikler, rota haritası
  config/firebase.js   Firebase başlatma
  context/             AuthContext, ActivitiesContext
  services/            activities (CRUD), badges, notifications, progress
  theme/               renkler ve yazı tipleri
  utils/calculations.js
tests/                 hesaplama birim testleri (node --test)
firestore.rules        Firestore güvenlik kuralları
```
