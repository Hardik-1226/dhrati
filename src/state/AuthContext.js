import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null); // { username, role }

  useEffect(() => {
    const bootstrap = async () => {
      const token = await AsyncStorage.getItem('session_token');
      if (token) {
        const username = (await AsyncStorage.getItem('user_name')) || 'User';
        const role = (await AsyncStorage.getItem('user_role')) || 'Citizen';
        setUser({ username, role });
      }
      setIsLoading(false);
    };
    bootstrap();
  }, []);

  const signIn = async ({ username, role = 'Citizen' }) => {
    await AsyncStorage.setItem('session_token', 'mock-token');
    await AsyncStorage.setItem('user_name', username);
    await AsyncStorage.setItem('user_role', role);
    setUser({ username, role });
  };

  const signOut = async () => {
    await AsyncStorage.multiRemove(['session_token', 'user_name', 'user_role']);
    setUser(null);
  };

  const value = useMemo(() => ({ isLoading, user, signIn, signOut }), [isLoading, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

