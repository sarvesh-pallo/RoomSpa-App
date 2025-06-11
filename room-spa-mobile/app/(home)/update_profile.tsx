import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, TextInput, ScrollView, ActivityIndicator, Alert, Modal, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/authContext';
import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { apiRequestWithRefresh } from '../../services/apiClient';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { getUserData } from '../../services/storageService';
import { uploadProfilePicture } from '../../services/imageUploadService';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('UpdateProfile API_BASE_URL:', API_BASE_URL);

const openSettings = () => {
  Linking.openSettings();
};

const UpdateProfile = () => {  const router = useRouter();
  const { userData, authToken, setUserData } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showGenderModal, setShowGenderModal] = useState(false);
  const [showImagePickerOptions, setShowImagePickerOptions] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{ latitude: string; longitude: string } | null>(null);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  const [formData, setFormData] = useState({
    name: userData?.name || '',
    gender: userData?.gender ? userData.gender.charAt(0).toUpperCase() + userData.gender.slice(1).toLowerCase() : 'Male',
    address: userData?.address && Array.isArray(userData.address) && userData.address[0]?.address || '',
  });
  
  const [initialData] = useState({
    name: userData?.name || '',
    gender: userData?.gender ? userData.gender.charAt(0).toUpperCase() + userData.gender.slice(1).toLowerCase() : 'Male',
    address: userData?.address && Array.isArray(userData.address) && userData.address[0]?.address || '',
  });

  const hasChanges = 
    formData.name !== initialData.name ||
    formData.gender !== initialData.gender ||
    formData.address !== initialData.address;
  const getCurrentLocation = async () => {
    Alert.alert(
      "Update Location",
      "Would you like to use your current location?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Use Current Location",
          onPress: async () => {
            try {
              setIsDetectingLocation(true);
              const { status } = await Location.requestForegroundPermissionsAsync();
              
              if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Please allow location access to update your address.', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Open Settings', onPress: () => openSettings() }
                ]);
                setIsDetectingLocation(false);
                return;
              }
              
              const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High
              });
              
              const formattedLatitude = Number(location.coords.latitude).toFixed(6);
              const formattedLongitude = Number(location.coords.longitude).toFixed(6);
              
              setCurrentLocation({
                latitude: formattedLatitude,
                longitude: formattedLongitude
              });

              const result = await Location.reverseGeocodeAsync({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude
              });

              if (result && result[0]) {
                const address = result[0];
                const fullAddress = [
                  address.street,
                  address.district,
                  address.city,
                  address.region,
                  address.postalCode,
                  address.country
                ].filter(Boolean).join(', ');

                setFormData(prev => ({
                  ...prev,
                  address: fullAddress
                }));
              }
            } catch (error) {
              console.error('Error getting location:', error);
              Alert.alert('Error', 'Failed to get current location. Please try again.');
            } finally {
              setIsDetectingLocation(false);
            }
          }
        }
      ]
    );
  };
  const handleUpdate = async () => {
    if (!hasChanges) return;
    
    setIsUpdating(true);
    try {
      let success = true;


      if (formData.name !== initialData.name || formData.gender !== initialData.gender) {
        const profileResponse = await apiRequestWithRefresh(
          `${API_BASE_URL}/update-profile/`,
          'PUT',
          {
            name: formData.name,
            gender: formData.gender.toLowerCase(),
            email: userData?.email,
            phone_number: userData?.phone_number,
            consent: true
          },
          authToken || ""
        );
        success = success && profileResponse.success;
      }


      if (formData.address !== initialData.address && userData?.address?.[0]?.id) {
        const addressResponse = await apiRequestWithRefresh(
          `${API_BASE_URL}/customer/address/${userData.address[0].id}/`,
          'PUT',
          {
            name: "Home",
            address: formData.address,
            latitude: currentLocation?.latitude || userData.address[0].latitude,
            longitude: currentLocation?.longitude || userData.address[0].longitude
          },
          authToken || ""
        );
        success = success && addressResponse.success;
      }      
      
      if (success) {

        const profileResponse = await apiRequestWithRefresh(
          `${API_BASE_URL}/user-profile/`,
          'GET',
          undefined,
          authToken || ""
        );

        if (!profileResponse.success || !profileResponse.data) {
          throw new Error('Failed to fetch profile data');
        }


        const addressResponse = await apiRequestWithRefresh(
          `${API_BASE_URL}/customer/address/`,
          'GET',
          undefined,
          authToken || ""
        );

        const userData = profileResponse.data.user || profileResponse.data;
        const rawAddressData = addressResponse.success ? addressResponse.data : [];

        const formattedAddress = (Array.isArray(rawAddressData) ? rawAddressData : [rawAddressData])
          .filter((addr: any): addr is NonNullable<typeof addr> => {
            return addr && typeof addr === 'object';
          })          .map(addr => ({
            id: addr.id || undefined,
            name: addr.name || "Home",
            address: addr.address || "",
            latitude: String(addr.latitude || "0"),
            longitude: String(addr.longitude || "0")
          }));


          const existingUserData = await getUserData();

        setUserData({
          name: userData.name || '',
          email: userData.email || '',
          phone_number: userData.phone_number || '',
          country_code: parseInt(String(userData.country_code)) || 0,
          number: parseInt(String(userData.number)) || 0,
          gender: userData.gender || 'Male',
          role: userData.role || '',
          profileImage: existingUserData?.profileImage || profileResponse.data.pictures?.profile_picture || null,
          address: formattedAddress
        });

        Alert.alert('Success', 'Profile updated successfully', [
          { 
            text: 'OK', 
            onPress: () => {
              router.replace('/(home)/profile');
            }
          }
        ]);
      } else {
        Alert.alert('Error', 'Failed to update profile');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleProfileImagePick = () => {
    setShowImagePickerOptions(true);
  };

  const handlePickFromLibrary = async () => {
    try {
      setShowImagePickerOptions(false);
      setLoading(true);

      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please allow access to your photos to set a profile picture.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => openSettings() }
          ]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
        base64: false,
        exif: false, 
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        processSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'There was an error selecting the image from your library.');
    } finally {
      setLoading(false);
    }
  };

  const handleTakePicture = async () => {
    try {
      setShowImagePickerOptions(false);
      setLoading(true);

      const { status } = await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please allow access to your camera to take a profile picture.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => openSettings() }
          ]
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
        base64: false,
        exif: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        processSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'There was an error taking a picture.');
    } finally {
      setLoading(false);
    }
  };

  interface UserData {
    name: string;
    email: string;
    phone_number: string;
    country_code: number;
    number: number;
    gender: string;
    role: string;
    profileImage: string | null;
    address: Array<{
      id?: number;
      name: string;
      address: string;
      latitude: string;
      longitude: string;
    }>;
  }
  const processSelectedImage = async (imageUri: string) => {
    try {
      setLoading(true);
      
      const uploadResult = await uploadProfilePicture(imageUri);
      
      if (uploadResult.success && uploadResult.data) {
        const profilePictureUrl = uploadResult.data.profile_picture || uploadResult.data.url;
        
        if (profilePictureUrl) {

          const profileResponse = await apiRequestWithRefresh(
            `${API_BASE_URL}/user-profile/`,
            'GET',
            undefined,
            authToken || ""
          );

          if (profileResponse.success && profileResponse.data) {
            setUserData({
              ...userData,
              profileImage: profilePictureUrl
            } as UserData);
          }
          Alert.alert('Success', 'Profile picture updated successfully');
        } else {
          Alert.alert('Warning', 'Profile picture uploaded but URL not received.');
        }
      } else {
        let errorMessage = uploadResult.error || 'Could not upload the profile picture.';
        
        if (errorMessage.toLowerCase().includes('file size')) {
          errorMessage = 'The selected image is too large. Please choose a smaller image or take a new photo.';
        }
        
        Alert.alert('Upload Failed', errorMessage);
      }
    } catch (error) {
      Alert.alert('Error', 'There was an error processing the image.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <ScrollView>
        <View className="px-4 pt-12">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity 
              className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm"
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={22} color="#333" />
            </TouchableOpacity>
            <Text className="text-lg font-bold">Update Profile</Text>
            <View style={{ width: 24 }} />
          </View>

          <View className="items-center mt-8 mb-6">
            <View className="relative">
              <View className="w-32 h-32 rounded-full bg-blue-100 border border-primary items-center justify-center overflow-hidden">
                {userData?.profileImage ? (
                  <Image
                    source={{ uri: userData.profileImage }}
                    className="w-full h-full"
                  />
                ) : (
                  <Image
                    source={require('../../assets/images/auth/therapist.png')}
                    className="w-20 h-20"
                  />
                )}
              </View>
              <TouchableOpacity
                onPress={handleProfileImagePick}
                className="absolute bottom-0 right-0 bg-primary w-8 h-8 rounded-full items-center justify-center"
              >
                <Ionicons name="camera" size={16} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {loading && (
            <View className="absolute inset-0 flex items-center justify-center bg-black/30 z-50">
              <ActivityIndicator size="large" color="#9E39BF" />
              <Text className="text-center mt-2">Processing...</Text>
            </View>
          )}

          <View className="mt-4 space-y-4 gap-4">
            <TextInput
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="Name"
              className="border border-gray-200 rounded-lg p-4 bg-white text-black"
              placeholderTextColor="#999"
            />              
            <TouchableOpacity
              onPress={() => setShowGenderModal(true)}
              className="flex-row justify-between items-center border border-gray-200 rounded-lg p-4 bg-white"
            >
              <Text className="text-black">{formData.gender || 'Select Gender'}</Text>
              <Ionicons name="chevron-down" size={18} color="gray" />
            </TouchableOpacity>               
             <TouchableOpacity
              onPress={getCurrentLocation}
              disabled={isDetectingLocation}
              className="flex-row justify-between items-center border border-gray-200 rounded-lg p-4 bg-white"
            >
              <View className="flex-1 mr-2">
                <Text className="text-sm text-gray-500 mb-1">Current Address</Text>
                {isDetectingLocation ? (
                  <View className="flex-row items-center">
                    <ActivityIndicator size="small" color="#9E39BF" />
                    <Text className="text-gray-500 ml-2">Detecting location...</Text>
                  </View>
                ) : (
                  <Text className="text-black">
                    {formData.address || 'Tap to update your location'}
                  </Text>
                )}
              </View>
              <Ionicons name="location" size={24} color={isDetectingLocation ? "#cccccc" : "#9E39BF"} />
            </TouchableOpacity>
          </View>          
          <TouchableOpacity
            onPress={handleUpdate}
            disabled={isUpdating || !hasChanges}
            className={`rounded-lg mt-8 py-4 mb-6 ${hasChanges ? 'bg-primary' : 'bg-gray-300'}`}
          >
            {isUpdating ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text className="text-white text-center font-semibold">{hasChanges ? 'Update' : 'No Changes'}</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>      
      <Modal
        visible={showGenderModal}
        transparent={true}
        animationType="slide"
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-2xl p-4">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-semibold">Select Gender</Text>
              <TouchableOpacity onPress={() => setShowGenderModal(false)}>
                <Ionicons name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => {
                setFormData({ ...formData, gender: 'Male' });
                setShowGenderModal(false);
              }}
              className="py-3 border-b border-gray-100"
            >
              <Text className="text-base">Male</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setFormData({ ...formData, gender: 'Female' });
                setShowGenderModal(false);
              }}
              className="py-3"
            >
              <Text className="text-base">Female</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showImagePickerOptions}
        transparent={true}
        animationType="slide"
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-2xl p-4">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-semibold">Select Image Source</Text>
              <TouchableOpacity onPress={() => setShowImagePickerOptions(false)}>
                <Ionicons name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={handlePickFromLibrary}
              className="py-3 border-b border-gray-100"
            >
              <Text className="text-base">Choose from Library</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleTakePicture}
              className="py-3 border-b border-gray-100"
            >
              <Text className="text-base">Take a Picture</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default UpdateProfile;
