
import { View, FlatList, Image, Text, StyleSheet } from 'react-native';
import { useReports } from '../state/ReportsContext';
import { useLang } from '../../App';


export default function ReportsScreen() {
  const { reports } = useReports();
  const { t } = useLang();

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{t.recentReports}</Text>
      <FlatList
        data={reports}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 12 }}
        ListEmptyComponent={<Text style={styles.empty}>{t.noReports}</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {item.media?.type === 'image' && (
              <Image source={{ uri: item.media.url }} style={styles.image} />
            )}
            <Text style={styles.title}>{item.userName} • {new Date(item.timestamp).toLocaleString()}</Text>
            <Text style={styles.desc}>{item.description}</Text>
            <Text style={styles.meta}>{t.location || 'Location'}: {item.location.latitude.toFixed(3)}, {item.location.longitude.toFixed(3)}</Text>
            {item.verified && (
              <View style={styles.verifiedBadge}><Text style={styles.verifiedText}>✅ Verified</Text></View>
            )}
          </View>
        )}
      />
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f7fb', paddingTop: 16 },
  header: { fontSize: 22, fontWeight: '700', color: '#1976d2', marginBottom: 12, textAlign: 'center', letterSpacing: 0.5 },
  empty: { color: '#666', fontSize: 16, textAlign: 'center', marginTop: 40 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 14, shadowColor: '#1976d2', shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  image: { width: '100%', height: 180, borderRadius: 12, marginBottom: 8 },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 4, color: '#333' },
  desc: { fontSize: 15, marginBottom: 8, color: '#444' },
  meta: { fontSize: 13, color: '#666', marginBottom: 4 },
  verifiedBadge: { backgroundColor: '#4CD964', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start', marginTop: 4 },
  verifiedText: { fontSize: 12, color: '#fff', fontWeight: '600' },
});

