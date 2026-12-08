import { Stack, Redirect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../../context/AuthContext';
import { Yukleniyor } from '../../components/UI';
import { COLORS } from '../../constants/theme';

export default function AuthLayout() {
  const { user, loading, registering } = useAuth();
  const insets = useSafeAreaInsets();

  if (loading) return <Yukleniyor />;

  if (user && !registering) {
    return <Redirect href="/dashboard" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        // Başlıksız ekranlarda içerik durum çubuğunun altında kalmasın.
        contentStyle: {
          paddingTop: insets.top,
          backgroundColor: COLORS.background,
        },
      }}
    />
  );
}
