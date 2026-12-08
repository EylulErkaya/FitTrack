import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, MarckScript_400Regular } from '@expo-google-fonts/marck-script';
import { Andika_400Regular, Andika_700Bold } from '@expo-google-fonts/andika';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { isFirebaseConfigured } from '../config/firebase';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ActivitiesProvider } from '../context/ActivitiesContext';
import { Body, Loading, Screen, Title, Card } from '../components/ui';
import { colors, fonts } from '../theme';

function RootNavigator() {
  const { user, initializing } = useAuth();
  if (initializing) return <Loading />;
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontFamily: fonts.bold, color: colors.text },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="activity/new" options={{ title: 'Manuel aktivite' }} />
        <Stack.Screen name="activity/[id]" options={{ title: 'Aktivite detayı' }} />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

function MissingConfig() {
  return (
    <Screen>
      <Title>FitTrack</Title>
      <Card color={colors.rose}>
        <Body>
          Firebase yapılandırması bulunamadı. Proje kök dizinindeki .env.example dosyasını .env olarak kopyalayıp
          Firebase Console → Proje ayarları bölümündeki web uygulaması değerlerini girin, ardından Expo sunucusunu
          yeniden başlatın.
        </Body>
      </Card>
    </Screen>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ MarckScript_400Regular, Andika_400Regular, Andika_700Bold });
  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {isFirebaseConfigured ? (
        <AuthProvider>
          <ActivitiesProvider>
            <RootNavigator />
          </ActivitiesProvider>
        </AuthProvider>
      ) : (
        <MissingConfig />
      )}
    </SafeAreaProvider>
  );
}
