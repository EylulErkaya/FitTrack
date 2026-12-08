import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

// react-native-maps web'de desteklenmez; web önizlemesinde rota özeti gösterilir.
export default function RouteMap({ segments, height = 120 }) {
  const count = segments.reduce((n, s) => n + s.length, 0);
  if (!count) return null;
  return (
    <View style={[styles.box, { height }]}>
      <Text style={styles.text}>
        Harita yalnızca mobil cihazda gösterilir. Rota: {segments.length} segment, {count} nokta.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 16, backgroundColor: colors.blue, padding: 16, justifyContent: 'center' },
  text: { fontFamily: fonts.body, color: colors.text, fontSize: 15 },
});
