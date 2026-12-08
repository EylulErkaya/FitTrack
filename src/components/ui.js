import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';

export function Screen({ children, scroll = true, style }) {
  const Inner = scroll ? ScrollView : View;
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <Inner
        style={!scroll && [styles.content, style]}
        contentContainerStyle={scroll && [styles.content, style]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </Inner>
    </SafeAreaView>
  );
}

export function Title({ children, style }) {
  return (
    <Text accessibilityRole="header" style={[styles.title, style]}>
      {children}
    </Text>
  );
}

export function Heading({ children, style }) {
  return (
    <Text accessibilityRole="header" style={[styles.heading, style]}>
      {children}
    </Text>
  );
}

export function Body({ children, style, muted, ...rest }) {
  return (
    <Text style={[styles.body, muted && styles.muted, style]} {...rest}>
      {children}
    </Text>
  );
}

export function Card({ children, color = colors.surface, style }) {
  return <View style={[styles.card, { backgroundColor: color }, style]}>{children}</View>;
}

export function StatCard({ value, label, color }) {
  return (
    <Card color={color} style={styles.stat}>
      <Text style={styles.statValue} accessibilityLabel={`${label}: ${value}`}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Card>
  );
}

export function Button({ title, onPress, variant = 'primary', disabled, loading, style }) {
  const bg = { primary: colors.primary, secondary: colors.secondary, danger: colors.danger, ghost: 'transparent' }[
    variant
  ];
  const fg = variant === 'ghost' ? colors.primary : '#FFFFFF';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!(disabled || loading) }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        variant === 'ghost' && styles.ghost,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function Input({ label, style, ...props }) {
  return (
    <View style={styles.field}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, style]}
        {...props}
      />
    </View>
  );
}

export function Chips({ options, value, onChange }) {
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const selected = o === value;
        return (
          <Pressable
            key={o}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(o)}
            style={[styles.chip, selected && styles.chipSelected]}
          >
            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
              {selected ? '✓ ' : ''}
              {o}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ErrorText({ children }) {
  if (!children) return null;
  return (
    <Text accessibilityRole="alert" style={styles.error}>
      {children}
    </Text>
  );
}

export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 14, flexGrow: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  title: { fontFamily: fonts.title, fontSize: 40, color: colors.text },
  heading: { fontFamily: fonts.bold, fontSize: 19, color: colors.text, marginTop: 6 },
  body: { fontFamily: fonts.body, fontSize: 16, color: colors.text, lineHeight: 22 },
  muted: { color: colors.textMuted },
  card: { borderRadius: 16, padding: 16, gap: 6 },
  stat: { flexBasis: '47%', flexGrow: 1, minHeight: 86, justifyContent: 'space-between' },
  statValue: { fontFamily: fonts.bold, fontSize: 24, color: colors.text },
  statLabel: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
  button: {
    minHeight: 50,
    borderRadius: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghost: { borderWidth: 1.5, borderColor: colors.primary },
  buttonText: { fontFamily: fonts.bold, fontSize: 16 },
  field: { gap: 6 },
  label: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  input: {
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.text,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  chipSelected: { backgroundColor: colors.primary },
  chipText: { fontFamily: fonts.bold, color: colors.primary, fontSize: 15 },
  chipTextSelected: { color: '#FFFFFF' },
  error: { fontFamily: fonts.body, color: colors.danger, fontSize: 15 },
});
