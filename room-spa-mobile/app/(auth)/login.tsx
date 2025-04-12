import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const Login = () => {
  const router = useRouter();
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

  const handleLogin = () => {
    if (validateForm()) {
      // Proceed with login
      console.log('Form is valid, proceeding with login', formData);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white px-4">
      {/* Header */}
      <TouchableOpacity onPress={() => router.push("/(auth)/welcome_screen")} className="flex-row items-center gap-1 mt-12">
        <Ionicons name="chevron-back" size={18} color="black" />
        <Text className="text-base font-semibold">Back</Text>
      </TouchableOpacity>
      <Text className="text-2xl font-bold mt-10">Log In</Text>

      <Text className="text-2xl font-bold mt-8 text-center">Welcome back!</Text>
      <Text className="text-gray-500 mt-2 text-center">Please log in to continue</Text>

      {/* Form Fields */}
      <View className="mt-14 space-y-3 gap-10">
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

        {/* Remember Me & Forgot Password */}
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

          <TouchableOpacity>
            <Text className="text-primary font-medium">Forgot Password?</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Login Button */}
      <TouchableOpacity 
        onPress={handleLogin}
        className="bg-primary rounded-lg py-4 mt-8"
      >
        <Text className="text-white text-center text-lg font-medium">
          Log In
        </Text>
      </TouchableOpacity>

      {/* OR Divider */}
      <View className="flex-row items-center my-8">
        <View className="flex-1 h-[1px] bg-gray-200" />
        <Text className="mx-4 text-gray-400 font-medium">or continue with</Text>
        <View className="flex-1 h-[1px] bg-gray-200" />
      </View>

      {/* Socials Login Options */}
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

      {/* Sign Up Link */}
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