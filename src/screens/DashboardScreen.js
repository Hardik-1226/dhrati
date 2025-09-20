import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Dimensions, StyleSheet, Text, Pressable, ScrollView } from 'react-native';
import MapView, { Heatmap, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { PieChart } from 'react-native-chart-kit';
import * as Location from 'expo-location';
import { mockEventTypeDistribution } from '../state/mockData';
import { useReports } from '../state/ReportsContext';

export default function DashboardScreen() {
  const { reports } = useReports();
  const mapRef = useRef(null);
  const [regionCenter, setRegionCenter] = useState({ latitude: 20, longitude: 0 });
  const [userLoc, setUserLoc] = useState(null);
  const points = useMemo(() => reports.map((r) => ({ latitude: r.location.latitude, longitude: r.location.longitude, weight: 1 })), [reports]);

  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showMarkers, setShowMarkers] = useState(true);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [heatNearMe, setHeatNearMe] = useState(false);

  const visibleReports = useMemo(() => reports.filter((r) => (verifiedOnly ? r.verified : true)), [reports, verifiedOnly]);

  const nearCenter = useMemo(() => {
    const radiusKm = 100;
    return visibleReports.filter((r) => {
      const dx = (r.location.latitude - regionCenter.latitude) * 111;
      const dy = (r.location.longitude - regionCenter.longitude) * 111 * Math.cos((regionCenter.latitude * Math.PI) / 180);
      return Math.sqrt(dx * dx + dy * dy) <= radiusKm;
    });
  }, [visibleReports, regionCenter]);

  const verifiedCount = nearCenter.filter((r) => r.verified).length;
  const unverifiedCount = nearCenter.length - verifiedCount;

  const hazardScore = useMemo(() => {
    if (nearCenter.length === 0) return 0.0;
    const density = Math.min(nearCenter.length / 20, 1);
    const unverifiedRatio = unverifiedCount / Math.max(nearCenter.length, 1);
    const score = 10 * (0.7 * density + 0.3 * unverifiedRatio);
    return Math.round(score * 10) / 10;
  }, [nearCenter.length, unverifiedCount]);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({});
      const center = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      setUserLoc(center);
      setRegionCenter(center);
    })();
  }, []);

  const heatmapPoints = useMemo(() => {
    if (!showHeatmap) return [];
    if (heatNearMe && userLoc) {
      return points.filter((p) => {
        const dx = (p.latitude - userLoc.latitude) * 111;
        const dy = (p.longitude - userLoc.longitude) * 111 * Math.cos((userLoc.latitude * Math.PI) / 180);
        return Math.sqrt(dx * dx + dy * dy) <= 50;
      });
    }
    return points;
  }, [points, heatNearMe, userLoc, showHeatmap]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 24 }}>
      <View style={styles.insightsRow}>
        <View style={[styles.card, { flex: 1 }]}> 
          <Text style={styles.cardTitle}>Hazard Score</Text>
          <Text style={styles.score}>{hazardScore.toFixed(1)}</Text>
          <Text style={styles.scoreLabel}>Within 100km</Text>
        </View>
        <View style={[styles.card, { flex: 1 }]}> 
          <Text style={styles.cardTitle}>Reports</Text>
          <Text style={styles.meta}>Verified: {Math.round((verifiedCount / Math.max(nearCenter.length,1)) * 100)}%</Text>
          <Text style={styles.meta}>Total: {nearCenter.length}</Text>
        </View>
      </View>
      
      <View style={styles.leftPanel}>
        <Text style={styles.panelTitle}>Layers</Text>
        <Pressable onPress={() => setShowHeatmap((v) => !v)} style={[styles.toggle, showHeatmap && styles.toggleActive]}><Text style={styles.toggleText}>Heatmap</Text></Pressable>
        <Pressable onPress={() => setShowMarkers((v) => !v)} style={[styles.toggle, showMarkers && styles.toggleActive]}><Text style={styles.toggleText}>Markers</Text></Pressable>
        <Pressable onPress={() => setVerifiedOnly((v) => !v)} style={[styles.toggle, verifiedOnly && styles.toggleActive]}><Text style={styles.toggleText}>Verified Only</Text></Pressable>
        <Pressable onPress={() => setHeatNearMe((v) => !v)} style={[styles.toggle, heatNearMe && styles.toggleActive]}><Text style={styles.toggleText}>Heatmap Near Me</Text></Pressable>
        <Pressable onPress={() => userLoc && mapRef.current?.animateToRegion({ ...userLoc, latitudeDelta: 0.5, longitudeDelta: 0.5 }, 400)} style={[styles.toggle, styles.primary]}><Text style={styles.toggleText}>Center on Me</Text></Pressable>
      </View>
      
      <MapView
        provider={PROVIDER_GOOGLE}
        ref={mapRef}
        style={styles.map}
        initialRegion={{ latitude: regionCenter.latitude, longitude: regionCenter.longitude, latitudeDelta: 80, longitudeDelta: 80 }}
        onRegionChangeComplete={(r) => setRegionCenter({ latitude: r.latitude, longitude: r.longitude })}
      >
        {showHeatmap && heatmapPoints.length > 0 && (
          <Heatmap points={heatmapPoints} radius={40} opacity={0.6} />
        )}
        {showMarkers && visibleReports.slice(0, 50).map((r) => (
          <Marker key={r.id} coordinate={{ latitude: r.location.latitude, longitude: r.location.longitude }} title={r.eventType} description={r.description} />
        ))}
      </MapView>
      
      <PieChart
        data={Object.entries(mockEventTypeDistribution).map(([name, value], idx) => ({
          name,
          population: value,
          color: ['#007AFF', '#FF2D55', '#FF9500', '#4CD964', '#5856D6'][idx % 5],
          legendFontColor: '#333',
          legendFontSize: 12,
        }))}
        width={Dimensions.get('window').width}
        height={220}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="16"
        chartConfig={{
          backgroundGradientFrom: '#ffffff',
          backgroundGradientTo: '#ffffff',
          color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
          labelColor: () => '#333',
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  insightsRow: { flexDirection: 'row', gap: 8, padding: 8 },
  leftPanel: { marginHorizontal: 8, marginTop: 8, backgroundColor: '#f9f9f9', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#ddd' },
  panelTitle: { color: '#333', fontWeight: '700', marginBottom: 8 },
  toggle: { backgroundColor: '#f0f0f0', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#ddd' },
  toggleActive: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  toggleText: { color: '#333', fontWeight: '600' },
  primary: { backgroundColor: '#34C759', borderColor: '#34C759' },
  map: { width: '100%', height: 320, marginTop: 8 },
  card: { backgroundColor: '#f9f9f9', padding: 12, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: '#ddd' },
  cardTitle: { color: '#333', fontWeight: '700', marginBottom: 6 },
  score: { color: '#FF9500', fontSize: 28, fontWeight: '800' },
  scoreLabel: { color: '#007AFF', fontWeight: '700' },
  meta: { color: '#666' },
});