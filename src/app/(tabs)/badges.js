import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useActivities } from '../../context/ActivitiesContext';
import { BADGES } from '../../services/badges';
import { Body, Card, Screen, Title } from '../../components/ui';
import { colors, fonts } from '../../theme';

function formatEarned(ts) {
  const d = ts?.toDate ? ts.toDate() : null;
  return d ? d.toLocaleDateString('tr-TR') : 'az önce';
}

export default function BadgesScreen() {
  const { achievements } = useActivities();
  const earnedCount = BADGES.filter((b) => achievements[b.id]).length;

  return (
    <Screen>
      <Title>Rozetler</Title>
      <Body muted>
        {earnedCount} / {BADGES.length} rozet kazanıldı. Kazanılan rozetler tarihçe olarak korunur; aktivite silinse de
        geri alınmaz.
      </Body>
      {BADGES.map((b) => {
        const earned = achievements[b.id];
        return (
          <Card
            key={b.id}
            color={earned ? colors.lavender : colors.surface}
            style={[styles.card, !earned && styles.locked]}
          >
            <Text style={[styles.icon, !earned && { opacity: 0.35 }]}>{b.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{b.title}</Text>
              <Text style={styles.desc}>{b.description}</Text>
              <Text style={styles.state}>
                {earned ? `✓ Kazanıldı: ${formatEarned(earned.earnedAt)}` : '🔒 Henüz kazanılmadı'}
              </Text>
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  locked: { borderWidth: 1.5, borderColor: colors.border, borderStyle: 'dashed' },
  icon: { fontSize: 36 },
  title: { fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  desc: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
  state: { fontFamily: fonts.bold, fontSize: 13, color: colors.text, marginTop: 4 },
});
