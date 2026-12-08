import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import * as Location from 'expo-location';
import { Accelerometer, Gyroscope, Pedometer } from 'expo-sensors';
import { useAuth } from '../../context/AuthContext';
import { useActivities } from '../../context/ActivitiesContext';
import { createActivity } from '../../services/activities';
import { processProgress } from '../../services/progress';
import { Body, Button, Card, Chips, ErrorText, Heading, Input, Screen, StatCard, Title } from '../../components/ui';
import { SensorChart } from '../../components/Charts';
import RouteMap from '../../components/RouteMap';
import { colors } from '../../theme';
import {
  ACTIVITY_TYPES,
  distanceFromSteps,
  evaluateGpsPoint,
  formatClock,
  formatKm,
  formatNumber,
  round,
  simplifyRoute,
  speedKmh,
} from '../../utils/calculations';

const SAMPLE_LIMIT = 30; // grafik için son 30 örnek
const SENSOR_INTERVAL_MS = 200; // ~saniyede 5 örnek talebi

export default function TrackScreen() {
  const { uid, profile } = useAuth();
  const { activities } = useActivities();

  const [type, setType] = useState(ACTIVITY_TYPES[0]);
  const [status, setStatus] = useState('idle'); // idle | running | paused | finished
  const [elapsed, setElapsed] = useState(0);
  const [steps, setSteps] = useState(0);
  const [distanceM, setDistanceM] = useState(0);
  const [segments, setSegments] = useState([]);
  const [accel, setAccel] = useState([]);
  const [gyro, setGyro] = useState([]);
  const [focused, setFocused] = useState(true);
  const [caps, setCaps] = useState({ gps: false, pedometer: false, accel: false, gyro: false });
  const [notice, setNotice] = useState(null);

  // Bitiş formu
  const [manualSteps, setManualSteps] = useState('');
  const [manualKm, setManualKm] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // useRef: zamanlayıcı ve abonelik referansları (yeniden render tetiklemez)
  const startedAtRef = useRef(0);
  const accumulatedRef = useRef(0);
  const timerRef = useRef(null);
  const locationSubRef = useRef(null);
  const pedometerSubRef = useRef(null);
  const stepBaseRef = useRef(0);
  const segmentsRef = useRef([]);
  const distanceRef = useRef(0);
  const typeRef = useRef(type);
  typeRef.current = type;

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, [])
  );

  // ---- Kronometre: Date.now() farkı; duraklamalar süreye eklenmez ----
  const currentElapsed = () =>
    accumulatedRef.current + (startedAtRef.current ? Date.now() - startedAtRef.current : 0);

  function startTimer() {
    startedAtRef.current = Date.now();
    timerRef.current = setInterval(() => setElapsed(currentElapsed()), 500);
  }

  function stopTimer() {
    accumulatedRef.current = currentElapsed();
    startedAtRef.current = 0;
    clearInterval(timerRef.current);
    timerRef.current = null;
    setElapsed(accumulatedRef.current);
  }

  // ---- GPS: ön planda sürekli konum izleme ----
  function stopGps() {
    locationSubRef.current?.remove();
    locationSubRef.current = null;
  }

  // ---- Pedometer ----
  function startPedometer() {
    try {
      pedometerSubRef.current = Pedometer.watchStepCount(({ steps: s }) => {
        setSteps(stepBaseRef.current + s);
      });
    } catch {
      pedometerSubRef.current = null;
    }
  }

  function stopPedometer() {
    pedometerSubRef.current?.remove();
    pedometerSubRef.current = null;
    setSteps((s) => {
      stepBaseRef.current = s;
      return s;
    });
  }

  function stopAll() {
    clearInterval(timerRef.current);
    timerRef.current = null;
    stopGps();
    pedometerSubRef.current?.remove();
    pedometerSubRef.current = null;
  }

  // Ekrandan tamamen ayrılırken tüm dinleyiciler ve zamanlayıcı kapatılır.
  useEffect(() => stopAll, []);

  // ---- Accelerometer & Gyroscope: yalnızca aktivite sürerken ve ekran görünürken ----
  useEffect(() => {
    if (status !== 'running' || !focused) return undefined;
    const subs = [];
    if (caps.accel) {
      Accelerometer.setUpdateInterval(SENSOR_INTERVAL_MS);
      subs.push(
        Accelerometer.addListener(({ x, y, z }) => {
          const magnitude = Math.hypot(x, y, z); // A = √(x² + y² + z²), birim g
          setAccel((prev) => [...prev, magnitude].slice(-SAMPLE_LIMIT));
        })
      );
    }
    if (caps.gyro) {
      Gyroscope.setUpdateInterval(SENSOR_INTERVAL_MS);
      subs.push(
        Gyroscope.addListener(({ x, y, z }) => {
          setGyro((prev) => [...prev, Math.hypot(x, y, z)].slice(-SAMPLE_LIMIT));
        })
      );
    }
    return () => subs.forEach((s) => s.remove());
  }, [status, focused, caps.accel, caps.gyro]);

  // ---- Yaşam döngüsü: Başlat / izin → Ölç / duraklat → Bitir / temizle → Firestore / rozet ----
  async function handleStart() {
    setNotice(null);
    setError(null);
    const messages = [];

    const loc = await Location.requestForegroundPermissionsAsync().catch(() => ({ granted: false }));
    const gps = !!loc.granted;
    if (!gps) messages.push('Konum izni verilmedi; mesafeyi bitişte manuel girebilirsiniz.');

    let pedometer = false;
    try {
      pedometer = await Pedometer.isAvailableAsync();
      if (pedometer) {
        const perm = await Pedometer.requestPermissionsAsync();
        pedometer = perm.granted;
      }
    } catch {
      pedometer = false;
    }
    if (!pedometer) {
      messages.push('Adım sayar bu cihazda/Expo Go\'da kullanılamıyor; adımları bitişte manuel girebilirsiniz.');
    }

    const accelOk = await Accelerometer.isAvailableAsync().catch(() => false);
    const gyroOk = await Gyroscope.isAvailableAsync().catch(() => false);

    const nextCaps = { gps, pedometer, accel: accelOk, gyro: gyroOk };
    setCaps(nextCaps);
    setNotice(messages.join('\n') || null);

    // Sıfırla
    accumulatedRef.current = 0;
    stepBaseRef.current = 0;
    segmentsRef.current = [];
    distanceRef.current = 0;
    setElapsed(0);
    setSteps(0);
    setDistanceM(0);
    setSegments([]);
    setAccel([]);
    setGyro([]);

    setStatus('running');
    startTimer();
    if (gps) {
      segmentsRef.current = [[]];
      setSegments(segmentsRef.current);
      locationSubRef.current = null;
      try {
        locationSubRef.current = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, distanceInterval: 5 },
          onLocation
        );
      } catch {
        setNotice('Konum alınamadı. Bitişte mesafeyi manuel girebilirsiniz.');
      }
    }
    if (pedometer) startPedometer();
  }

  function onLocation({ coords, timestamp }) {
    const point = { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy, timestamp };
    const segs = segmentsRef.current;
    if (!segs.length) return;
    const seg = segs[segs.length - 1];
    const prev = seg[seg.length - 1];
    const { accept, meters } = evaluateGpsPoint(prev, point, { type: typeRef.current });
    if (!accept) return;
    seg.push(point);
    distanceRef.current += meters;
    setDistanceM(distanceRef.current);
    setSegments([...segs]);
  }

  function handlePause() {
    stopTimer();
    stopGps();
    if (caps.pedometer) stopPedometer();
    setStatus('paused');
  }

  async function handleResume() {
    setStatus('running');
    startTimer();
    if (caps.gps) {
      // Duraklama sonrası ilk nokta yeni segment başlatır; segmentler birbirine bağlanmaz.
      segmentsRef.current = [...segmentsRef.current, []];
      setSegments(segmentsRef.current);
      try {
        locationSubRef.current = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, distanceInterval: 5 },
          onLocation
        );
      } catch {
        /* konum alınamazsa yalnız süre ölçülür */
      }
    }
    if (caps.pedometer) startPedometer();
  }

  function handleFinish() {
    if (status === 'running') {
      stopTimer();
    }
    stopGps();
    if (caps.pedometer) stopPedometer();
    stopAll();
    setStatus('finished');
    setManualSteps('');
    setManualKm('');
  }

  function handleDiscard() {
    stopAll();
    setStatus('idle');
    setNotice(null);
  }

  const gpsKm = round(distanceM / 1000, 2);
  const finalSteps = caps.pedometer ? steps : Number(manualSteps || 0);
  const usingGps = caps.gps && gpsKm > 0;
  const finalKm = usingGps
    ? gpsKm
    : manualKm !== ''
      ? Number(String(manualKm).replace(',', '.'))
      : distanceFromSteps(finalSteps);

  async function handleSave() {
    const durationSec = Math.round(accumulatedRef.current / 1000);
    if (durationSec < 1) return setError('Süre çok kısa; aktivite kaydedilmedi.');
    setSaving(true);
    setError(null);
    try {
      await createActivity(
        uid,
        {
          type,
          durationSec,
          steps: finalSteps,
          distanceKm: finalKm,
          distanceSource: usingGps ? 'gps' : manualKm !== '' ? 'manual' : 'steps',
        },
        { source: 'tracker', route: usingGps ? simplifyRoute(segmentsRef.current) : [] }
      );
      const { goalReached, newBadges } = await processProgress(uid, profile?.dailyStepGoal || 6000, activities);
      const extras = [
        goalReached ? 'Günlük hedefini tamamladın! 🎯' : null,
        ...newBadges.map((b) => `Yeni rozet: ${b.title} ${b.icon}`),
      ].filter(Boolean);
      Alert.alert('Aktivite kaydedildi', extras.join('\n') || 'Harika iş!');
      setStatus('idle');
      router.push('/history');
    } catch (e) {
      // Çevrim dışıyken Firestore sunucu onayı gelmez; kullanıcı tekrar deneyebilir.
      setError(e.message || 'Kayıt başarısız oldu.');
    } finally {
      setSaving(false);
    }
  }

  const durationSec = elapsed / 1000;
  const liveKm = caps.gps ? gpsKm : distanceFromSteps(steps);

  return (
    <Screen>
      <Title>Aktivite</Title>

      {status === 'idle' ? (
        <>
          <Body>Aktivite türünü seçip başlatın. Sensör verileri buluta yazılmaz; bitişte özet kaydedilir.</Body>
          <Chips options={ACTIVITY_TYPES} value={type} onChange={setType} />
          <Button title="Başlat" onPress={handleStart} />
          <Button title="Manuel aktivite ekle" variant="ghost" onPress={() => router.push('/activity/new')} />
        </>
      ) : null}

      {notice ? (
        <Card color={colors.peach}>
          <Body>{notice}</Body>
        </Card>
      ) : null}

      {status === 'running' || status === 'paused' ? (
        <>
          <Card color={colors.lavender} style={{ alignItems: 'center' }}>
            <Body muted>{type} · {status === 'paused' ? 'Duraklatıldı' : 'Sürüyor'}</Body>
            <Title style={{ fontFamily: undefined, fontWeight: 'bold', fontSize: 48 }} accessibilityLabel="Aktif süre">
              {formatClock(elapsed)}
            </Title>
          </Card>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <StatCard value={formatKm(liveKm)} label={caps.gps ? 'GPS mesafesi' : 'Adımdan mesafe'} color={colors.blue} />
            <StatCard value={`${speedKmh(liveKm, durationSec).toLocaleString('tr-TR')}`} label="km/sa hız" color={colors.peach} />
            <StatCard value={caps.pedometer ? formatNumber(steps) : '—'} label="Adım" color={colors.rose} />
          </View>
          {caps.gps ? <RouteMap segments={segments} follow /> : null}
          {caps.accel ? <SensorChart title="İvme büyüklüğü" unit="g" samples={accel} max={3} /> : null}
          {caps.gyro ? (
            <SensorChart title="Dönme (açısal hız)" unit="rad/s" samples={gyro} max={5} color={colors.chartGyro} />
          ) : null}
          {status === 'running' ? (
            <Button title="Duraklat" variant="secondary" onPress={handlePause} />
          ) : (
            <Button title="Devam et" variant="secondary" onPress={handleResume} />
          )}
          <Button title="Bitir" variant="danger" onPress={handleFinish} />
        </>
      ) : null}

      {status === 'finished' ? (
        <>
          <Heading>Özet</Heading>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <StatCard value={formatClock(elapsed)} label="Aktif süre" color={colors.rose} />
            <StatCard value={formatKm(finalKm)} label={usingGps ? 'GPS mesafesi' : 'Mesafe'} color={colors.blue} />
            <StatCard value={`${speedKmh(finalKm, durationSec).toLocaleString('tr-TR')}`} label="km/sa ort. hız" color={colors.peach} />
          </View>
          {usingGps ? <RouteMap segments={segments.filter((s) => s.length)} /> : null}
          {caps.pedometer ? (
            <Body>Adım: {formatNumber(steps)}</Body>
          ) : (
            <Input label="Adım sayısı (manuel)" keyboardType="numeric" value={manualSteps} onChangeText={setManualSteps} />
          )}
          {!usingGps ? (
            <Input
              label="Mesafe (km, boş bırakılırsa adımdan hesaplanır)"
              keyboardType="decimal-pad"
              value={manualKm}
              onChangeText={setManualKm}
            />
          ) : null}
          <ErrorText>{error}</ErrorText>
          <Button title="Kaydet" onPress={handleSave} loading={saving} />
          <Button title="Kaydetmeden çık" variant="ghost" onPress={handleDiscard} />
        </>
      ) : null}
    </Screen>
  );
}
