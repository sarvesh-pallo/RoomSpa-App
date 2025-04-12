import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useUserRole } from './_layout';

const LoginSelectionScreen = () => {
  const router = useRouter();
  const { setUserRole } = useUserRole();

  const handleRoleSelection = (role: string) => {
    setUserRole(role);
    router.push('/(auth)/welcome_screen');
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
    </View>
  );
};

export default LoginSelectionScreen;