import { useState } from 'react';
import { View, Text, TextInput, Image, StyleSheet, Alert, ScrollView, Pressable } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useReports } from '../state/ReportsContext';
import { sendReport, uploadImage, sendMultiReport } from '../services/api';
import { useAuth } from '../state/AuthContext';

export default function ReportUploadScreen({ navigation }) {
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [location, setLocation] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addReport } = useReports();

  const pickImage = async () => {
    try {
      Alert.alert(
        'Select Image',
        'Choose an option',
        [
          { text: 'Camera', onPress: () => takePhoto() },
          { text: 'Gallery', onPress: () => pickFromGallery() },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    } catch (error) {
      console.error('Error showing image options:', error);
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Sorry, we need camera permissions to take photos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const pickFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Sorry, we need camera roll permissions to pick images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const getLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Location permission is required to tag your report.');
      return;
    }
    const loc = await Location.getCurrentPositionAsync({});
    setLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
  };

  const { user } = useAuth();
  
  const submit = async () => {
    if (!description) {
      Alert.alert('Missing description', 'Please describe the hazard.');
      return;
    }
    if (!location) {
      Alert.alert('Missing location', 'Please get your current location first.');
      return;
    }
    setIsSubmitting(true);
    try {
      let imageUrl = imageUri;
      // Optionally upload image to backend and get URL
      // imageUrl = await uploadImage(imageUri);

      // Prepare data for multi-report API
      const reportPayload = {
        text: description,
        location: location,
        image: imageUrl,
        time: Date.now(),
        latitude: location.latitude,
        longitude: location.longitude
      };
      // Call multi-report API
      await sendMultiReport(reportPayload);
      // Add to local state
      addReport({
        userName: user?.username || 'anonymous',
        timestamp: reportPayload.time,
        description,
        eventType: 'Report',
        sentiment: 0,
        location,
        media: imageUrl ? { type: 'image', url: imageUrl } : null,
      });
      Alert.alert('Success', 'Your report has been submitted successfully!');
      navigation.goBack();
    } catch (error) {
      console.error('Submit Error:', error);
      Alert.alert('Error', 'Failed to submit report. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Report Hazard</Text>
      
      <Text style={styles.label}>Description</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Describe the hazard..."
        style={styles.input}
        multiline
        numberOfLines={4}
      />
      
      <Pressable onPress={pickImage} style={styles.imageBtn}>
        <Text style={styles.imageBtnText}>📷 Pick Image</Text>
      </Pressable>
      
      {imageUri && (
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.preview} />
          <View style={styles.imageInfo}>
            <Text style={styles.imageInfoText}>
              ✅ Image selected (stored locally)
            </Text>
            <Text style={styles.imageSizeText}>
              Image URI will be sent to backend for reference
            </Text>
          </View>
          <Pressable onPress={() => setImageUri(null)} style={styles.removeImageBtn}>
            <Text style={styles.removeImageText}>✕ Remove</Text>
          </Pressable>
        </View>
      )}
      
      <Pressable onPress={getLocation} style={styles.locationBtn}>
        <Text style={styles.locationBtnText}>
          📍 {location ? `Location: ${location.latitude.toFixed(3)}, ${location.longitude.toFixed(3)}` : 'Get Current Location'}
        </Text>
      </Pressable>
      
      <Pressable 
        onPress={submit} 
        style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
        disabled={isSubmitting}
      >
        <Text style={styles.submitBtnText}>
          {isSubmitting ? 'Submitting...' : 'Submit Report'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#ffffff' },
  title: { fontSize: 24, fontWeight: '700', color: '#333', marginBottom: 20, textAlign: 'center' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ddd', backgroundColor: '#f9f9f9', color: '#333', borderRadius: 12, padding: 12, minHeight: 100, marginBottom: 16, textAlignVertical: 'top' },
  imageBtn: { backgroundColor: '#f0f0f0', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: '#ddd' },
  imageBtnText: { color: '#333', fontSize: 16 },
  imageContainer: { marginBottom: 16 },
  preview: { width: '100%', height: 200, borderRadius: 12, marginBottom: 8 },
  imageInfo: { backgroundColor: '#E8F5E8', padding: 8, borderRadius: 8, marginBottom: 8 },
  imageInfoText: { color: '#2E7D32', fontSize: 14, fontWeight: '600' },
  imageSizeText: { color: '#666', fontSize: 12, marginTop: 2 },
  removeImageBtn: { backgroundColor: '#FF3B30', padding: 8, borderRadius: 8, alignItems: 'center' },
  removeImageText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  locationBtn: { backgroundColor: '#f0f0f0', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: '#ddd' },
  locationBtnText: { color: '#333', fontSize: 16 },
  submitBtn: { backgroundColor: '#007AFF', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  submitBtnDisabled: { backgroundColor: '#ccc' },
  submitBtnText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});