import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useActivities } from '../../context/ActivitiesContext';
import { Body, Button, Loading, Screen, Title } from '../../components/ui';
import { cardColors, colors, fonts } from '../../theme';
import { formatDate, formatKm, formatMinutes, formatNumber } from '../../utils/calculations';

const ICONS = { 'Yürüyüş': '🚶', 'Koşu': '🏃', 'Bisiklet': '🚴' };
const SOURCE = { gps: 'GPS', steps: 'adımdan', manual: 'manuel' };

export default function HistoryScreen() {
  // onSnapshot sayesinde Firebase Console'da yapılan değişiklikler yeniden başlatmadan görünür.
  const { activities, loading } = useActivities();
  if (loading) return <Loading />;

  return (
    <Screen>
      <Title>Geçmiş</Title>
      {activities.length === 0 ? (
        <Body muted>Henüz aktivite yok. İlk aktiviteni ekleyerek "İlk Adım" rozetini kazan!</Body>
      ) : null}
      {activities.map((a, i) => (
        <Pressable
          key={a.id}
          accessibilityRole="button"
          accessibilityLabel={`${a.type}, ${formatDate(a.date)}, ${formatNumber(a.steps)} adım, ${formatKm(a.distance)}`}
          onPress={() => router.push(`/activity/${a.id}`)}
          style={({ pressed }) => [styles.item, { backgroundColor: cardColors[i % cardColors.length], opacity: pressed ? 0.8 : 1 }]}
        >
          <Text style={styles.icon}>{ICONS[a.type] || '⭐'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>
              {a.type} · {formatDate(a.date)}
            </Text>
            <Text style={styles.meta}>
              {formatNumber(a.steps)} adım · {formatKm(a.distance)} ({SOURCE[a.distanceSource] || '-'}) ·{' '}
              {formatMinutes(a.duration)} · {formatNumber(a.calories)} kcal
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      ))}
      <Button title="Manuel aktivite ekle" variant="ghost" onPress={() => router.push('/activity/new')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16 },
  icon: { fontSize: 28 },
  title: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  meta: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted, marginTop: 2 },
  chevron: { fontSize: 26, color: colors.primary },
});
