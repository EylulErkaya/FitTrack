import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHANNEL_ID = 'activity';
const REMINDER_KEY = 'fittrack.dailyReminderId';
const supported = Platform.OS !== 'web';

if (supported) {
  // Uygulama ön plandayken de bildirimi göster.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Önce Android kanalı oluşturulur, ardından izin istenir. */
export async function ensureNotificationPermission() {
  if (!supported) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Aktivite hatırlatmaları',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Günlük hatırlatma: planlama kimliği cihazda saklanır, saat değişince eskisi iptal edilir. */
export async function scheduleDailyReminder(hour, minute) {
  if (!(await ensureNotificationPermission())) return null;
  await cancelDailyReminder();
  const id = await Notifications.scheduleNotificationAsync({
    content: { title: 'Hareket zamanı!', body: 'Aktiviteni kaydet.' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });
  await AsyncStorage.setItem(REMINDER_KEY, id);
  return id;
}

export async function cancelDailyReminder() {
  if (!supported) return;
  const id = await AsyncStorage.getItem(REMINDER_KEY);
  if (id) {
    await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
    await AsyncStorage.removeItem(REMINDER_KEY);
  }
}

/** Oturum açıldığında: tercih açıksa ve izin varsa hatırlatıcıyı (yeniden) planlar. */
export async function syncReminderWithPrefs(prefs) {
  if (!supported || !prefs) return;
  if (!prefs.reminderEnabled) {
    await cancelDailyReminder();
    return;
  }
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  const existing = await AsyncStorage.getItem(REMINDER_KEY);
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  if (existing && scheduled.some((n) => n.identifier === existing)) return;
  await scheduleDailyReminder(prefs.reminderHour ?? 18, prefs.reminderMinute ?? 0);
}

/** Yeni başarı (hedef / rozet) oluştuğunda anlık yerel bildirim */
export async function notifyNow(title, body) {
  if (!supported) return;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: Platform.OS === 'android' ? { channelId: CHANNEL_ID } : null,
  });
}
