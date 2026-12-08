import { fetchActivities } from './activities';
import { awardBadges } from './badges';
import { notifyNow } from './notifications';
import { localDateString, stepsByDay } from '../utils/calculations';

/**
 * Aktivite kaydedildikten/düzenlendikten sonra çağrılır.
 * Hedef ve rozet mesajları yalnızca yeni başarı oluştuğunda üretilir.
 * @param previousActivities kayıttan önceki aktivite listesi
 */
export async function processProgress(uid, goal, previousActivities) {
  const today = localDateString();
  const before = stepsByDay(previousActivities)[today] || 0;
  const activities = await fetchActivities(uid);
  const after = stepsByDay(activities)[today] || 0;

  const messages = [];
  if (before < goal && after >= goal) {
    messages.push({ title: 'Günlük hedef tamamlandı! 🎉', body: `Bugün ${after} adım attın.` });
  }

  const newBadges = await awardBadges(uid, activities, goal);
  for (const b of newBadges) {
    messages.push({ title: `Yeni rozet: ${b.title} ${b.icon}`, body: b.description });
  }

  for (const m of messages) await notifyNow(m.title, m.body).catch(() => {});
  return { goalReached: before < goal && after >= goal, newBadges };
}
