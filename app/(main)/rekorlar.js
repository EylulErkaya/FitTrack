// Ek özellik (Adım 42 – Görev 3): Kişisel rekorlar
// En uzun süreli aktivite, en uzun mesafe, en yüksek günlük adım
// ve en uzun aktivite serisi gösterilir. Yeni Firestore alanı eklenmez;
// mevcut useActivities() verisi kullanılır.

import { Ionicons } from '@expo/vector-icons';

import { useActivities } from '../../hooks/useFitTrack';
import { enUzunSeri } from '../../constants/badges';

import {
  sureFormatla,
  sayiFormatla,
} from '../../utils/calculations';

import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Yukleniyor,
} from '../../components/UI';

import { COLORS } from '../../constants/theme';

function rekorlariHesapla(activities) {
  const enUzunSure = activities.reduce(
    (best, item) =>
      !best || (item.duration || 0) > (best.duration || 0) ? item : best,
    null
  );

  const enUzunMesafe = activities.reduce(
    (best, item) =>
      !best || (item.distance || 0) > (best.distance || 0) ? item : best,
    null
  );

  const gunluk = {};

  for (const item of activities) {
    if (!item.date) continue;
    gunluk[item.date] = (gunluk[item.date] || 0) + (item.steps || 0);
  }

  const enIyiGun = Object.entries(gunluk).reduce(
    (best, [date, steps]) =>
      !best || steps > best.steps ? { date, steps } : best,
    null
  );

  return {
    enUzunSure,
    enUzunMesafe,
    enIyiGun,
    seri: enUzunSeri(activities),
  };
}

function RekorKart({ icon, label, value, detail, color }) {
  return (
    <Kart style={{ backgroundColor: color }}>
      <Ionicons name={icon} size={28} color={COLORS.primary} />
      <Yazi>{label}</Yazi>
      <Yazi bold style={{ fontSize: 26 }}>{value}</Yazi>
      {detail ? <Yazi>{detail}</Yazi> : null}
    </Kart>
  );
}

export default function Rekorlar() {
  const { data: activities, loading, error } = useActivities();

  if (loading) return <Yukleniyor />;

  const r = rekorlariHesapla(activities);

  return (
    <Sayfa>
      <Baslik>Kişisel rekorlarım</Baslik>

      {error && (
        <Yazi style={{ color: COLORS.danger }}>
          Aktivite kayıtları yüklenemedi.
        </Yazi>
      )}

      {activities.length === 0 ? (
        <Kart>
          <Yazi>Rekorlarını görmek için ilk aktiviteni kaydet.</Yazi>
        </Kart>
      ) : (
        <>
          <RekorKart
            icon="time-outline"
            label="En uzun süreli aktivite"
            value={sureFormatla(r.enUzunSure?.duration || 0)}
            detail={`${r.enUzunSure?.type} · ${r.enUzunSure?.date}`}
            color={COLORS.lavender}
          />

          <RekorKart
            icon="navigate-outline"
            label="En uzun mesafe"
            value={`${Number(r.enUzunMesafe?.distance || 0).toFixed(2)} km`}
            detail={`${r.enUzunMesafe?.type} · ${r.enUzunMesafe?.date}`}
            color={COLORS.blue}
          />

          <RekorKart
            icon="footsteps-outline"
            label="En yüksek günlük adım"
            value={sayiFormatla(r.enIyiGun?.steps || 0)}
            detail={r.enIyiGun?.date}
            color={COLORS.rose}
          />

          <RekorKart
            icon="flame-outline"
            label="En uzun aktivite serisi"
            value={`${r.seri} gün`}
            detail="Arka arkaya aktivite kaydedilen gün sayısı"
            color={COLORS.peach}
          />
        </>
      )}
    </Sayfa>
  );
}
