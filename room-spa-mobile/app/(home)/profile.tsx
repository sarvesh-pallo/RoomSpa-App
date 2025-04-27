import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, TextInput, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/authContext';
import { API_BASE_URL } from '@env';

const Profile = () => {
  const router = useRouter();
  const { userData, authToken, refreshToken, logout, setUserData, selectedCountry, setSelectedCountry } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [showGenderModal, setShowGenderModal] = useState(false);

  const [formData, setFormData] = useState({
    name: userData?.name || '',
    email: userData?.email || '',
    phone: userData?.phone?.replace(selectedCountry?.callingCode || '', '') || '',
    gender: userData?.gender || 'Male',
    address: userData?.address?.street || '',
  });


  useEffect(() => {
    if (userData) {
      setFormData({
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone?.replace(selectedCountry?.callingCode || '', '') || '',
        gender: userData.gender || 'Male',
        address: userData.address?.street || '',
      });
    }
  }, [userData, selectedCountry]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      
      if (refreshToken) {
        const response = await fetch(`${API_BASE_URL}/logout/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            refresh_token: refreshToken
          }),
        });
        
        console.log('Logout response status:', response.status);
      }
      
      await logout();
      router.replace('/(auth)/login_selection');
    } catch (error) {
      console.error('Logout error:', error);
      await logout();
      router.replace('/(auth)/login_selection');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleUpdate = async () => {
    setIsUpdating(true);
    try {

        const updatedUserData = {
        name: formData.name,
        email: formData.email,
        phone_number: selectedCountry.callingCode + formData.phone,
        gender: formData.gender,
        address: {
          street: formData.address,
          city: userData?.address?.city || '',
          district: userData?.address?.district || '',
          country: userData?.address?.country || 'Thailand',
        },
      };


      const response = await fetch(`${API_BASE_URL}/profile/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify(updatedUserData),
      });

      if (response.ok) {

        setUserData({
          ...userData,
          name: formData.name,
          email: formData.email, 
          phone: selectedCountry.callingCode + formData.phone,
          gender: formData.gender,
          address: {
            ...userData?.address,
            street: formData.address,
          }
        });
        
        Alert.alert('Success', 'Profile updated successfully');
      } else {
        Alert.alert('Error', 'Failed to update profile');
      }
    } catch (error) {
      console.error('Update profile error:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsUpdating(false);
    }
  };

  const confirmLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Log Out",
          onPress: handleLogout,
          style: "destructive"
        }
      ]
    );
  };

  return (
    <View className="flex-1 bg-white">
      <ScrollView>
        <View className="px-4 pt-12">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={24} color="#333" />
            </TouchableOpacity>
            <Text className="text-lg font-bold">Edit Profile</Text>
            <View style={{ width: 24 }} />
          </View>


          <View className="items-center mt-8 mb-6">
            <View className="relative">
              <View className="w-32 h-32 rounded-full bg-blue-100 items-center justify-center overflow-hidden">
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
                className="absolute bottom-0 right-0 bg-primary w-8 h-8 rounded-full items-center justify-center"
              >
                <Ionicons name="pencil" size={16} color="white" />
              </TouchableOpacity>
            </View>
            <Text className="text-lg font-semibold mt-4">{userData?.name || 'User Name'}</Text>
          </View>


          <View className="mt-4 space-y-4 gap-4">
            <TextInput
              value={formData.email}
              onChangeText={(text) => setFormData({...formData, email: text})}
              placeholder="Email"
              className="border border-gray-200 rounded-lg p-4 bg-white text-black"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            
            <View className="flex-row">
              <TouchableOpacity 
                className="flex-row items-center border border-gray-200 rounded-lg px-3 bg-white" 
                style={{width: 70}}
              >
                <View className="w-6 h-6 overflow-hidden rounded-full border border-gray-100 mr-1">
                  <Image
                    source={{ uri: selectedCountry.flag }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                </View>
                <Text className="text-sm text-gray-700">{selectedCountry.callingCode}</Text>
                <Ionicons name="chevron-down" size={14} color="gray" className="ml-1" />
              </TouchableOpacity>
              
              <TextInput
                value={formData.phone}
                onChangeText={(text) => {

                  const digitsOnly = text.replace(/\D/g, '');
                  setFormData({...formData, phone: digitsOnly})
                }}
                placeholder="Your mobile number"
                className="flex-1 border border-gray-200 rounded-lg p-4 bg-white text-black ml-2"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
              />
            </View>
            
            <TouchableOpacity 
              onPress={() => setShowGenderModal(true)}
              className="flex-row justify-between items-center border border-gray-200 rounded-lg p-4 bg-white"
            >
              <Text className="text-black">{formData.gender}</Text>
              <Ionicons name="chevron-down" size={18} color="gray" />
            </TouchableOpacity>
            
            <TextInput
              value={formData.address}
              onChangeText={(text) => setFormData({...formData, address: text})}
              placeholder="Address"
              className="border border-gray-200 rounded-lg p-4 bg-white text-black"
              placeholderTextColor="#999"
              multiline={true}
              numberOfLines={2}
            />
          </View>


          <TouchableOpacity
            onPress={handleUpdate}
            disabled={isUpdating}
            className="bg-primary rounded-lg mt-8 py-4"
          >
            {isUpdating ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text className="text-white text-center font-semibold">Update</Text>
            )}
          </TouchableOpacity>


          <TouchableOpacity 
            onPress={confirmLogout}
            disabled={isLoggingOut}
            className="mt-8 mb-6 bg-red-50 py-4 rounded-lg border border-red-200"
          >
            {isLoggingOut ? (
              <ActivityIndicator color="#EF4444" size="small" />
            ) : (
              <View className="flex-row justify-center items-center">
                <Ionicons name="log-out-outline" size={20} color="#EF4444" />
                <Text className="text-red-500 font-medium ml-2">Log Out</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>


      <View className="flex-row justify-around items-center bg-white py-3 border-t border-gray-200">
        <TouchableOpacity 
          className="items-center"
          onPress={() => router.push('/(home)/home')}
        >
          <Ionicons name="home-outline" size={24} color="gray" />
          <Text className="text-xs mt-1 text-gray-500">Home</Text>
        </TouchableOpacity>
        
        <TouchableOpacity className="items-center">
          <Ionicons name="heart-outline" size={24} color="gray" />
          <Text className="text-xs mt-1 text-gray-500">Services</Text>
        </TouchableOpacity>
        
        <TouchableOpacity className="items-center -mt-16">
          <View className="relative flex items-center justify-center">
            <MaterialCommunityIcons name="hexagon" size={85} color="#9E39BF" />
            <Ionicons 
              name="wallet-outline" 
              size={28} 
              color="white" 
              style={{ position: 'absolute' }}
            />
          </View>
          <Text className="text-xs font-bold text-primary">Wallet</Text>
        </TouchableOpacity>
        
        <TouchableOpacity className="items-center">
          <Ionicons name="pricetags-outline" size={24} color="gray" />
          <Text className="text-xs mt-1 text-gray-500">Offer</Text>
        </TouchableOpacity>
        
        <TouchableOpacity className="items-center">
          <Ionicons name="person" size={24} color="#9E39BF" />
          <Text className="text-xs mt-1 text-primary">Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Profile;