import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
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
// import { LanguageProvider } from './src/screens/HomeScreen';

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
        <NavigationContainer theme={DefaultTheme}>
          <StatusBar style="auto" />
          <RootNavigator />
        </NavigationContainer>
      </ReportsProvider>
    </AuthProvider>
  );
}
