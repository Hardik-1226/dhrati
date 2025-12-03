import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, createContext, useContext } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import LoginScreen from './src/screens/Auth/LoginScreen';
import RegisterScreen from './src/screens/Auth/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import ReportUploadScreen from './src/screens/ReportUploadScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ChatBotScreen from './src/screens/ChatBotScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import { ReportsProvider } from './src/state/ReportsContext';
import { AuthProvider, useAuth } from './src/state/AuthContext';
import { LANGUAGES, translations } from './src/state/i18n';

export const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');
  const [error, setError] = useState(null);

  const changeLang = (newLang) => {
    try {
      if (!translations[newLang]) {
        throw new Error(`Language ${newLang} is not supported`);
      }
      setLang(newLang);
      setError(null);
    } catch (err) {
      console.error('Language Change Error:', err);
      setError(err.message);
      // Fallback to English if there's an error
      setLang('en');
    }
  };

  return (
    <LanguageContext.Provider 
      value={{ 
        lang, 
        setLang: changeLang, 
        t: translations[lang] || translations.en,
        error,
        clearError: () => setError(null),
        availableLanguages: LANGUAGES 
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLang must be used within LanguageProvider');
  return context;
}

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const AppTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName = 'home';
          if (route.name === 'Home') iconName = 'home';
          if (route.name === 'Dashboard') iconName = 'map';
          if (route.name === 'Reports') iconName = 'list';
          if (route.name === 'ChatBot') iconName = 'chatbubble';
          if (route.name === 'Profile') iconName = 'person';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Reports" component={ReportsScreen} />
      <Tab.Screen name="ChatBot" component={ChatBotScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

function RootNavigator() {
  const { isLoading, user, signIn } = useAuth();
  if (isLoading) return null;
  const isAuthenticated = !!user;
  return (
    <Stack.Navigator>
      {isAuthenticated ? (
        <>
          <Stack.Screen name="Tabs" component={AppTabs} options={{ headerShown: false }} />
          <Stack.Screen name="ReportUpload" component={ReportUploadScreen} options={{ title: 'New Report' }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" options={{ headerShown: false }}>
            {(props) => <LoginScreen {...props} onLogin={signIn} />}
          </Stack.Screen>
          <Stack.Screen name="Register" options={{ title: 'Create Account' }}>
            {(props) => <RegisterScreen {...props} onRegister={signIn} />}
          </Stack.Screen>
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ReportsProvider>
        <LanguageProvider>
          <NavigationContainer theme={DefaultTheme}>
            <StatusBar style="auto" />
            <RootNavigator />
          </NavigationContainer>
        </LanguageProvider>
      </ReportsProvider>
    </AuthProvider>
  );
}
