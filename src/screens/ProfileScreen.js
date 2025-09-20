import { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../state/AuthContext';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [role, setRole] = useState('Citizen');

  useEffect(() => {
    AsyncStorage.getItem('user_role').then((r) => r && setRole(r));
  }, []);

  const logout = async () => {
    await signOut();
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Image source={{ uri: 'https://i.pravatar.cc/200' }} style={styles.avatar} />
        <Text style={styles.name}>{user?.username || 'Ocean User'}</Text>
        <Text style={styles.badge}>{role}</Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}><Text style={styles.statNum}>12</Text><Text style={styles.statLbl}>Reports</Text></View>
          <View style={styles.stat}><Text style={styles.statNum}>7</Text><Text style={styles.statLbl}>Verified</Text></View>
          <View style={styles.stat}><Text style={styles.statNum}>5</Text><Text style={styles.statLbl}>Images</Text></View>
        </View>
        <Button title="Log out (mock)" onPress={logout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16, backgroundColor: '#ffffff' },
  card: { width: '100%', maxWidth: 360, alignItems: 'center', backgroundColor: '#f9f9f9', padding: 20, borderRadius: 16, gap: 8, borderWidth: 1, borderColor: '#ddd' },
  avatar: { width: 96, height: 96, borderRadius: 48, marginBottom: 8 },
  name: { color: '#333', fontSize: 20, fontWeight: '700' },
  badge: { color: '#007AFF', backgroundColor: '#007AFF22', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, overflow: 'hidden', fontWeight: '600' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginVertical: 12 },
  stat: { flex: 1, alignItems: 'center' },
  statNum: { color: '#333', fontSize: 18, fontWeight: '700' },
  statLbl: { color: '#666', fontSize: 12 },
});

