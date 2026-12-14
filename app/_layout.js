import { Stack } from 'expo-router';
import { Text, Alert, Platform } from 'react-native';

// React Native Web'de Alert.alert bir şey göstermez. Web önizlemesinde
// uyarılar ve onay soruları tarayıcı pencereleriyle gösterilir.
if (Platform.OS === 'web') {
  Alert.alert = (title, message, buttons) => {
    const text = [title, message].filter(Boolean).join('\n\n');

    if (!buttons || buttons.length < 2) {
      window.alert(text);
      buttons?.[0]?.onPress?.();
      return;
    }

    const cancel = buttons.find(b => b.style === 'cancel');
    const action = buttons.find(b => b !== cancel);

    if (window.confirm(text)) action?.onPress?.();
    else cancel?.onPress?.();
  };
}
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';

import {
  MarckScript_400Regular,
} from '@expo-google-fonts/marck-script';

import {
  Andika_400Regular,
  Andika_700Bold,
} from '@expo-google-fonts/andika';

import { AuthProvider } from '../context/AuthContext';
import { Yukleniyor } from '../components/UI';

export default function RootLayout() {
  const [fontsLoaded, error] = useFonts({
    MarckScript_400Regular,
    Andika_400Regular,
    Andika_700Bold,
  });

  if (error) {
    return <Text>Fontlar yüklenemedi.</Text>;
  }

  if (!fontsLoaded) {
    return <Yukleniyor />;
  }

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(main)" />
      </Stack>
    </AuthProvider>
  );
}
