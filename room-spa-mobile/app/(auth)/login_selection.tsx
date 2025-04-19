import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useUserRole } from './_layout';
import { API_BASE_URL } from '@env';
import { checkApiConnection } from '@/services/authService';

const LoginSelectionScreen = () => {
  const router = useRouter();
  const { setUserRole } = useUserRole();
  const [testing, setTesting] = useState(false);

  const handleRoleSelection = (role: string) => {
    setUserRole(role);
    router.push('/(auth)/welcome_screen');
  };

  const handleTestConnection = async () => {
    setTesting(true);
    try {
      const result = await checkApiConnection();
      if (result.success) {
        Alert.alert('Success', `Connected successfully to the API server at ${result.baseUrl}`);
      } else {
        Alert.alert('Connection Failed', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred during the connection test.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <View className="flex-1 justify-center items-center bg-white">
      <Text className="text-2xl font-bold mb-2">Login As A</Text>
      <Text className="text-lg text-gray-500 mb-8">Choose what your position is</Text>
      <View className="flex-row px-6 justify-between w-full">
        <TouchableOpacity 
          className="items-center" 
          onPress={() => handleRoleSelection('Customer')}
        >
          <View className='bg-primary-2 rounded-full h-[139px] w-[139px] flex justify-end items-center'>
            <Image
              source={require('../../assets/images/auth/customer.png')}
              className='h-40 w-40'
            />
          </View>
          <Text className="text-lg font-bold mt-2">CUSTOMER</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          className="items-center" 
          onPress={() => handleRoleSelection('Therapist')}
        >
          <View className='bg-primary-2 rounded-full h-[139px] w-[139px] flex justify-end items-center'>
            <Image
              source={require('../../assets/images/auth/therapist.png')}
              className='h-40 w-40'
            />
          </View>
          <Text className="text-lg font-bold mt-2">Therapist</Text>
        </TouchableOpacity>
      </View>
      
      {/* API Connection Test Button */}
      <View className="absolute bottom-8 w-full px-6">
        <TouchableOpacity 
          className="bg-gray-200 rounded-lg py-3 mt-4 flex-row justify-center items-center"
          onPress={handleTestConnection}
          disabled={testing}
        >
          {testing ? (
            <ActivityIndicator size="small" color="#9E39BF" />
          ) : (
            <>
              <Text className="text-gray-700 mr-2">Test API Connection</Text>
              <Text className="text-xs text-gray-500">({API_BASE_URL})</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LoginSelectionScreen;