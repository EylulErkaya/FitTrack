import { Stack } from 'expo-router';
import { colors, fonts } from '../../theme';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontFamily: fonts.bold, color: colors.text },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ title: 'Kayıt ol' }} />
      <Stack.Screen name="forgot" options={{ title: 'Şifremi unuttum' }} />
    </Stack>
  );
}
