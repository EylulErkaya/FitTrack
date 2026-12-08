// FitTrack basitleştirilmiş hesaplama fonksiyonları.
// Föydeki örnek değerler (5.500 adım, 11,85 km, 540 kcal, 90 dk) bu fonksiyonlarla elde edilir.

export const ACTIVITY_TYPES = ['Yürüyüş', 'Koşu', 'Bisiklet'];

// Ortalama adım uzunluğu (metre). 3.000 adım -> 2,10 km
export const STEP_LENGTH_M = 0.7;

// Dakika başına tahmini kalori (kcal/dk)
export const KCAL_PER_MINUTE = {
  'Yürüyüş': 4,
  'Koşu': 10,
  'Bisiklet': 5.5,
};

// Aktivite türüne göre makul en yüksek hız (m/s). GPS sıçramalarını elemek için kullanılır.
export const MAX_SPEED_MS = {
  'Yürüyüş': 4,
  'Koşu': 9,
  'Bisiklet': 22,
};

export const DEFAULT_DAILY_STEP_GOAL = 6000;
export const MAX_ROUTE_POINTS = 200;

export const round = (value, digits = 2) => {
  const f = 10 ** digits;
  return Math.round((Number(value) || 0) * f) / f;
};

/** Adım sayısından km cinsinden mesafe */
export function distanceFromSteps(steps) {
  return round(((Number(steps) || 0) * STEP_LENGTH_M) / 1000, 2);
}

/** Süre (saniye) ve türe göre tahmini kalori */
export function estimateCalories(type, durationSec) {
  const rate = KCAL_PER_MINUTE[type] ?? 4;
  return Math.round(rate * ((Number(durationSec) || 0) / 60));
}

/** Haversine: iki koordinat arasındaki yeryüzü mesafesi (metre) */
export function haversine(a, b) {
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.asin(Math.sqrt(Math.min(1, h)));
}

/** Segmentlere ayrılmış rotanın toplam uzunluğu (metre). Segmentler birbirine bağlanmaz. */
export function routeDistanceMeters(segments) {
  let total = 0;
  for (const seg of segments || []) {
    for (let i = 1; i < seg.length; i++) total += haversine(seg[i - 1], seg[i]);
  }
  return total;
}

/**
 * Yeni bir GPS noktasının rotaya eklenip eklenmeyeceğine karar verir.
 * - Doğruluğu düşük ölçümler (accuracy > maxAccuracy) elenir.
 * - Önceki noktaya göre olağan dışı hız sıçramaları elenir.
 * Dönen değer: { accept: boolean, meters: number }
 */
export function evaluateGpsPoint(prev, next, { type = 'Yürüyüş', maxAccuracy = 30 } = {}) {
  if (next.accuracy != null && next.accuracy > maxAccuracy) return { accept: false, meters: 0 };
  if (!prev) return { accept: true, meters: 0 }; // segmentin ilk noktası (ör. duraklama sonrası)
  const meters = haversine(prev, next);
  const dt = (next.timestamp - prev.timestamp) / 1000;
  if (dt > 0 && meters / dt > (MAX_SPEED_MS[type] ?? 22)) return { accept: false, meters: 0 };
  return { accept: true, meters };
}

/** Rota noktalarını Firestore'a yazmak için sınırlı sayıya indirger (segment yapısı korunur). */
export function simplifyRoute(segments, maxPoints = MAX_ROUTE_POINTS) {
  const all = (segments || []).reduce((n, s) => n + s.length, 0);
  if (all <= maxPoints) {
    return segments.map((s, i) => s.map((p) => ({ latitude: p.latitude, longitude: p.longitude, segment: i })))
      .flat();
  }
  const step = Math.ceil(all / maxPoints);
  const out = [];
  segments.forEach((seg, si) => {
    seg.forEach((p, i) => {
      if (i % step === 0 || i === seg.length - 1) {
        out.push({ latitude: p.latitude, longitude: p.longitude, segment: si });
      }
    });
  });
  return out;
}

/** Firestore'daki düz rota listesini segmentlere geri çevirir (Polyline çizimi için). */
export function routeToSegments(route) {
  const map = new Map();
  for (const p of route || []) {
    const key = p.segment ?? 0;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push({ latitude: p.latitude, longitude: p.longitude });
  }
  return [...map.values()];
}

/** Aktivite için türetilmiş alanları (mesafe, kalori) tutarlı biçimde hesaplar. */
export function buildActivityData({ type, durationSec, steps, distanceKm, distanceSource, date }) {
  const cleanSteps = Math.max(0, Math.round(Number(steps) || 0));
  const duration = Math.max(0, Math.round(Number(durationSec) || 0));
  let distance;
  let source = distanceSource;
  if (source === 'gps' || source === 'manual') {
    distance = round(Math.max(0, Number(distanceKm) || 0), 2);
  } else if (distanceKm !== undefined && distanceKm !== null && distanceKm !== '' && cleanSteps === 0) {
    distance = round(Math.max(0, Number(distanceKm) || 0), 2);
    source = 'manual';
  } else {
    distance = distanceFromSteps(cleanSteps);
    source = 'steps';
  }
  return {
    type,
    steps: cleanSteps,
    duration,
    distance,
    distanceSource: source,
    calories: estimateCalories(type, duration),
    date: date || localDateString(),
  };
}

export function validateActivity({ type, durationSec, steps, distanceKm }) {
  if (!ACTIVITY_TYPES.includes(type)) return 'Geçerli bir aktivite türü seçin.';
  const d = Number(durationSec);
  if (!Number.isFinite(d) || d <= 0) return 'Süre 0\'dan büyük olmalıdır.';
  if (d > 24 * 3600) return 'Süre 24 saatten uzun olamaz.';
  const s = Number(steps || 0);
  if (!Number.isFinite(s) || s < 0 || s > 200000) return 'Adım sayısı 0 ile 200.000 arasında olmalıdır.';
  if (distanceKm !== undefined && distanceKm !== null && distanceKm !== '') {
    const k = Number(distanceKm);
    if (!Number.isFinite(k) || k < 0 || k > 500) return 'Mesafe 0 ile 500 km arasında olmalıdır.';
  }
  return null;
}

/** Yerel takvim günü (YYYY-MM-DD) */
export function localDateString(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return localDateString(new Date(y, m - 1, d + n));
}

export function computeTotals(activities) {
  return (activities || []).reduce(
    (t, a) => ({
      steps: t.steps + (Number(a.steps) || 0),
      distance: round(t.distance + (Number(a.distance) || 0), 2),
      calories: t.calories + (Number(a.calories) || 0),
      duration: t.duration + (Number(a.duration) || 0),
      count: t.count + 1,
    }),
    { steps: 0, distance: 0, calories: 0, duration: 0, count: 0 }
  );
}

/** Gün bazında adım toplamları: { 'YYYY-MM-DD': steps } */
export function stepsByDay(activities) {
  const map = {};
  for (const a of activities || []) {
    if (!a.date) continue;
    map[a.date] = (map[a.date] || 0) + (Number(a.steps) || 0);
  }
  return map;
}

/** Arka arkaya aktivite yapılan en uzun gün sayısı */
export function longestStreak(activities) {
  const days = [...new Set((activities || []).map((a) => a.date).filter(Boolean))].sort();
  let best = 0;
  let cur = 0;
  let prev = null;
  for (const d of days) {
    cur = prev && addDays(prev, 1) === d ? cur + 1 : 1;
    best = Math.max(best, cur);
    prev = d;
  }
  return best;
}

export function lastNDays(activities, n = 7, today = localDateString()) {
  const byDay = stepsByDay(activities);
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    out.push({ date, steps: byDay[date] || 0 });
  }
  return out;
}

// ---- Biçimlendirme ----
export const formatNumber = (n) => Math.round(Number(n) || 0).toLocaleString('tr-TR');
export const formatKm = (km) =>
  `${(Number(km) || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} km`;
export const formatMinutes = (sec) => `${Math.round((Number(sec) || 0) / 60)} dk`;

export function formatClock(ms) {
  const total = Math.floor((ms || 0) / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function speedKmh(distanceKm, durationSec) {
  if (!durationSec) return 0;
  return round((Number(distanceKm) || 0) / (durationSec / 3600), 2);
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y}`;
}
