import React, { useState } from 'react';
import { View } from 'react-native';
import { Body, Button, Card, Chips, ErrorText, Input } from './ui';
import { colors } from '../theme';
import {
  ACTIVITY_TYPES,
  buildActivityData,
  formatKm,
  localDateString,
  validateActivity,
} from '../utils/calculations';

const toNumber = (s) => Number(String(s).replace(',', '.'));

/**
 * Manuel aktivite giriş / düzenleme formu.
 * Mesafe boş bırakılırsa adım sayısından hesaplanır; girilirse "manuel" kabul edilir.
 * GPS ile ölçülmüş bir aktivitede mesafe korunur.
 */
export default function ActivityForm({ initial, submitLabel, onSubmit }) {
  const isGps = initial?.distanceSource === 'gps';
  const [type, setType] = useState(initial?.type || ACTIVITY_TYPES[0]);
  const [minutes, setMinutes] = useState(initial ? String(Math.round(initial.duration / 60)) : '');
  const [steps, setSteps] = useState(initial ? String(initial.steps) : '');
  const [distance, setDistance] = useState(
    initial && initial.distanceSource !== 'steps' ? String(initial.distance).replace('.', ',') : ''
  );
  const [date, setDate] = useState(initial?.date || localDateString());
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const input = {
    type,
    durationSec: toNumber(minutes) * 60,
    steps: steps === '' ? 0 : toNumber(steps),
    distanceKm: distance === '' ? undefined : toNumber(distance),
    distanceSource: isGps ? 'gps' : distance === '' ? 'steps' : 'manual',
    date,
  };
  const preview = buildActivityData(input);

  async function submit() {
    const msg = validateActivity(input) || (!/^\d{4}-\d{2}-\d{2}$/.test(date) ? 'Tarih YYYY-AA-GG biçiminde olmalıdır.' : null);
    if (msg) return setError(msg);
    setError(null);
    setSaving(true);
    try {
      await onSubmit(input);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={{ gap: 14 }}>
      <Body style={{ fontWeight: 'bold' }}>Aktivite türü</Body>
      <Chips options={ACTIVITY_TYPES} value={type} onChange={setType} />
      <Input label="Süre (dakika)" keyboardType="numeric" value={minutes} onChangeText={setMinutes} placeholder="30" />
      <Input label="Adım sayısı" keyboardType="numeric" value={steps} onChangeText={setSteps} placeholder="3000" />
      <Input
        label={isGps ? 'Mesafe (km, GPS ile ölçüldü)' : 'Mesafe (km, boş bırakılırsa adımdan hesaplanır)'}
        keyboardType="decimal-pad"
        value={distance}
        onChangeText={setDistance}
        placeholder="ör. 8"
        editable={!isGps}
      />
      <Input label="Tarih (YYYY-AA-GG)" value={date} onChangeText={setDate} autoCapitalize="none" />
      <Card color={colors.peach}>
        <Body>
          Önizleme: {formatKm(preview.distance)} ({preview.distanceSource === 'steps' ? 'hesaplanır' : preview.distanceSource === 'gps' ? 'GPS' : 'manuel'}) · {preview.calories} kcal
        </Body>
      </Card>
      <ErrorText>{error}</ErrorText>
      <Button title={submitLabel} onPress={submit} loading={saving} />
    </View>
  );
}
