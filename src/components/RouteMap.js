import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { colors } from '../theme';

/** Rota haritası: her segment ayrı Polyline olarak çizilir (duraklamalar birleştirilmez). */
export default function RouteMap({ segments, height = 220, follow = false }) {
  const points = useMemo(() => segments.flat(), [segments]);
  const first = points[0];
  const last = points[points.length - 1];

  const region = useMemo(() => {
    if (!points.length) return undefined;
    if (follow) {
      return { latitude: last.latitude, longitude: last.longitude, latitudeDelta: 0.005, longitudeDelta: 0.005 };
    }
    const lats = points.map((p) => p.latitude);
    const lons = points.map((p) => p.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);
    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLon + maxLon) / 2,
      latitudeDelta: Math.max(0.004, (maxLat - minLat) * 1.4),
      longitudeDelta: Math.max(0.004, (maxLon - minLon) * 1.4),
    };
  }, [points, follow, last]);

  if (!points.length) return null;

  return (
    <View style={[styles.wrap, { height }]} accessibilityLabel="Rota haritası">
      <MapView style={StyleSheet.absoluteFill} region={region} showsUserLocation={follow}>
        {segments.map((seg, i) =>
          seg.length > 1 ? (
            <Polyline key={i} coordinates={seg} strokeColor={colors.route} strokeWidth={5} />
          ) : null
        )}
        <Marker coordinate={first} title="Başlangıç" pinColor="blue" />
        {!follow && points.length > 1 ? <Marker coordinate={last} title="Bitiş" pinColor="red" /> : null}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
});
