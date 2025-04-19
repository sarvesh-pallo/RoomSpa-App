import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { requestPasswordReset } from '../../services/authService';

const ForgotPassword = () => {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const isEmail = (text: string) => {
    return text.includes('@');
  };

  const handleContinue = async () => {
    if (!identifier.trim()) {
      setError('Please enter your email address or phone number');
      return;
    }

    setIsLoading(true);
    try {
      const method = isEmail(identifier) ? 'email' : 'sms';
      
      const response = await requestPasswordReset({
        identifier
      });

      if (response.success) {
        router.push({
          pathname: '/(auth)/phone_verification',
          params: { 
            identifier,
            method,
            isReset: 'true'
          }
        });
      } else {
        setError(response.message || 'Failed to send verification code. Please try again.');
      }
    } catch (error: any) {
      setError('An error occurred. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      className="flex-1 bg-white"
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <View className="flex-1 px-4">
        {/* Header */}
        <TouchableOpacity onPress={() => router.back()} className="flex-row items-center gap-1 mt-12">
          <Ionicons name="chevron-back" size={18} color="black" />
          <Text className="text-base font-semibold">Back</Text>
        </TouchableOpacity>
        
        <Text className="text-2xl font-bold mt-10 text-center">Forgot Password</Text>
        <Text className="text-gray-500 mt-4 text-center">
          Enter your email address or phone number to reset your password.
        </Text>

        {/* Input Field */}
        <View className="mt-10">
          <TextInput
            className="border border-gray-300 rounded-lg py-4 px-3 bg-gray-50"
            placeholder="Enter your email or phone number"
            value={identifier}
            onChangeText={(text) => {
              setIdentifier(text);
              setError('');
            }}
            autoCapitalize="none"
          />
        </View>

        {/* Error message */}
        {error ? (
          <View className="mt-2 flex-row items-center">
            <Ionicons name="alert-circle" size={18} color="#EF4444" />
            <Text className="text-red-500 ml-1">{error}</Text>
          </View>
        ) : null}
      </View>

      {/* Footer with Send OTP Button positioned at the bottom of the screen */}
      <View className="px-4 pb-10 pt-6 bg-white border-t border-gray-100">
        <TouchableOpacity
          className={`bg-primary rounded-lg py-4 items-center ${
            isLoading || !identifier.trim() ? 'opacity-70' : ''
          }`}
          onPress={handleContinue}
          disabled={isLoading || !identifier.trim()}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text className="text-white font-semibold text-base">Send OTP</Text>
          )}
        </TouchableOpacity>
        
      </View>
    </KeyboardAvoidingView>
  );
};

export default ForgotPassword;