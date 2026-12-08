import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import { formatNumber } from '../utils/calculations';

/**
 * Sensör örnekleri için basit çubuk grafik (son 30 örnek).
 * Anlam yalnızca renkle değil; başlık ve sayısal son değer ile de aktarılır.
 */
export function SensorChart({ title, unit, samples, max = 2, color = colors.chartAccel }) {
  const last = samples.length ? samples[samples.length - 1] : 0;
  return (
    <View style={styles.box} accessible accessibilityLabel={`${title}: ${last.toFixed(2)} ${unit}`}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.value}>
          {last.toFixed(2)} {unit}
        </Text>
      </View>
      <View style={styles.plot}>
        {samples.map((v, i) => (
          <View
            key={i}
            style={[styles.bar, { height: `${Math.min(100, (Math.abs(v) / max) * 100)}%`, backgroundColor: color }]}
          />
        ))}
      </View>
      <Text style={styles.caption}>Son {samples.length} örnek · ölçek 0–{max} {unit}</Text>
    </View>
  );
}

/** Son 7 günün adım grafiği; her çubuğun üstünde sayısal değer bulunur. */
export function WeeklyStepsChart({ days, goal }) {
  const max = Math.max(goal, ...days.map((d) => d.steps), 1);
  const dayNames = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  return (
    <View style={styles.weekly}>
      {days.map((d) => {
        const [y, m, day] = d.date.split('-').map(Number);
        const name = dayNames[new Date(y, m - 1, day).getDay()];
        const reached = d.steps >= goal;
        return (
          <View
            key={d.date}
            style={styles.weekCol}
            accessible
            accessibilityLabel={`${name}: ${d.steps} adım${reached ? ', hedef tamamlandı' : ''}`}
          >
            <Text style={styles.weekValue}>{d.steps ? formatNumber(d.steps) : '0'}</Text>
            <View style={styles.weekTrack}>
              <View
                style={[
                  styles.weekBar,
                  { height: `${(d.steps / max) * 100}%`, backgroundColor: reached ? colors.success : colors.primary },
                ]}
              />
            </View>
            <Text style={styles.weekLabel}>
              {name}
              {reached ? ' ✓' : ''}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function ProgressBar({ value, max, label }) {
  const pct = Math.min(1, max ? value / max : 0);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
    >
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${pct * 100}%` }]} />
      </View>
      <Text style={styles.caption}>
        {label} · %{Math.round(pct * 100)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surface, borderRadius: 14, padding: 12, gap: 6, borderWidth: 1, borderColor: colors.border },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { fontFamily: fonts.bold, color: colors.text, fontSize: 15 },
  value: { fontFamily: fonts.bold, color: colors.text, fontSize: 15 },
  plot: { height: 70, flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  bar: { flex: 1, borderTopLeftRadius: 2, borderTopRightRadius: 2, minHeight: 1 },
  caption: { fontFamily: fonts.body, color: colors.textMuted, fontSize: 13 },
  weekly: { flexDirection: 'row', gap: 6, height: 170, alignItems: 'flex-end' },
  weekCol: { flex: 1, alignItems: 'center', gap: 4, height: '100%' },
  weekValue: { fontFamily: fonts.body, fontSize: 11, color: colors.text },
  weekTrack: { flex: 1, width: '70%', justifyContent: 'flex-end', backgroundColor: colors.lavender, borderRadius: 6, overflow: 'hidden' },
  weekBar: { width: '100%', borderRadius: 6 },
  weekLabel: { fontFamily: fonts.bold, fontSize: 12, color: colors.text },
  progressTrack: { height: 14, borderRadius: 7, backgroundColor: colors.surface, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 7 },
});
