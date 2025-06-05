import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useUserRole } from '../../context/userRoleContext';
import { useAuth } from '../../context/authContext';

const SignupSelectionScreen = () => {
  const router = useRouter();
  const { setUserRole: setLayoutUserRole } = useUserRole();
  const { setUserRole: setAuthUserRole } = useAuth();

  const handleRoleSelection = async (role: string) => {
    setLayoutUserRole(role);
    await setAuthUserRole(role);
    
    console.log(`Role selected: ${role}}`);
     
    router.replace('/(auth)/welcome_screen');
  };

  return (
    <View className="flex-1 justify-center items-center bg-white">
      <Text className="text-2xl font-bold mb-2">Continue As A</Text>
      <Text className="text-lg text-gray-500 mb-8">Choose what your position is</Text>
      <View className="flex-row px-6 justify-between w-full">
        <TouchableOpacity
          className="items-center"
          onPress={() => handleRoleSelection('customer')}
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
          onPress={() => handleRoleSelection('therapist')}
        >
          <View className='bg-primary-2 rounded-full h-[139px] w-[139px] flex justify-end items-center'>
            <Image
              source={require('../../assets/images/auth/therapist.png')}
              className='h-40 w-40'
            />
          </View>
          <Text className="text-lg font-bold mt-2">THERAPIST</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SignupSelectionScreen;
