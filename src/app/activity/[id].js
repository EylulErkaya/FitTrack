import React, { useMemo, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useActivities } from '../../context/ActivitiesContext';
import { deleteActivity, updateActivity } from '../../services/activities';
import { processProgress } from '../../services/progress';
import ActivityForm from '../../components/ActivityForm';
import RouteMap from '../../components/RouteMap';
import { Body, Button, Card, Heading, Screen } from '../../components/ui';
import { colors } from '../../theme';
import { formatDate, formatKm, formatMinutes, formatNumber, routeToSegments, speedKmh } from '../../utils/calculations';

export default function ActivityDetailScreen() {
  const { id } = useLocalSearchParams();
  const { uid, profile } = useAuth();
  const { activities } = useActivities();
  const activity = activities.find((a) => a.id === id);
  const [deleting, setDeleting] = useState(false);
  const segments = useMemo(() => routeToSegments(activity?.route), [activity?.route]);

  if (!activity) {
    return (
      <Screen>
        <Body>Aktivite bulunamadı veya silindi.</Body>
        <Button title="Geri dön" onPress={() => router.back()} />
      </Screen>
    );
  }

  async function save(input) {
    // Türetilmiş alanlar (mesafe, kalori) tutarlı biçimde yeniden hesaplanıp kaydedilir.
    await updateActivity(uid, id, input);
    await processProgress(uid, profile?.dailyStepGoal || 6000, activities);
    router.back();
  }

  async function doDelete() {
    setDeleting(true);
    try {
      await deleteActivity(uid, id);
      router.back();
    } finally {
      setDeleting(false);
    }
  }

  function confirmDelete() {
    const msg = 'Bu aktivite kalıcı olarak silinecek. Kazanılan rozetler korunur.';
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(msg)) doDelete();
      return;
    }
    Alert.alert('Aktiviteyi sil', msg, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: doDelete },
    ]);
  }

  return (
    <Screen>
      <Card color={colors.lavender}>
        <Heading style={{ marginTop: 0 }}>
          {activity.type} · {formatDate(activity.date)}
        </Heading>
        <Body>
          {formatNumber(activity.steps)} adım · {formatKm(activity.distance)} · {formatMinutes(activity.duration)}
        </Body>
        <Body>
          {formatNumber(activity.calories)} kcal · ort. {speedKmh(activity.distance, activity.duration).toLocaleString('tr-TR')} km/sa
        </Body>
      </Card>
      {segments.length ? <RouteMap segments={segments} /> : null}

      <Heading>Düzenle</Heading>
      <ActivityForm key={[activity.type, activity.steps, activity.duration, activity.distance, activity.date].join('|')} initial={activity} submitLabel="Değişiklikleri kaydet" onSubmit={save} />
      <Button title="Aktiviteyi sil" variant="danger" onPress={confirmDelete} loading={deleting} />
    </Screen>
  );
}
