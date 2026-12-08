import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildActivityData,
  computeTotals,
  evaluateGpsPoint,
  haversine,
  longestStreak,
  routeDistanceMeters,
  routeToSegments,
  simplifyRoute,
  validateActivity,
} from '../src/utils/calculations.js';

test('föydeki örnek aktiviteler Dashboard değerlerini verir', () => {
  const list = [
    buildActivityData({ type: 'Yürüyüş', durationSec: 30 * 60, steps: 3000, date: '2026-12-08' }),
    buildActivityData({ type: 'Koşu', durationSec: 20 * 60, steps: 2500, date: '2026-12-08' }),
    buildActivityData({ type: 'Bisiklet', durationSec: 40 * 60, steps: 0, distanceKm: 8, distanceSource: 'manual', date: '2026-12-08' }),
  ];
  assert.equal(list[0].distance, 2.1);
  assert.equal(list[0].calories, 120);
  assert.equal(list[1].distance, 1.75);
  assert.equal(list[2].distanceSource, 'manual');
  const t = computeTotals(list);
  assert.equal(t.steps, 5500);
  assert.equal(t.distance, 11.85);
  assert.equal(t.calories, 540);
  assert.equal(t.duration / 60, 90);
});

test('haversine metre döndürür', () => {
  const a = { latitude: 41.0, longitude: 29.0 };
  const b = { latitude: 41.001, longitude: 29.0 };
  const d = haversine(a, b);
  assert.ok(d > 110 && d < 112, `d=${d}`);
});

test('segmentler birbirine bağlanmaz', () => {
  const s1 = [{ latitude: 41, longitude: 29 }, { latitude: 41.001, longitude: 29 }];
  const s2 = [{ latitude: 42, longitude: 29 }, { latitude: 42.001, longitude: 29 }];
  const total = routeDistanceMeters([s1, s2]);
  assert.ok(total < 250, 'segmentler arası mesafe eklenmemeli');
  const flat = simplifyRoute([s1, s2]);
  assert.equal(routeToSegments(flat).length, 2);
});

test('GPS filtreleri: düşük doğruluk ve hız sıçraması elenir', () => {
  const p = { latitude: 41, longitude: 29, accuracy: 5, timestamp: 0 };
  assert.equal(evaluateGpsPoint(null, { ...p, accuracy: 80 }).accept, false);
  const jump = { latitude: 41.01, longitude: 29, accuracy: 5, timestamp: 1000 }; // ~1.1 km / 1 s
  assert.equal(evaluateGpsPoint(p, jump, { type: 'Yürüyüş' }).accept, false);
  const ok = { latitude: 41.00001, longitude: 29, accuracy: 5, timestamp: 2000 };
  assert.equal(evaluateGpsPoint(p, ok).accept, true);
});

test('seri: arka arkaya 7 gün', () => {
  const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07'];
  assert.equal(longestStreak(days.map((date) => ({ date }))), 7);
  assert.equal(longestStreak([{ date: '2026-12-01' }, { date: '2026-12-03' }]), 1);
});

test('doğrulama', () => {
  assert.ok(validateActivity({ type: 'Yüzme', durationSec: 60 }));
  assert.ok(validateActivity({ type: 'Koşu', durationSec: 0 }));
  assert.equal(validateActivity({ type: 'Koşu', durationSec: 60, steps: 10 }), null);
});
