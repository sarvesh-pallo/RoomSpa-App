import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { uploadTherapistPictures } from '../services/imageUploadService';
import { useAuth } from '../context/authContext';

interface TherapistPictures {
  profilePicture: string | null;
  certificate: string | null;
  nationalId: string | null;
  additionalPictures: (string | null)[];
}

interface TherapistProfilePicturesProps {
  initialPictures?: TherapistPictures;
  onPicturesUpdated?: (pictures: TherapistPictures) => void;
}

const TherapistProfilePictures = ({ 
  initialPictures,
  onPicturesUpdated 
}: TherapistProfilePicturesProps) => {
  const { userData, setUserData } = useAuth();
  
  const [picturesData, setPicturesData] = useState<TherapistPictures>({
    profilePicture: initialPictures?.profilePicture || null,
    certificate: initialPictures?.certificate || null,
    nationalId: initialPictures?.nationalId || null,
    additionalPictures: initialPictures?.additionalPictures || [null, null, null, null],
  });
  
  const [loading, setLoading] = useState(false);

<<<<<<< HEAD
  // Handle image selection
=======

>>>>>>> cb58f6e (latest)
  const handleImagePicker = async (field: 'profilePicture' | 'certificate' | 'nationalId' | number) => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Permission Required', 'We need camera roll permissions to upload images');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedImage = result.assets[0].uri;

        if (field === 'profilePicture') {
          setPicturesData(prev => ({ ...prev, profilePicture: selectedImage }));
        } else if (field === 'certificate') {
          setPicturesData(prev => ({ ...prev, certificate: selectedImage }));
        } else if (field === 'nationalId') {
          setPicturesData(prev => ({ ...prev, nationalId: selectedImage }));
        } else if (typeof field === 'number') {
<<<<<<< HEAD
          // For additional pictures
=======

>>>>>>> cb58f6e (latest)
          const updatedPictures = [...picturesData.additionalPictures];
          updatedPictures[field] = selectedImage;
          setPicturesData(prev => ({ ...prev, additionalPictures: updatedPictures }));
        }
      }
    } catch (error) {
      console.error('Error selecting image:', error);
      Alert.alert('Error', 'Error selecting image. Please try again.');
    }
  };

  const handleSaveImages = async () => {
    try {
      setLoading(true);
      
<<<<<<< HEAD
      // Filter out null values from additionalPictures
=======

>>>>>>> cb58f6e (latest)
      const validAdditionalPictures = picturesData.additionalPictures.filter(
        (pic): pic is string => pic !== null
      );
      
      const uploadResponse = await uploadTherapistPictures({
        profilePicture: picturesData.profilePicture || undefined,
        certificate: picturesData.certificate || undefined, 
        nationalId: picturesData.nationalId || undefined,
        additionalPictures: validAdditionalPictures.length > 0 ? validAdditionalPictures : undefined
      });
      
      if (uploadResponse.success) {
        if (onPicturesUpdated) {
          onPicturesUpdated(picturesData);
        }
        
<<<<<<< HEAD
        // Update userData context if it exists
=======

>>>>>>> cb58f6e (latest)
        if (userData?.therapistData) {
          setUserData({
            ...userData,
            therapistData: {
              ...userData.therapistData,
              pictures: picturesData
            }
          });
        }
        
        Alert.alert('Success', 'Your pictures have been updated successfully');
      } else {
        Alert.alert('Error', uploadResponse.error || 'Failed to upload images. Please try again.');
      }
    } catch (error) {
      console.error('Error saving images:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'An error occurred while saving your pictures');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <Text className="font-bold text-lg mb-4">Profile Picture</Text>
      <View className="mt-2 items-center">
        <View className="items-center">
          <TouchableOpacity
            onPress={() => handleImagePicker('profilePicture')}
            className="relative mb-6"
          >
            {picturesData.profilePicture ? (
              <View>
                <Image
                  source={{ uri: picturesData.profilePicture }}
                  className="w-48 h-48 rounded-md"
                  resizeMode="cover"
                />
                <View className="absolute -bottom-4 left-[65px] bg-primary w-10 h-10 rounded-full items-center justify-center">
                  <Ionicons name="camera" size={16} color="white" />
                </View>
              </View>
            ) : (
              <View>
                <View className="w-48 h-48 rounded-md bg-gray-200 items-center justify-center">
                  <Ionicons name="person" size={64} color="#9CA3AF" />
                </View>
                <View className="absolute -bottom-4 left-[65px] bg-primary w-10 h-10 rounded-full items-center justify-center">
                  <Ionicons name="camera" size={16} color="white" />
                </View>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <Text className="font-bold text-lg my-4 self-start">Additional Pictures</Text>

        {picturesData.additionalPictures.map((pic, index) => (
          <View key={`add-pic-${index}`} className="flex-row items-center mb-4 w-full border border-gray-200 rounded-lg bg-gray-50">
            <TouchableOpacity
              onPress={() => handleImagePicker(index)}
              className="bg-primary py-3 px-4 rounded-l-md mr-2"
            >
              <Text className="text-white font-medium">Choose File</Text>
            </TouchableOpacity>

            <Text className="text-gray-400 flex-1 truncate">
              {pic ? pic.split('/').pop() : 'No File Selected'}
            </Text>
            
            {pic && (
              <TouchableOpacity 
                onPress={() => {
                  const updatedPics = [...picturesData.additionalPictures];
                  updatedPics[index] = null;
                  setPicturesData(prev => ({ ...prev, additionalPictures: updatedPics }));
                }}
                className="pr-3"
              >
                <Ionicons name="close-circle" size={20} color="gray" />
              </TouchableOpacity>
            )}
          </View>
        ))}

        <Text className="font-semibold text-lg mt-6 mb-4 self-start">Document Verification</Text>

        <Text className="mb-2 self-start">Certificate</Text>
        <View className="flex-row items-center mb-4 w-full border border-gray-200 rounded-lg bg-gray-50">
          <TouchableOpacity
            onPress={() => handleImagePicker('certificate')}
            className="bg-primary py-3 px-4 rounded-l-md mr-2"
          >
            <Text className="text-white font-medium">Choose File</Text>
          </TouchableOpacity>

          <Text className="text-gray-400 flex-1 truncate">
            {picturesData.certificate ? picturesData.certificate.split('/').pop() : 'No File Selected'}
          </Text>
          
          {picturesData.certificate && (
            <TouchableOpacity 
              onPress={() => setPicturesData(prev => ({ ...prev, certificate: null }))}
              className="pr-3"
            >
              <Ionicons name="close-circle" size={20} color="gray" />
            </TouchableOpacity>
          )}
        </View>

        <Text className="mb-2 self-start">National ID</Text>
        <View className="flex-row items-center mb-4 w-full border border-gray-200 rounded-lg bg-gray-50">
          <TouchableOpacity
            onPress={() => handleImagePicker('nationalId')}
            className="bg-primary py-3 px-4 rounded-l-md mr-2"
          >
            <Text className="text-white font-medium">Choose File</Text>
          </TouchableOpacity>

          <Text className="text-gray-400 flex-1 truncate">
            {picturesData.nationalId ? picturesData.nationalId.split('/').pop() : 'No File Selected'}
          </Text>
          
          {picturesData.nationalId && (
            <TouchableOpacity 
              onPress={() => setPicturesData(prev => ({ ...prev, nationalId: null }))}
              className="pr-3"
            >
              <Ionicons name="close-circle" size={20} color="gray" />
            </TouchableOpacity>
          )}
        </View>
        
        <TouchableOpacity
          onPress={handleSaveImages}
          disabled={loading}
          className="bg-primary w-full rounded-lg py-4 mt-6"
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white text-center text-lg font-medium">
              Save Images
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default TherapistProfilePictures;