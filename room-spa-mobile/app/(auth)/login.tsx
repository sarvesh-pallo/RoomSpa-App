import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/authContext';

const Login = () => {
  const router = useRouter();
  const { login, isOnboardingDone, userRole } = useAuth();
  
  const [formData, setFormData] = useState({
    emailOrPhone: '',
    password: '',
  });
  const [errors, setErrors] = useState({
    emailOrPhone: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    let isValid = true;
    const newErrors = { ...errors };

    if (!formData.emailOrPhone.trim()) {
      newErrors.emailOrPhone = 'Email or phone number is required';
      isValid = false;
    } else {
      newErrors.emailOrPhone = '';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      isValid = false;
    } else {
      newErrors.password = '';
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleLogin = async () => {
    if (validateForm()) {
      setIsLoading(true);
      try {
        const result = await login({
          identifier: formData.emailOrPhone,
          password: formData.password,
        });

        if (result.success) {

          console.log('User role after login:', userRole);
          

          if (!userRole) {
            console.log('No user role found, redirecting to role selection');
            router.replace('/(auth)/login_selection');
            return;
          }
          

          if (!isOnboardingDone) {

            const role = userRole?.toLowerCase() || '';
            if (role === 'therapist') {
              router.replace('/(auth)/therapist_onboarding');
            } else if (role === 'customer') {
              router.replace('/(auth)/customer_onboarding');
            } else {

              console.log('Unexpected role format, redirecting to role selection');
              router.replace('/(auth)/login_selection');
            }
          } else {

            if (userRole?.toLowerCase() === 'therapist') {
              router.replace('/(home)/therapist_home');
            } else {
              router.replace('/(home)/home');
            }
          }
        } else {
          Alert.alert('Login Failed', result.message || 'Invalid credentials. Please try again.');
        }
      } catch (error) {
        console.error('Login error:', error);
        Alert.alert(
          'Error', 
          'An unexpected error occurred. Please check your internet connection and try again.'
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <ScrollView className="flex-1 bg-white px-4">
      <TouchableOpacity onPress={() => router.push("/(auth)/welcome_screen")} className="flex-row items-center gap-1 mt-12">
        <Ionicons name="chevron-back" size={18} color="black" />
        <Text className="text-base font-semibold">Back</Text>
      </TouchableOpacity>
      <Text className="text-2xl font-bold mt-10">Sign In</Text>

      <View className="mt-14 flex flex-col space-y-3 gap-8">
        <View>
          <TextInput
            placeholder="Email or phone number"
            value={formData.emailOrPhone}
            onChangeText={(text) => setFormData({ ...formData, emailOrPhone: text })}
            className={`border ${errors.emailOrPhone ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50 font-sans`}
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {errors.emailOrPhone ? <Text className="text-red-500 text-sm mt-1">{errors.emailOrPhone}</Text> : null}
        </View>

        <View>
          <View className="relative">
            <TextInput
              placeholder="Password"
              value={formData.password}
              onChangeText={(text) => setFormData({ ...formData, password: text })}
              secureTextEntry={!showPassword}
              className={`border ${errors.password ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50 font-sans pr-12`}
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
          {errors.password ? <Text className="text-red-500 text-sm mt-1">{errors.password}</Text> : null}
        </View>

        <View className="flex-row justify-between items-center">
          <TouchableOpacity 
            onPress={() => setRememberMe(!rememberMe)}
            className="flex-row items-center"
          >
            <Ionicons 
              name={rememberMe ? "checkmark-circle" : "checkmark-circle-outline"} 
              size={20} 
              color={rememberMe ? "#9333EA" : "gray"}
            />
            <Text className="text-gray-600 ml-2 font-sans">Remember me</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/(auth)/forgot_password")}>
            <Text className="text-primary font-medium">Forgot Password?</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity 
        onPress={handleLogin}
        disabled={isLoading}
        className="bg-primary rounded-lg py-4 mt-8"
      >
        {isLoading ? (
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
    </ScrollView>
  );
};

export default Login;