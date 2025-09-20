import { View, FlatList, Image, Text, StyleSheet } from 'react-native';
import { useReports } from '../state/ReportsContext';

export default function ReportsScreen() {
  const { reports } = useReports();

  return (
    <View style={styles.container}>
      <FlatList
        data={reports}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 12 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {item.media?.type === 'image' && (
              <Image source={{ uri: item.media.url }} style={styles.image} />
            )}
            <Text style={styles.title}>{item.userName} • {new Date(item.timestamp).toLocaleString()}</Text>
            <Text style={styles.desc}>{item.description}</Text>
            <Text style={styles.meta}>Location: {item.location.latitude.toFixed(3)}, {item.location.longitude.toFixed(3)}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f7f7' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  image: { width: '100%', height: 180, borderRadius: 8, marginBottom: 8 },
  title: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  desc: { fontSize: 14, marginBottom: 6 },
  meta: { fontSize: 12, color: '#666' },
});

