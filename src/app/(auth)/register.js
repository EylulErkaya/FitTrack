import React, { useState } from 'react';
import { authErrorMessage, useAuth } from '../../context/AuthContext';
import { Body, Button, Card, ErrorText, Input, Screen } from '../../components/ui';
import { colors } from '../../theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!name.trim() || !email || !password) return setError('Tüm alanları doldurunuz.');
    if (password.length < 6) return setError('Şifre en az 6 karakter olmalıdır.');
    if (password !== password2) return setError('Şifreler eşleşmiyor.');
    setError(null);
    setLoading(true);
    try {
      await register(email, password, name);
    } catch (e) {
      setError(authErrorMessage(e));
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Body muted>
        Test için kendinize ait bir e-posta ve başka platformlarda kullanmadığınız bir şifre seçin.
      </Body>
      <Card color={colors.blue} style={{ gap: 14 }}>
        <Input label="Ad" value={name} onChangeText={setName} autoComplete="name" />
        <Input
          label="E-posta"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <Input label="Şifre" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />
        <Input label="Şifre (tekrar)" value={password2} onChangeText={setPassword2} secureTextEntry />
        <ErrorText>{error}</ErrorText>
        <Button title="Hesap oluştur" onPress={submit} loading={loading} />
      </Card>
    </Screen>
  );
}
