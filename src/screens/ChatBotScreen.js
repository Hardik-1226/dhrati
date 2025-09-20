import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet, Alert } from 'react-native';

const safetyTips = [
  "🚨 If you see an oil spill, stay away and report immediately",
  "🌊 During storms, avoid coastal areas and check weather alerts",
  "🐟 Report fish kills to local marine authorities",
  "🌱 Algae blooms can be toxic - don't swim in affected waters",
  "📱 Always carry emergency contact numbers",
  "🧴 Use reef-safe sunscreen to protect marine life",
  "🗑️ Never litter - plastic kills marine animals",
  "🏖️ Respect marine protected areas and wildlife"
];

const helplineNumbers = [
  "Coast Guard Emergency: 911",
  "Marine Pollution Hotline: 1-800-424-8802",
  "National Response Center: 1-800-424-8802",
  "Local Marine Patrol: Check your area"
];

const appGuide = [
  "📝 Report Hazards: Use the Report button to submit incidents",
  "📍 Location Services: Allow location access for accurate reporting",
  "📊 Dashboard: View real-time hazard maps and statistics",
  "🔍 Nearby Alerts: Check incidents within 5km, 10km, or 25km",
  "✅ Verification: Reports are verified by officials",
  "📱 Notifications: Get alerts for nearby hazards",
  "👥 Community: Help protect our oceans together"
];

export default function ChatBotScreen() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hi! I'm your Ocean Safety Assistant. How can I help you today?", isBot: true }
  ]);
  const [inputText, setInputText] = useState('');

  const sendMessage = () => {
    if (!inputText.trim()) return;
    
    const userMessage = { id: Date.now(), text: inputText, isBot: false };
    setMessages(prev => [...prev, userMessage]);
    
    // Simple bot responses
    const response = getBotResponse(inputText.toLowerCase());
    const botMessage = { id: Date.now() + 1, text: response, isBot: true };
    
    setTimeout(() => {
      setMessages(prev => [...prev, botMessage]);
    }, 1000);
    
    setInputText('');
  };

  const getBotResponse = (input) => {
    if (input.includes('help') || input.includes('guide')) {
      return "Here's how to use the app:\n\n" + appGuide.join('\n');
    }
    if (input.includes('safety') || input.includes('safe')) {
      return "Safety tips for ocean hazards:\n\n" + safetyTips.join('\n');
    }
    if (input.includes('emergency') || input.includes('helpline')) {
      return "Emergency contacts:\n\n" + helplineNumbers.join('\n');
    }
    if (input.includes('report') || input.includes('hazard')) {
      return "To report a hazard:\n1. Tap 'Report Hazard' button\n2. Select hazard type and severity\n3. Add description and photo\n4. Get your location\n5. Submit the report";
    }
    if (input.includes('dashboard') || input.includes('map')) {
      return "The dashboard shows:\n• Real-time hazard map\n• Heatmap of incidents\n• Verification statistics\n• Hazard seriousness score\n• Filter by verified reports";
    }
    return "I can help with:\n• Safety tips\n• App guide\n• Emergency contacts\n• Reporting hazards\n• Dashboard features\n\nWhat would you like to know?";
  };

  const quickActions = [
    { label: "Safety Tips", action: () => setInputText("safety tips") },
    { label: "App Guide", action: () => setInputText("app guide") },
    { label: "Emergency", action: () => setInputText("emergency contacts") },
    { label: "Report Help", action: () => setInputText("how to report") }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🤖 Safety Assistant</Text>
        <Text style={styles.headerSubtitle}>Your ocean safety guide</Text>
      </View>
      
      <ScrollView style={styles.messagesContainer}>
        {messages.map((message) => (
          <View key={message.id} style={[styles.message, message.isBot ? styles.botMessage : styles.userMessage]}>
            <Text style={[styles.messageText, message.isBot ? styles.botText : styles.userText]}>
              {message.text}
            </Text>
          </View>
        ))}
      </ScrollView>
      
      <View style={styles.quickActionsContainer}>
        <Text style={styles.quickActionsTitle}>Quick Actions:</Text>
        <View style={styles.quickActionsRow}>
          {quickActions.map((action, index) => (
            <Pressable key={index} onPress={action.action} style={styles.quickActionBtn}>
              <Text style={styles.quickActionText}>{action.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      
      <View style={styles.inputContainer}>
        <TextInput
          value={inputText}
          onChangeText={setInputText}
          placeholder="Ask me anything about ocean safety..."
          style={styles.textInput}
          multiline
        />
        <Pressable onPress={sendMessage} style={styles.sendBtn}>
          <Text style={styles.sendBtnText}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  header: { padding: 16, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#333', marginBottom: 4 },
  headerSubtitle: { fontSize: 14, color: '#666' },
  messagesContainer: { flex: 1, padding: 16 },
  message: { marginBottom: 12, maxWidth: '80%' },
  botMessage: { alignSelf: 'flex-start' },
  userMessage: { alignSelf: 'flex-end' },
  messageText: { padding: 12, borderRadius: 12, fontSize: 14 },
  botText: { backgroundColor: '#f9f9f9', color: '#333', borderWidth: 1, borderColor: '#ddd' },
  userText: { backgroundColor: '#007AFF', color: '#fff' },
  quickActionsContainer: { padding: 16, borderTopWidth: 1, borderTopColor: '#ddd' },
  quickActionsTitle: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  quickActionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickActionBtn: { backgroundColor: '#f0f0f0', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#ddd' },
  quickActionText: { color: '#333', fontSize: 12 },
  inputContainer: { flexDirection: 'row', padding: 16, alignItems: 'flex-end', borderTopWidth: 1, borderTopColor: '#ddd' },
  textInput: { flex: 1, backgroundColor: '#f9f9f9', color: '#333', borderRadius: 12, padding: 12, marginRight: 12, maxHeight: 100, borderWidth: 1, borderColor: '#ddd' },
  sendBtn: { backgroundColor: '#007AFF', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 },
  sendBtnText: { color: '#fff', fontWeight: '600' },
});
