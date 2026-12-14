// react-native-maps web'de çalışmaz. Web önizlemesinde rota, aynı segment
// mantığıyla SVG üzerinde çizilir. Mobil cihazda RotaHaritasi.js kullanılır.
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';

import { Kart, Yazi } from './UI';
import { COLORS } from '../constants/theme';

export default function RotaHaritasi({ route = [] }) {
  if (!route.length) {
    return (
      <Kart style={{ backgroundColor: COLORS.blue }}>
        <Yazi bold>GPS rotası</Yazi>
        <Yazi>
          Henüz geçerli konum verisi alınmadı.
          Açık alanda tekrar deneyiniz.
        </Yazi>
      </Kart>
    );
  }

  const lats = route.map(p => p.latitude);
  const lons = route.map(p => p.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const span = Math.max(maxLat - minLat, maxLon - minLon, 0.0005);

  const xy = p => ({
    x: 20 + ((p.longitude - minLon) / span) * 260,
    y: 230 - ((p.latitude - minLat) / span) * 210,
  });

  const groups = {};
  route.forEach(point => {
    const key = point.segment || 1;
    if (!groups[key]) groups[key] = [];
    groups[key].push(xy(point));
  });

  const start = xy(route[0]);
  const end = xy(route[route.length - 1]);

  return (
    <View style={styles.map} accessibilityLabel="Rota haritası">
      <Svg width="100%" height={250} viewBox="0 0 300 250">
        {Object.entries(groups).map(([id, points]) => (
          <Polyline
            key={id}
            points={points.map(p => `${p.x},${p.y}`).join(' ')}
            stroke={COLORS.secondary}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}
        <Circle cx={start.x} cy={start.y} r={8} fill={COLORS.secondary} />
        {route.length > 1 && (
          <Circle cx={end.x} cy={end.y} r={8} fill={COLORS.accent} />
        )}
      </Svg>
      <Yazi style={{ padding: 8 }}>
        ● Başlangıç (mavi) · ● Son konum (gül kurusu)
      </Yazi>
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    width: '100%',
    borderRadius: 18,
    backgroundColor: COLORS.blue,
    overflow: 'hidden',
  },
});
