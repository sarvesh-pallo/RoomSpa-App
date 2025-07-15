import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/authContext';
import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import BottomTabBar from '../../components/BottomTabBar';
import { apiRequestWithRefresh } from '../../services/apiClient';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('Profile API_BASE_URL:', API_BASE_URL);

interface ProfileAddress {
  id: number;
  name: string;
  address: string;
  latitude: string;
  longitude: string;
}

interface UserProfile {
  user: {
    name: string;
    email: string;
    phone_number: string;
    country_code: string;
    number: string;
    gender: string;
    role: string;
  };
  status: {
    verification_status: boolean;
    consent: boolean;
  };
  pictures: {
    profile_picture: string;
    more_pictures: string[];
    certificate: string | null;
    national_id: string | null;
  };
  address: ProfileAddress[];
  is_onboarding_required: boolean;
}

const Profile = () => {
  const router = useRouter();
  const { userData, authToken, refreshToken, logout, setUserData } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<UserProfile | null>(null);

  useEffect(() => {
    fetchProfile();
    fetchUserAddress();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await apiRequestWithRefresh(
        `${API_BASE_URL}/user-profile/`,
        'GET',
        undefined,
        authToken || ""
      );      if (response.success && response.data) {
        const data = response.data;
        console.log('Profile API Response:', JSON.stringify(data, null, 2));
        

        const userData = data.user || data;
        const addressData = data.address || [];
        const picturesData = data.pictures || {};
        
        setProfileData({
          user: {
            name: userData.name,
            email: userData.email,
            phone_number: userData.phone_number,
            country_code: userData.country_code,
            number: userData.number,
            gender: userData.gender,
            role: userData.role
          },
          status: data.status || {
            verification_status: true,
            consent: true
          },
          pictures: {
            profile_picture: picturesData.profile_picture || null,
            more_pictures: picturesData.more_pictures || [],
            certificate: picturesData.certificate || null,
            national_id: picturesData.national_id || null
          },
          address: addressData,
          is_onboarding_required: data.is_onboarding_required || false
        });
        
        setUserData({
          name: userData.name,
          email: userData.email,
          phone_number: userData.phone_number,
          country_code: parseInt(userData.country_code) || 0,
          number: parseInt(userData.number) || 0,
          gender: userData.gender,
          role: userData.role,
          profileImage: picturesData.profile_picture || null,
          address: addressData
        });      } else {
        console.log('API Response not successful or no data:', response);
      }


      await fetchUserAddress();
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };
  const fetchUserAddress = async () => {
    try {
      const response = await apiRequestWithRefresh(
        `${API_BASE_URL}/customer/address/`,
        'GET',
        undefined,
        authToken || ""
      );

      if (response.success && response.data) {
        const addressData = response.data;
        const addressArray = Array.isArray(addressData) ? addressData : [addressData];
        
        setProfileData(prev => prev ? {
          ...prev,
          address: addressArray
        } : null);
        

        setUserData({
          address: addressArray
        });
      }
    } catch (error) {
      console.error('Error fetching address:', error);
    }
  };
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      router.replace('/(auth)/signup_selection');
    } catch (error) {
      console.error('Logout error:', error);
      router.replace('/(auth)/signup_selection');
    } finally {
      setIsLoggingOut(false);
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

  if (loading) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#9E39BF" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <ScrollView>
        <View className="px-4 pt-12">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm">
              <Ionicons name="menu" size={22} color="#333" />
            </TouchableOpacity>
            <Text className="text-lg font-bold">Profile</Text>
            <TouchableOpacity 
              onPress={() => router.push('/(home)/update_profile')}
              className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm"
            >
              <Ionicons name="create-outline" size={22} color="#333" />
            </TouchableOpacity>
          </View>

          <View className="items-center mt-8 mb-6">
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
            <Text className="text-xl font-bold mt-4">{userData?.name}</Text>
          </View>

          <View className="mt-4 space-y-4 gap-3">
            <View className="border border-gray-200 rounded-lg p-4 bg-white">
              <Text className="text-gray-500 text-sm mb-1">Email</Text>
              <Text className="text-black">{userData?.email}</Text>
            </View>

            <View className="border border-gray-200 rounded-lg p-4 bg-white">
              <Text className="text-gray-500 text-sm mb-1">Phone</Text>
              <View className="flex-row items-center">
                <Text className="text-black">+{userData?.country_code}</Text>
                <Text className="text-black mx-1">|</Text>
                <Text className="text-black">{userData?.number}</Text>
              </View>
            </View>

            <View className="border border-gray-200 rounded-lg p-4 bg-white">
              <Text className="text-gray-500 text-sm mb-1">Gender</Text>
              <Text className="text-black">
                {userData?.gender ? 
                  userData.gender.charAt(0).toUpperCase() + userData.gender.slice(1).toLowerCase() 
                  : ''}
              </Text>
            </View>           
             <View className="border border-gray-200 rounded-lg p-4 bg-white">
              <Text className="text-gray-500 text-sm mb-1">Address</Text>
              <View className="flex-row items-start">
                <View className="flex-1 ml-2">
                  <Text className="text-black mt-1">
                    {profileData?.address?.[0]?.address || 'No address provided'}
                  </Text>
                </View>
              </View>
            </View>
          </View>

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

      <BottomTabBar />
    </View>
  );
};

export default Profile;