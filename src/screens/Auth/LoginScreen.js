import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';

export default function LoginScreen({ navigation, onLogin }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!username || !email || !password) {
      Alert.alert('Missing fields', 'Please enter username, email and password');
      return;
    }
    onLogin?.({ username });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome</Text>
      <TextInput placeholder="Username" autoCapitalize="words" value={username} onChangeText={setUsername} style={styles.input} />
      <TextInput placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} style={styles.input} />
      <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} />
      <Pressable onPress={handleLogin} style={styles.cta}><Text style={styles.ctaText}>Login</Text></Pressable>
      <View style={{ height: 12 }} />
      <Pressable onPress={() => navigation.navigate('Register')} style={[styles.cta, styles.secondary]}><Text style={styles.secondaryText}>Create an account</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 16, backgroundColor: '#ffffff' },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 16, textAlign: 'center', color: '#333' },
  input: { borderWidth: 1, borderColor: '#ddd', backgroundColor: '#f9f9f9', color: '#333', borderRadius: 12, padding: 12, marginBottom: 12 },
  cta: { backgroundColor: '#007AFF', padding: 14, borderRadius: 12, alignItems: 'center' },
  ctaText: { color: '#fff', fontWeight: '700' },
  secondary: { backgroundColor: '#f0f0f0', borderWidth: 1, borderColor: '#ddd' },
  secondaryText: { color: '#007AFF', fontWeight: '700' },
});

