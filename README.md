# FitTrack – Fiziksel Aktivite Takip Uygulaması

Mobil Programlama laboratuvar föyüne göre geliştirilmiş bir **React Native – Expo** (JavaScript) uygulaması.
Kullanıcılar hesap oluşturur, yürüyüş / koşu / bisiklet aktivitelerini kronometre, GPS ve adım sayar ile kaydeder,
günlük hedef belirler, rozet kazanır ve günlük hatırlatma bildirimleri alır. Veriler **Firebase Authentication** ve
**Cloud Firestore** üzerinde kullanıcıya özel saklanır.

**Web sürümü (GitHub Pages):** https://eylulerkaya.github.io/FitTrack/  
Web sürümünde giriş, aktivite kaydı, geçmiş, istatistik, rozet ve profil ekranları çalışır; GPS, adım sayar,
sensörler ve bildirimler yalnızca telefonda (Expo Go) çalışır.

## Kullanılan teknolojiler

| Kütüphane | Kullanım amacı |
| --- | --- |
| expo-router | Sayfalar arası geçiş |
| firebase | Authentication ve Cloud Firestore (JavaScript SDK) |
| @react-native-async-storage/async-storage | Oturum kalıcılığı |
| expo-location | GPS ve konum takibi |
| react-native-maps | Harita ve rota çizimi |
| expo-sensors | Pedometer, Accelerometer, Gyroscope |
| expo-notifications | Yerel bildirimler |
| expo-haptics | Dokunsal geri bildirim |
| expo-font, @expo-google-fonts | Marck Script (başlık) ve Andika (gövde) |
| react-native-svg | Hedef göstergesi, istatistik ve sensör grafikleri |
| @expo/vector-icons | Arayüz ikonları |

## Özellikler

- **Kullanıcı yönetimi:** kayıt, giriş, çıkış, şifre sıfırlama, oturum kalıcılığı
- **Dashboard:** dairesel günlük adım hedefi göstergesi, mesafe, süre, tahmini kalori, rozet özeti
- **Aktivite takibi:** başlat / duraklat / devam et / bitir, kronometre, manuel kayıt
- **GPS:** ön planda sürekli konum takibi, Haversine ile mesafe, ortalama hız; doğruluğu 25 m'den kötü ölçümler,
  3 m'den küçük oynamalar ve aktivite türüne göre aşırı hızlar filtrelenir
- **Harita:** canlı rota, başlangıç ve son konum; duraklatma sonrası yeni segment başlar ve segmentler birleştirilmez
- **Sensörler:** Pedometer (desteklenmezse manuel adım girişi), Accelerometer ve Gyroscope için X/Y/Z grafikleri
- **Aktivite geçmişi:** türe göre filtreleme, rota görüntüleme, düzenleme (kaynağa göre yeniden hesaplama), silme
- **İstatistikler:** günlük, haftalık ve son 30 gün grafikleri, aktivite dağılımı
- **Rozetler:** İlk Adım, Hedef Avcısı, Kaşif, İstikrar, Aktif Hafta, Maraton Yolcusu; Firestore transaction ile tekil kayıt
- **Bildirimler:** test bildirimi, günlük hatırlatma, hedef ve rozet bildirimleri (yalnızca yerel bildirim)
- **Profil:** ad, günlük hedef, bildirim tercihleri

### Geliştirilen ek özellikler (Adım 42)

1. **Aktivite paylaşma (Görev 2):** Geçmiş ekranındaki *Paylaş* butonu React Native `Share` API ile aktivite özetini
   (tür, tarih, adım, süre, mesafe, hız, kalori) diğer uygulamalara gönderir. GPS koordinatları gizlilik nedeniyle
   paylaşım metnine eklenmez. Değişen dosya: `app/(main)/gecmis.js`. Ek paket gerekmez.
2. **Kişisel rekorlar (Görev 3):** `app/(main)/rekorlar.js` ekranı en uzun süreli aktiviteyi, en uzun mesafeyi,
   en yüksek günlük adımı ve en uzun aktivite serisini gösterir. Dashboard'daki *Kişisel Rekorlarım* butonuyla açılır;
   alt menüde gizlidir (`tabBarItemStyle: { display: 'none' }`). Seri hesabı için `constants/badges.js` içindeki `enUzunSeri()` dışa aktarıldı.
   Yeni Firestore alanı eklenmedi.

## Ekran görüntüleri

Görüntüler web önizlemesinde (375×812 telefon boyutu) yerel Firebase emülatörüne yüklenen örnek verilerle
(föy Adım 41.2: Yürüyüş 30 dk / 3.000 adım, Koşu 20 dk / 2.500 adım, Bisiklet 40 dk / 8 km) alınmıştır.

| Giriş | Kayıt | Ana sayfa |
| :---: | :---: | :---: |
| <img src="docs/screenshots/01-giris.jpg" width="230"> | <img src="docs/screenshots/02-kayit.jpg" width="230"> | <img src="docs/screenshots/03-ana-sayfa.png" width="230"> |

| Aktivite | Geçmiş | Geçmiş – rota |
| :---: | :---: | :---: |
| <img src="docs/screenshots/04-aktivite.png" width="230"> | <img src="docs/screenshots/05-gecmis.png" width="230"> | <img src="docs/screenshots/06-gecmis-rota.png" width="230"> |

| İstatistikler | Sensörler | Rozetler |
| :---: | :---: | :---: |
| <img src="docs/screenshots/07-istatistik.png" width="230"> | <img src="docs/screenshots/08-sensorler.png" width="230"> | <img src="docs/screenshots/09-rozetler.png" width="230"> |

| Profil | Kişisel rekorlar (ek özellik) |
| :---: | :---: |
| <img src="docs/screenshots/10-profil.png" width="230"> | <img src="docs/screenshots/11-rekorlar.png" width="230"> |

Web önizlemesinde harita yerine rota SVG ile çizilir (`components/RotaHaritasi.web.js`); sensör ve GPS
değerleri yalnızca gerçek cihazda dolar.

## Proje yapısı

```
app/
  _layout.js, index.js
  (auth)/   _layout.js, giris.js, kayit.js
  (main)/   _layout.js, dashboard.js, aktivite.js, gecmis.js, istatistik.js,
            sensorler.js, rozetler.js, profil.js, rekorlar.js (ek özellik)
components/ UI.js, HedefGostergesi.js, RotaHaritasi.js (+ .web.js önizleme)
config/     firebase.js
constants/  theme.js, badges.js
context/    AuthContext.js
hooks/      useFitTrack.js, useWorkout.js
services/   firestoreService.js, notificationService.js
utils/      calculations.js
tests/      hesaplama ve rozet birim testleri
scripts/    seed-emulator.mjs (emülatöre örnek veri)
docs/       screenshots/
firestore.rules
```

## Firestore veri modeli

```
users/{uid}                  name, email, dailyGoal, reminderEnabled, reminderHour, reminderMinute, createdAt
  activities/{activityId}    type, steps, stepSource, duration, distance, distanceSource,
                             calories, speed, date, goalAtSave, route[{latitude, longitude, segment}], createdAt
  achievements/{badgeId}     name, earnedAt
```

## Kurulum

```bash
npm install
```

### Firebase bağlantısı

1. [Firebase Console](https://console.firebase.google.com)'da **FitTrack** adlı bir proje oluşturun.
2. Projeye bir **Web uygulaması** ekleyin (takma ad: *FitTrack Mobile*) ve `firebaseConfig` değerlerini kopyalayın.
3. **Build → Authentication → Sign-in method** bölümünden **Email/Password** sağlayıcısını etkinleştirin.
4. **Build → Firestore Database** ile Avrupa bölgesinde, *Production mode*'da bir veritabanı oluşturun.
5. `.env.example` dosyasını `.env` olarak kopyalayıp değerleri girin (veya `config/firebase.js` içindeki örnek
   değerleri değiştirin). `.env` dosyası GitHub'a gönderilmez.

### Güvenlik kuralları

`firestore.rules` içeriğini **Firestore Database → Rules** sekmesine yapıştırıp **Publish** edin. Kurallar her
kullanıcının yalnızca kendi `users/{uid}` profilini, aktivitelerini ve rozetlerini okuyup yazabilmesini sağlar;
rozetler yalnızca oluşturulabilir (güncellenemez/silinemez). Kuralları asla `allow read, write: if true;` yapmayın.

### Çalıştırma

```bash
npx expo-doctor
npx expo start --go --clear
```

Telefon ile bilgisayar aynı ağda değilse `npx expo start --go --tunnel`, paket sürümü uyumsuzluğunda
`npx expo install --fix` kullanılabilir. Hesaplama ve rozet testleri için: `npm test`.

### GitHub Pages'e yayınlama

```bash
npm run build:web     # dist/ klasörüne /FitTrack alt yoluyla derler (.env değerleriyle)
npm run deploy:web    # dist/ içeriğini gh-pages dalına gönderir
```

Site `gh-pages` dalından yayınlanır (Settings → Pages → Branch: gh-pages / root).

### Yerel emülatörle deneme (isteğe bağlı)

Gerçek Firebase projesine dokunmadan denemek için (Java 11+ gerekir):

```bash
npm run emulators          # Auth :9099, Firestore :8080 (ayrı terminalde açık kalsın)
npm run seed:emulator      # demo@fittrack.test hesabı ve 3 örnek aktivite
```

Ardından `.env.local` dosyasına `EXPO_PUBLIC_USE_EMULATOR=1` ve
`EXPO_PUBLIC_FIREBASE_PROJECT_ID=demo-fittrack` yazıp `npx expo start --web --clear` ile açın
(test şifresi `scripts/seed-emulator.mjs` içinde). `.env.local` GitHub'a gönderilmez.

## Expo Go sınırlamaları

- Android Expo Go, Pedometer için gereken `ACTIVITY_RECOGNITION` iznini içermez; bu durumda adım sayısı aktivite
  bitince manuel girilir. Gerçek adım sayar için Development Build gerekir.
- GPS takibi yalnızca uygulama ön plandayken yapılır; uygulama arka plana geçince aktivite duraklatılır.
- Yalnızca yerel bildirimler kullanılır; uzak push bildirimleri kapsam dışıdır.
- Rozetler istemci tarafında hesaplanır (eğitim amaçlı); gerçek bir ödül sisteminde sunucu doğrulaması gerekir.
