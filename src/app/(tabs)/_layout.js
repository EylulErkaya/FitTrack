import React from 'react';
import { Text } from 'react-native';
import { Tabs } from 'expo-router';
import { colors, fonts } from '../../theme';

const icon = (emoji) => () => <Text style={{ fontSize: 20 }}>{emoji}</Text>;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 12 },
        tabBarStyle: { backgroundColor: colors.surface },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Ana sayfa', tabBarIcon: icon('🏠') }} />
      <Tabs.Screen name="track" options={{ title: 'Aktivite', tabBarIcon: icon('⏱️') }} />
      <Tabs.Screen name="history" options={{ title: 'Geçmiş', tabBarIcon: icon('📋') }} />
      <Tabs.Screen name="badges" options={{ title: 'Rozetler', tabBarIcon: icon('🏅') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: icon('👤') }} />
    </Tabs>
  );
}
