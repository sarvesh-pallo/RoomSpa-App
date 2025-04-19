import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { resetPassword } from '../../services/authService';

const SetNewPassword = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { identifier, verification_token } = params;
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const validatePassword = () => {
    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return false;
    }
    if (!/\d/.test(password) && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      setError('Password must include at least 1 number or a special character');
      return false;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    setError('');
    if (!validatePassword()) return;

    setIsLoading(true);
    try {
      const response = await resetPassword({
        identifier: identifier as string,
        verification_token: verification_token as string,
        new_password: password
      });

      if (response.success) {

        router.push('/(auth)/login');
      } else {
        setError(response.message || 'Password reset failed. Please try again.');
      }
    } catch (error: any) {
      setError('An error occurred. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white px-4">

      <TouchableOpacity onPress={() => router.back()} className="flex-row items-center gap-1 mt-12">
        <Ionicons name="chevron-back" size={18} color="black" />
        <Text className="text-base font-semibold">Back</Text>
      </TouchableOpacity>
      
      <Text className="text-2xl font-bold mt-10">Set New Password</Text>
      <Text className="text-gray-500 mt-2 mb-6">
        Set your new password
      </Text>

      <View className="mt-6">
        <View className="border border-gray-300 rounded-lg flex-row items-center bg-gray-50">
          <TextInput
            className="flex-1 py-4 px-3 text-base"
            placeholder="Enter Your New Password"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            className="pr-3"
            onPress={() => setShowPassword(!showPassword)}
          >
            <Ionicons
              name={showPassword ? 'eye-off' : 'eye'}
              size={24}
              color="gray"
            />
          </TouchableOpacity>
        </View>

        <View className="border border-gray-300 rounded-lg flex-row items-center mt-4 bg-gray-50">
          <TextInput
            className="flex-1 py-4 px-3 text-base"
            placeholder="Confirm Password"
            secureTextEntry={!showConfirmPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <TouchableOpacity
            className="pr-3"
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            <Ionicons
              name={showConfirmPassword ? 'eye-off' : 'eye'}
              size={24}
              color="gray"
            />
          </TouchableOpacity>
        </View>

        <Text className="text-gray-500 mt-2">
          At least 1 number or a special character
        </Text>

        {error ? <Text className="text-red-500 mt-2">{error}</Text> : null}
      </View>

      <TouchableOpacity
        className={`mt-16 bg-primary rounded-lg py-4 items-center mb-6 ${isLoading ? 'opacity-70' : ''}`}
        onPress={handleSave}
        disabled={isLoading}
      >
        <Text className="text-white font-semibold text-base">Save</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default SetNewPassword;