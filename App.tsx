import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  StatusBar,
  PermissionsAndroid,
  Platform,
} from 'react-native';
// Import from the new library
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  launchCamera,
  launchImageLibrary,
  ImagePickerResponse,
} from 'react-native-image-picker';

const App = () => {
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const handleResponse = (response: ImagePickerResponse) => {
    if (response.didCancel) {
      console.log('User cancelled');
    } else if (response.errorCode) {
      console.log('Error: ', response.errorMessage);
    } else if (response.assets && response.assets.length > 0) {
      setPhotoUri(response.assets[0].uri ?? null);
    }
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message:
              'App needs access to your camera to take beautiful photos.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true; // iOS handles this via Info.plist automatically
  };

  const onCameraPress = async () => {
    const hasPermission = await requestCameraPermission();

    if (hasPermission) {
      await launchCamera(
        {
          mediaType: 'photo',
          quality: 1,
          saveToPhotos: true,
        },
        handleResponse,
      );
    } else {
      console.log('Camera permission denied');
    }
  };

  const requestGalleryPermission = async () => {
    if (Platform.OS === 'android') {
      // Android 13+ uses READ_MEDIA_IMAGES
      if (Number(Platform.Version) >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        // Older versions use READ_EXTERNAL_STORAGE
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
    }
    return true;
  };

  const onLibraryPress = async () => {
    // Often on modern Android, you can skip this check and launchImageLibrary will just work,
    // but if you want to be 100% safe:
    const hasPermission = await requestGalleryPermission();
    if (hasPermission) {
      await launchImageLibrary({ mediaType: 'photo', quality: 1 }, handleResponse);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

        <Text style={styles.title}>Modern RN Photo Picker</Text>

        <View style={styles.imageFrame}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.image} />
          ) : (
            <Text style={styles.placeholderText}>No Image Selected</Text>
          )}
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.camBtn]}
            onPress={onCameraPress}
          >
            <Text style={styles.buttonText}>Camera</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.libBtn]}
            onPress={onLibraryPress}
          >
            <Text style={styles.buttonText}>Gallery</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 40,
    color: '#1A1A1A',
  },
  imageFrame: {
    width: 320,
    height: 320,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  placeholderText: { color: '#9CA3AF', fontSize: 16 },
  buttonContainer: { flexDirection: 'row', marginTop: 50 },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 28,
    marginHorizontal: 10,
    borderRadius: 16,
    elevation: 4,
  },
  camBtn: { backgroundColor: '#6366F1' },
  libBtn: { backgroundColor: '#10B981' },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});

export default App;
