import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/authContext';

const Login = () => {
  const router = useRouter();
  const { login, userRole } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);  const handleLogin = async () => {
    if (!identifier.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter both email/phone and password');
      return;
    }

    if (!userRole) {
      Alert.alert('Error', 'Please select your role before logging in.');
      router.replace('/(auth)/welcome_screen');
      return;
    }

    setLoading(true);
    try {
      console.log(`Attempting login with role: ${userRole}`);
      
      const response = await login({
        identifier: identifier.trim(),
        password: password.trim()
      });
        console.log(`Login response success: ${response.success}`);
      
      if (response.success) {
        console.log("Login successful, checking if onboarding needed:", response.needsOnboarding);
        
        if (response.needsOnboarding) {
          console.log(`Redirecting to ${userRole} onboarding`);
          if (userRole.toLowerCase() === 'customer') {
            router.replace('/(auth)/customer_onboarding');
          } else {
            router.replace('/(auth)/therapist_onboarding');
          }
        } else {
          console.log(`Redirecting to ${userRole} home screen`);
          
          // Use the correct path format for therapist home
          const route = userRole.toLowerCase() === 'customer' 
            ? '/(home)/home'
            : '/(home)/(therapist)/therapist_home';
            
          console.log('Navigating to route:', route);
          router.replace(route);
        }      } else {
        console.error('Login failed:', response.message);
        
        // Check for common error messages and provide user-friendly messages
        if (response.message) {
          if (response.message.includes("Invalid credentials")) {
            Alert.alert(
              "Login Failed", 
              "The username or password you entered is incorrect. Please try again.",
              [{ text: "OK" }]
            );
          } else if (response.message.includes("expired")) {
            Alert.alert(
              "Session Error", 
              "Your session has expired. Please log in again.",
              [{ text: "OK" }]
            );
          } else {
            // For other error messages, just display them directly
            Alert.alert("Error", response.message);
          }
        } else {
          Alert.alert("Error", "Unable to log in. Please try again later.");
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white px-4">
      <TouchableOpacity onPress={() => router.push("/(auth)/welcome_screen")} className="flex-row items-center gap-1 mt-12">
        <Ionicons name="chevron-back" size={18} color="black" />
        <Text className="text-base font-semibold">Back</Text>
      </TouchableOpacity>
      <Text className="text-2xl font-bold mt-10">Sign In</Text>

      <View className="mt-14 flex flex-col space-y-3 gap-8">
        <View>
          <TextInput
            placeholder="Email or phone number"
            value={identifier}
            onChangeText={(text) => setIdentifier(text)}
            className="border border-gray-200 rounded-lg p-4 bg-gray-50 font-sans"
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View>
          <View className="relative">
            <TextInput
              placeholder="Password"
              value={password}
              onChangeText={(text) => setPassword(text)}
              secureTextEntry={!showPassword}
              className="border border-gray-200 rounded-lg p-4 bg-gray-50 font-sans pr-12"
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity 
              onPress={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-4"
            >
              <Ionicons 
                name={showPassword ? "eye-off-outline" : "eye-outline"} 
                size={24} 
                color="gray" 
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <TouchableOpacity 
        onPress={handleLogin}
        disabled={loading}
        className="bg-primary rounded-lg py-4 mt-8"
      >
        {loading ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <Text className="text-white text-center text-lg font-medium">
            Sign In
          </Text>
        )}
      </TouchableOpacity>

      <View className="flex-row items-center my-8">
        <View className="flex-1 h-[1px] bg-gray-200" />
        <Text className="mx-4 text-gray-400 font-medium">or continue with</Text>
        <View className="flex-1 h-[1px] bg-gray-200" />
      </View>

      <View className="flex-row justify-center gap-4">
        <TouchableOpacity className="w-14 h-14 border border-gray-200 rounded-lg items-center justify-center">
          <Image
            source={require('../../assets/images/auth/gmail.png')}
            className="w-8 h-8"
          />
        </TouchableOpacity>
        <TouchableOpacity className="w-14 h-14 border border-gray-200 rounded-lg items-center justify-center">
          <Image
            source={require('../../assets/images/auth/facebook.png')}
            className="w-8 h-8"
          />
        </TouchableOpacity>
        <TouchableOpacity className="w-14 h-14 border border-gray-200 rounded-lg items-center justify-center">
          <Image
            source={require('../../assets/images/auth/apple.png')}
            className="w-8 h-8"
          />
        </TouchableOpacity>
      </View>

      <View className="flex-row justify-center mt-8 mb-6">
        <Text className="text-gray-500 font-sans">Don't have an account? </Text>
        <Link href="/(auth)/signup" asChild>
          <TouchableOpacity>
            <Text className="text-primary font-medium">Sign up</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </View>
  );
};

export default Login;