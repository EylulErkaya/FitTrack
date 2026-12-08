// Föydeki hesaplama ve rozet kurallarının birim testleri: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  adimMesafesi,
  haversine,
  hizHesapla,
  kaloriHesapla,
  sureFormatla,
  toplamHesapla,
} from '../utils/calculations.js';
import { enUzunSeri, kazanilabilirRozetler } from '../constants/badges.js';

const ornekler = [
  { type: 'Yürüyüş', duration: 1800, steps: 3000, distance: adimMesafesi(3000), date: '2026-12-08', goalAtSave: 8000 },
  { type: 'Koşu', duration: 1200, steps: 2500, distance: adimMesafesi(2500), date: '2026-12-08', goalAtSave: 8000 },
  { type: 'Bisiklet', duration: 2400, steps: 0, distance: 8, date: '2026-12-08', goalAtSave: 8000 },
].map(a => ({ ...a, calories: kaloriHesapla(a.type, a.duration) }));

test('41.2: örnek aktiviteler föydeki değerleri verir', () => {
  assert.equal(Number(ornekler[0].distance.toFixed(2)), 2.1);
  assert.equal(Number(ornekler[1].distance.toFixed(2)), 1.75);
  assert.deepEqual(ornekler.map(a => a.calories), [120, 180, 240]);
  const t = toplamHesapla(ornekler);
  assert.equal(t.steps, 5500);
  assert.equal(Number(t.distance.toFixed(2)), 11.85);
  assert.equal(t.calories, 540);
  assert.equal(t.duration / 60, 90);
});

test('41.4: üç örnek aktivite en az İlk Adım ve Kaşif rozetini verir', () => {
  const ids = kazanilabilirRozetler(ornekler).map(b => b.id);
  assert.ok(ids.includes('first_activity'));
  assert.ok(ids.includes('distance_5km'));
  assert.ok(!ids.includes('daily_goal')); // 5.500 < 8.000
});

test('Hedef Avcısı goalAtSave ile değerlendirilir', () => {
  const ids = kazanilabilirRozetler(
    ornekler.map(a => ({ ...a, goalAtSave: 5000 }))
  ).map(b => b.id);
  assert.ok(ids.includes('daily_goal'));
});

test('seri hesabı', () => {
  const g = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05'];
  assert.equal(enUzunSeri(g.map(date => ({ date }))), 3);
});

test('haversine, hız ve süre biçimi', () => {
  const d = haversine({ latitude: 41, longitude: 29 }, { latitude: 41.001, longitude: 29 });
  assert.ok(d > 110 && d < 112);
  assert.equal(hizHesapla(2.45, 1800), 4.9);
  assert.equal(hizHesapla(1, 0), 0);
  assert.equal(sureFormatla(3725), '01:02:05');
});
