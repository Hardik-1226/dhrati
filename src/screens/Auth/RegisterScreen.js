import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';

const roles = ['Citizen', 'Official', 'Analyst'];

export default function RegisterScreen({ onRegister }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(roles[0]);

  const handleRegister = async () => {
    onRegister?.({ username, role });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      <TextInput placeholder="Username" autoCapitalize="words" value={username} onChangeText={setUsername} style={styles.input} />
      <TextInput placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} style={styles.input} />
      <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} />
      <Text style={styles.label}>Select Role</Text>
      <View style={styles.roleRow}>
        {roles.map((r) => (
          <Text key={r} onPress={() => setRole(r)} style={[styles.role, role === r && styles.roleActive]}>{r}</Text>
        ))}
      </View>
      <View style={{ height: 8 }} />
      <Pressable onPress={handleRegister} style={styles.cta}><Text style={styles.ctaText}>Register</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 16, backgroundColor: '#ffffff' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 16, textAlign: 'center', color: '#333' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ddd', backgroundColor: '#f9f9f9', color: '#333', borderRadius: 8, padding: 12, marginBottom: 12 },
  roleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  role: { paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, color: '#333', backgroundColor: '#f0f0f0' },
  roleActive: { backgroundColor: '#007AFF', color: '#fff', borderColor: '#007AFF' },
  cta: { backgroundColor: '#007AFF', padding: 14, borderRadius: 12, alignItems: 'center' },
  ctaText: { color: '#fff', fontWeight: '700' },
});

