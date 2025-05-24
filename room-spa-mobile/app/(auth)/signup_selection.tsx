import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useUserRole } from './_layout';
import { useAuth } from '../../context/authContext';

const SignupSelectionScreen = () => {
  const router = useRouter();
<<<<<<< HEAD:room-spa-mobile/app/(auth)/login_selection.tsx
  const { nextScreen } = useLocalSearchParams();
=======
>>>>>>> cb58f6e (latest):room-spa-mobile/app/(auth)/signup_selection.tsx
  const { setUserRole: setLayoutUserRole } = useUserRole();
  const { setUserRole: setAuthUserRole } = useAuth();

  const handleRoleSelection = async (role: string) => {
<<<<<<< HEAD:room-spa-mobile/app/(auth)/login_selection.tsx
    // Set the role in both contexts
    setLayoutUserRole(role);
    await setAuthUserRole(role);
    
    console.log(`Role selected: ${role}, nextScreen: ${nextScreen}`);
    
    // Navigate to the appropriate screen based on the nextScreen parameter
    if (nextScreen === 'signup') {
      router.replace('/(auth)/signup');
    } else if (nextScreen === 'login') {
      router.replace('/(auth)/login');
    } else if (!nextScreen) {
      // If no nextScreen param is provided, this means we're coming from login process
      // Direct to appropriate onboarding based on role
      if (role.toLowerCase() === 'therapist') {
        router.replace('/(auth)/therapist_onboarding');
      } else {
        router.replace('/(auth)/customer_onboarding');
      }
    } else {
      // Default fallback
      router.replace('/(auth)/login');
    }
=======
    setLayoutUserRole(role);
    await setAuthUserRole(role);
    
    console.log(`Role selected: ${role}}`);
     
    router.replace('/(auth)/welcome_screen');
>>>>>>> cb58f6e (latest):room-spa-mobile/app/(auth)/signup_selection.tsx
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
