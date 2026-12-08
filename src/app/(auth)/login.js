import React, { useState } from 'react';
import { Link } from 'expo-router';
import { authErrorMessage, useAuth } from '../../context/AuthContext';
import { Body, Button, Card, ErrorText, Input, Screen, Title } from '../../components/ui';
import { colors } from '../../theme';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email || !password) return setError('E-posta ve şifre giriniz.');
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen style={{ justifyContent: 'center' }}>
      <Title style={{ fontSize: 56, textAlign: 'center' }}>FitTrack</Title>
      <Body muted style={{ textAlign: 'center' }}>
        Adımlarını, rotalarını ve rozetlerini takip et.
      </Body>
      <Card color={colors.lavender} style={{ gap: 14 }}>
        <Input
          label="E-posta"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <Input label="Şifre" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" />
        <ErrorText>{error}</ErrorText>
        <Button title="Giriş yap" onPress={submit} loading={loading} />
      </Card>
      <Link href="/register" asChild>
        <Button title="Hesabın yok mu? Kayıt ol" variant="ghost" />
      </Link>
      <Link href="/forgot" asChild>
        <Button title="Şifremi unuttum" variant="ghost" />
      </Link>
    </Screen>
  );
}
