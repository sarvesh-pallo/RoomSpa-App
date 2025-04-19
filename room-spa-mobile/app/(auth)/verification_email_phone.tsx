import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const VerificationEmailOrPhone = () => {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');

  const handleContinue = async () => {
    if (!identifier.trim()) {
      setError('Please enter your email or phone number');
      return;
    }

    // Navigate to the method selection screen
    router.push({
      pathname: '/(auth)/verification_method_selection',
      params: { identifier }
    });
  };

  return (
    <ScrollView className="flex-1 bg-white px-4">
      {/* Header */}
      <TouchableOpacity onPress={() => router.back()} className="flex-row items-center gap-1 mt-12">
        <Ionicons name="chevron-back" size={18} color="black" />
        <Text className="text-base font-semibold">Back</Text>
      </TouchableOpacity>
      
      <Text className="text-2xl font-bold mt-10">Verification email or phone number</Text>

      {/* Input Field */}
      <View className="mt-8">
        <TextInput
          className="border border-gray-300 rounded-lg py-4 px-3 bg-gray-50"
          placeholder="Email or phone number"
          value={identifier}
          onChangeText={(text) => {
            setIdentifier(text);
            setError('');
          }}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      {/* Error message */}
      {error ? <Text className="text-red-500 mt-3">{error}</Text> : null}

      {/* Continue Button */}
      <TouchableOpacity
        className="mt-8 bg-primary rounded-lg py-4 items-center"
        onPress={handleContinue}
        disabled={!identifier.trim()}
      >
        <Text className="text-white font-semibold text-base">Send OTP</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default VerificationEmailOrPhone;