import React from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useActivities } from '../../context/ActivitiesContext';
import { createActivity } from '../../services/activities';
import { processProgress } from '../../services/progress';
import ActivityForm from '../../components/ActivityForm';
import { Body, Screen } from '../../components/ui';

export default function NewActivityScreen() {
  const { uid, profile } = useAuth();
  const { activities } = useActivities();

  async function submit(input) {
    await createActivity(uid, input, { source: 'manual' });
    const { goalReached, newBadges } = await processProgress(uid, profile?.dailyStepGoal || 6000, activities);
    const extras = [
      goalReached ? 'Günlük hedefini tamamladın! 🎯' : null,
      ...newBadges.map((b) => `Yeni rozet: ${b.title} ${b.icon}`),
    ].filter(Boolean);
    if (extras.length) Alert.alert('Tebrikler!', extras.join('\n'));
    router.back();
  }

  return (
    <Screen>
      <Body muted>GPS veya adım sayar kullanılamadığında aktiviteyi buradan manuel ekleyebilirsiniz.</Body>
      <ActivityForm submitLabel="Kaydet" onSubmit={submit} />
    </Screen>
  );
}
