import React, { useEffect, useState } from 'react';
import { Platform, Switch, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { cancelDailyReminder, scheduleDailyReminder } from '../../services/notifications';
import { Body, Button, Card, ErrorText, Heading, Input, Screen, Title } from '../../components/ui';
import { colors } from '../../theme';

export default function ProfileScreen() {
  const { user, profile, updateProfile, logout } = useAuth();
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [reminder, setReminder] = useState(false);
  const [time, setTime] = useState('18:00');
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName(profile.displayName || '');
    setGoal(String(profile.dailyStepGoal));
    setReminder(!!profile.reminderEnabled);
    setTime(`${String(profile.reminderHour).padStart(2, '0')}:${String(profile.reminderMinute).padStart(2, '0')}`);
  }, [profile]);

  async function save() {
    const g = Number(goal);
    if (!Number.isInteger(g) || g < 100 || g > 100000) return setError('Günlük hedef 100 ile 100.000 adım arasında olmalıdır.');
    const m = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
    const hour = m ? Number(m[1]) : NaN;
    const minute = m ? Number(m[2]) : NaN;
    if (!(hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59)) return setError('Saat SS:DD biçiminde olmalıdır (ör. 18:00).');

    setError(null);
    setInfo(null);
    setSaving(true);
    try {
      let enabled = reminder;
      if (reminder && Platform.OS !== 'web') {
        const id = await scheduleDailyReminder(hour, minute);
        if (!id) {
          enabled = false;
          setInfo('Bildirim izni verilmediği için hatırlatıcı kapatıldı.');
        }
      } else {
        await cancelDailyReminder();
      }
      // Bildirim tercihleri Firestore'da, planlama kimliği cihazda tutulur.
      await updateProfile({
        displayName: name.trim(),
        dailyStepGoal: g,
        reminderEnabled: enabled,
        reminderHour: hour,
        reminderMinute: minute,
      });
      setReminder(enabled);
      if (enabled) setInfo(`Her gün ${time} için hatırlatıcı planlandı.`);
      else if (!reminder) setInfo('Profil kaydedildi.');
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <Title>Profil</Title>
      <Card color={colors.blue}>
        <Body>E-posta: {user?.email}</Body>
        <Body muted style={{ fontSize: 13 }} selectable>
          UID: {user?.uid}
        </Body>
      </Card>

      <Heading>Bilgiler ve hedef</Heading>
      <Input label="Ad" value={name} onChangeText={setName} />
      <Input label="Günlük adım hedefi" keyboardType="numeric" value={goal} onChangeText={setGoal} />

      <Heading>Günlük hatırlatma</Heading>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Body>Hareket hatırlatıcısı</Body>
        <Switch
          accessibilityLabel="Hareket hatırlatıcısı"
          value={reminder}
          onValueChange={setReminder}
          trackColor={{ true: colors.primary, false: colors.border }}
        />
      </View>
      {reminder ? <Input label="Saat (SS:DD)" value={time} onChangeText={setTime} placeholder="18:00" /> : null}
      {Platform.OS === 'web' ? <Body muted>Yerel bildirimler web önizlemesinde desteklenmez.</Body> : null}

      <ErrorText>{error}</ErrorText>
      {info ? <Body accessibilityRole="alert">{info}</Body> : null}
      <Button title="Kaydet" onPress={save} loading={saving} />
      <Button title="Çıkış yap" variant="danger" onPress={logout} />
    </Screen>
  );
}
