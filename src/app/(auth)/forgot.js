import React, { useState } from 'react';
import { authErrorMessage, useAuth } from '../../context/AuthContext';
import { Body, Button, Card, ErrorText, Input, Screen } from '../../components/ui';
import { colors } from '../../theme';

export default function ForgotScreen() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email) return setError('E-posta adresinizi giriniz.');
    setError(null);
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Card color={colors.peach} style={{ gap: 14 }}>
        <Body>Kayıtlı e-posta adresinize şifre sıfırlama bağlantısı gönderilecektir.</Body>
        <Input label="E-posta" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <ErrorText>{error}</ErrorText>
        {sent ? <Body accessibilityRole="alert">Sıfırlama e-postası gönderildi. Gelen kutunuzu kontrol edin.</Body> : null}
        <Button title="Bağlantı gönder" onPress={submit} loading={loading} />
      </Card>
    </Screen>
  );
}
