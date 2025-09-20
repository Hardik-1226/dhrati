import React, { useState, useContext, createContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Pressable, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import { useReports } from '../state/ReportsContext';
import { LANGUAGES, translations } from '../state/i18n';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');
  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}

export default function HomeScreen() {
  const navigation = useNavigation();
  const { reports = [], setRadiusFilter = () => {}, addRandomNearby = () => {} } = useReports() || {};
  const [showLangMenu, setShowLangMenu] = useState(false);

  // Provide fallback values if context is not available
  const langContext = useLang ? useLang() : { lang: 'en', setLang: () => {} };
  const lang = langContext?.lang || 'en';
  const setLang = langContext?.setLang || (() => {});
  const t = translations[lang] || translations.en;

  const applyNearby = async (radiusKm) => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const loc = await Location.getCurrentPositionAsync({});
    const center = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
    setRadiusFilter(center, radiusKm);
    addRandomNearby(center, radiusKm, 4);
    navigation.navigate('Reports');
  };

  // Get recent reports (last 5)
  const recentReports = reports.slice(0, 5);

  return (
    <View style={styles.container}>
      {/* Subtle background pattern */}
      <View style={styles.bgPattern} pointerEvents="none" />
      {/* Friendly greeting, logo, and language button with margin */}
      <View style={styles.topBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <MaterialCommunityIcons name="lifebuoy" size={32} color="#1976d2" style={{ marginRight: 4 }} />
        </View>
        <View style={styles.languageButtonContainer}>
          <TouchableOpacity
            style={styles.languageButton}
            onPress={() => setShowLangMenu((v) => !v)}
            activeOpacity={0.7}
          >
            <Text style={styles.languageButtonText}>
              {LANGUAGES.find((l) => l.code === lang)?.label || '🌐'} ▼
            </Text>
          </TouchableOpacity>
          {showLangMenu && (
            <View style={styles.languageMenu}>
              {LANGUAGES.map((l) => (
                <TouchableOpacity
                  key={l.code}
                  style={[
                    styles.languageMenuItem,
                    lang === l.code && styles.languageMenuItemActive,
                    { borderRadius: Math.random() > 0.5 ? 8 : 12 }, // a little imperfection
                  ]}
                  onPress={() => { setLang(l.code); setShowLangMenu(false); }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.languageMenuItemText}>{l.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.hero}>
          <Text style={styles.title}>Varunsetu</Text>
          <Text style={styles.subtitle}>Bridge of safety for indian posts</Text>
        </View>
        {/* Humanized Nearby Alerts Card */}
        <View style={styles.nearbyCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <MaterialCommunityIcons name="map-marker-radius" size={22} color="#ff7043" style={{ marginRight: 6 }} />
            <Text style={styles.nearbyCardTitle}>Nearby Alerts</Text>
          </View>
          <View style={styles.nearbyGrid}>
            {[5, 10, 25].map((km) => (
              <TouchableOpacity key={km} onPress={() => applyNearby(km)} style={styles.nearbyBtn}>
                <Text style={styles.nearbyText}>{km} km</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={() => { setRadiusFilter(null, null); navigation.navigate('Reports'); }} style={[styles.nearbyBtn, styles.allBtn]}>
              <Text style={styles.nearbyText}>All</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}> {t.recentReports}</Text>
          {recentReports.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>{t.noReports}</Text>
            </View>
          ) : (
            recentReports.map((report) => (
              <View key={report.id} style={styles.reportCard}>
                <View style={styles.reportHeader}>
                  <Text style={styles.reportUser}>{report.userName}</Text>
                  <Text style={styles.reportTime}>
                    {new Date(report.timestamp).toLocaleDateString()} {new Date(report.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </Text>
                </View>
                <Text style={styles.reportDescription} numberOfLines={2}>
                  {report.description}
                </Text>
                {report.media?.type === 'image' && (
                  <Image source={{ uri: report.media.url }} style={styles.reportImage} />
                )}
                <View style={styles.reportFooter}>
                  <Text style={styles.reportLocation}>
                     {report.location.latitude.toFixed(3)}, {report.location.longitude.toFixed(3)}
                  </Text>
                  {report.verified && (
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>✅ Verified</Text>
                    </View>
                  )}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
      {/* Floating + Button */}
      <Pressable 
        onPress={() => navigation.navigate('ReportUpload')} 
        style={styles.floatingButton}
        android_ripple={{ color: '#e3f2fd' }}
      >
        <Text style={styles.floatingButtonText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f7fb' },
  bgPattern: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.08,
    zIndex: 0,
    backgroundImage: 'repeating-linear-gradient(135deg, #b3c6e0 0px, #b3c6e0 2px, transparent 2px, transparent 24px)',
  },
  topBar: { marginTop: 28, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18 },
  languageButtonContainer: { marginTop: 8, alignItems: 'flex-end', zIndex: 10 },
  languageButton: { backgroundColor: '#fff', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 22, borderWidth: 1, borderColor: '#e0e7ef', elevation: 2, shadowColor: '#b0b8c1', shadowOpacity: 0.08, shadowRadius: 4 },
  languageButtonText: { color: '#374151', fontWeight: '700', fontSize: 16, fontFamily: 'Roboto Mono' },
  languageMenu: { position: 'absolute', top: 44, right: 0, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#e0e7ef', elevation: 4, minWidth: 120, shadowColor: '#b0b8c1', shadowOpacity: 0.12, shadowRadius: 8 },
  languageMenuItem: { paddingVertical: 12, paddingHorizontal: 18 },
  languageMenuItemActive: { backgroundColor: '#e3f2fd' },
  languageMenuItemText: { color: '#374151', fontSize: 15, fontFamily: 'Roboto Mono' },
  hero: { alignItems: 'center', paddingVertical: 36, paddingHorizontal: 16 },
  title: { fontSize: 38, fontWeight: '900', color: '#1a237e', marginBottom: 8, textAlign: 'center', fontFamily: 'Roboto Mono', letterSpacing: 1.2, textShadowColor: '#e3f2fd', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 3 },
  subtitle: { fontSize: 21, color: '#00796b', textAlign: 'center', fontWeight: '600', marginBottom: 20, fontFamily: 'Roboto Mono', fontStyle: 'italic' },
  scrollView: { flex: 1 },
  nearbyCard: { backgroundColor: '#fff', borderRadius: 18, padding: 18, marginHorizontal: 12, marginBottom: 24, borderWidth: 1, borderColor: '#e0e7ef', shadowColor: '#b0b8c1', shadowOpacity: 0.08, shadowRadius: 6, elevation: 2 },
  nearbyCardTitle: { fontSize: 19, fontWeight: '700', color: '#ff7043', fontFamily: 'Roboto Mono', letterSpacing: 0.2 },
  nearbySection: { paddingHorizontal: 18, marginBottom: 28 },
  sectionTitle: { fontSize: 21, fontWeight: '700', color: '#333', marginBottom: 16, fontFamily: 'Roboto Mono' },
  nearbyGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  nearbyBtn: { backgroundColor: '#e3f2fd', paddingVertical: 13, paddingHorizontal: 18, borderRadius: 14, alignItems: 'center', minWidth: 80, marginBottom: 8, borderWidth: 1, borderColor: '#b3c6e0', shadowColor: '#b0b8c1', shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 },
  allBtn: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#b3c6e0' },
  nearbyText: { color: '#1a237e', fontWeight: '600', fontSize: 15, fontFamily: 'Roboto Mono' },
  recentSection: { paddingHorizontal: 18, marginBottom: 28 },
  emptyState: { padding: 22, alignItems: 'center' },
  emptyText: { color: '#666', fontSize: 16, textAlign: 'center', fontFamily: 'Roboto Mono' },
  reportCard: { backgroundColor: '#fff', borderRadius: 14, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: '#e0e7ef', shadowColor: '#b0b8c1', shadowOpacity: 0.06, shadowRadius: 4, elevation: 1 },
  reportHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  reportUser: { fontSize: 16, fontWeight: '600', color: '#333', fontFamily: 'Roboto Mono' },
  reportTime: { fontSize: 12, color: '#666', fontFamily: 'Roboto Mono' },
  reportDescription: { fontSize: 14, color: '#333', marginBottom: 8, lineHeight: 20, fontFamily: 'Roboto Mono' },
  reportImage: { width: '100%', height: 120, borderRadius: 8, marginBottom: 8 },
  reportFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reportLocation: { fontSize: 12, color: '#666', fontFamily: 'Roboto Mono' },
  verifiedBadge: { backgroundColor: '#4CD964', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  verifiedText: { fontSize: 10, color: '#fff', fontWeight: '600', fontFamily: 'Roboto Mono' },
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1976d2',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
  },
  floatingButtonText: {
    fontSize: 26,
    color: '#fff',
    fontWeight: '400',
    fontFamily: 'Roboto Mono',
  },
});