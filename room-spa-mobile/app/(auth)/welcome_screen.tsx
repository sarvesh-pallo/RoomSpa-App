import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const WelcomeScreen = () => {
  const router = useRouter();


  const handleNavigationWithRoleSelection = (nextScreen: string) => {

    if (nextScreen === 'signup') {
      router.replace('/(auth)/signup');
    } else if (nextScreen === 'login') {
      router.replace('/(auth)/login');
    }
  };
  return (
    <View className="flex-1 bg-white">
      <TouchableOpacity 
        className="absolute top-12 left-4 z-10" 
        onPress={() => router.push('/signup_selection')}
      >
        <Ionicons name="arrow-back" size={24} color="black" />
      </TouchableOpacity>
      
      <Image
        source={require('../../assets/images/auth/welcome.png')}
        className="w-full h-1/2"
        resizeMode="cover"
      />
      
      <View className="flex-1 px-4 justify-between pb-8">
        <View className="items-center mt-8">
          <Text className="text-2xl font-semibold text-center mb-2">
            Welcome
          </Text>
          <Text className="text-gray-500 text-center">
            Have a better sharing experience
          </Text>
        </View>

        <View className="w-full">
          <TouchableOpacity 
            className="w-full bg-primary rounded-lg py-4 mb-4"
            onPress={() => handleNavigationWithRoleSelection('signup')}
          >
            <Text className="text-white text-center text-lg font-semibold">
              Create an account
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            className="w-full border border-primary rounded-lg py-4"
            onPress={() => handleNavigationWithRoleSelection('login')}
          >
            <Text className="text-primary text-center text-lg font-semibold">
              Log In
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default WelcomeScreen;
