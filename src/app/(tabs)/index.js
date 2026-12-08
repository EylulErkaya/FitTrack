import React, { useMemo } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useActivities } from '../../context/ActivitiesContext';
import { Body, Button, Card, ErrorText, Heading, Loading, Screen, StatCard, Title } from '../../components/ui';
import { ProgressBar, WeeklyStepsChart } from '../../components/Charts';
import { colors } from '../../theme';
import {
  computeTotals,
  formatKm,
  formatMinutes,
  formatNumber,
  lastNDays,
  localDateString,
} from '../../utils/calculations';

export default function DashboardScreen() {
  const { profile } = useAuth();
  const { activities, loading, error } = useActivities();
  const goal = profile?.dailyStepGoal || 6000;

  // Aktiviteler gerçek zamanlı değiştiğinde değerler yeniden hesaplanır.
  const totals = useMemo(() => computeTotals(activities), [activities]);
  const today = localDateString();
  const todayTotals = useMemo(() => computeTotals(activities.filter((a) => a.date === today)), [activities, today]);
  const week = useMemo(() => lastNDays(activities, 7, today), [activities, today]);

  if (loading) return <Loading />;

  return (
    <Screen>
      <Title>Merhaba{profile?.displayName ? `, ${profile.displayName}` : ''}</Title>
      <ErrorText>{error ? 'Veriler okunamadı: ' + error.code : null}</ErrorText>

      <Card color={colors.lavender}>
        <Heading style={{ marginTop: 0 }}>Bugün</Heading>
        <Body>
          {formatNumber(todayTotals.steps)} / {formatNumber(goal)} adım · {formatKm(todayTotals.distance)}
        </Body>
        <ProgressBar value={todayTotals.steps} max={goal} label="Günlük adım hedefi" />
      </Card>

      <Heading>Toplam</Heading>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <StatCard value={formatNumber(totals.steps)} label="Toplam adım" color={colors.rose} />
        <StatCard value={formatKm(totals.distance)} label="Toplam mesafe" color={colors.blue} />
        <StatCard value={`${formatNumber(totals.calories)} kcal`} label="Tahmini kalori" color={colors.peach} />
        <StatCard value={formatMinutes(totals.duration)} label="Toplam süre" color={colors.lavender} />
      </View>

      <Heading>Son 7 gün (adım)</Heading>
      <Card>
        <WeeklyStepsChart days={week} goal={goal} />
        <Body muted style={{ fontSize: 13 }}>
          ✓ işareti günlük hedefin tamamlandığı günleri gösterir.
        </Body>
      </Card>

      <Button title="Aktivite başlat" onPress={() => router.push('/track')} />
      <Button title="Manuel aktivite ekle" variant="ghost" onPress={() => router.push('/activity/new')} />
    </Screen>
  );
}
