import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {  requestPasswordReset, verifyResetCode } from '../../services/authService';

const OtpVerification = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { identifier, method } = params;

  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef<Array<TextInput | null>>([null, null, null, null, null, null]);

  useEffect(() => {
    if (secondsLeft > 0) {
      const timerId = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
      return () => clearTimeout(timerId);
    }
  }, [secondsLeft]);

  const handleCodeChange = (text: string, index: number) => {
    if (text.length > 1) {
      text = text.charAt(0);
    }

    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);


    if (error) setError('');


    if (text !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && index > 0 && code[index] === '') {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendCode = async () => {
    if (secondsLeft > 0) return;
    
    setResending(true);
    try {
      const response = await requestPasswordReset({
        identifier: identifier as string,
        method: method as 'email' | 'sms'
      });
      
      if (response.success) {
        setSecondsLeft(60);
        setError('');
      } else {
        setError(response.message || 'Failed to resend code. Please try again.');
      }
    } catch (err) {
      console.error('Failed to resend code', err);
      setError('Failed to resend code. Please try again.');
    } finally {
      setResending(false);
    }
  };

  const handleVerifyCode = async () => {
    const fullCode = code.join('');
    if (fullCode.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }

    setIsLoading(true);
    Keyboard.dismiss();

    try {
      const response = await verifyResetCode({
        identifier: identifier as string, 
        code: fullCode
      });

      if (response.success) {
        // Navigate to set new password screen
        router.push({
          pathname: '/(auth)/set_new_password',
          params: { 
            identifier: identifier as string,
            resetToken: response.resetToken || response.token
          }
        });
      } else {
        setError(response.message || 'Invalid code. Please try again.');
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
      {/* Header */}
      <TouchableOpacity onPress={() => router.back()} className="flex-row items-center gap-1 mt-12">
        <Ionicons name="chevron-back" size={18} color="black" />
        <Text className="text-base font-semibold">Back</Text>
      </TouchableOpacity>
      
      <Text className="text-2xl font-bold mt-10">Forgot Password</Text>
      <Text className="text-gray-500 mt-2">
        Code has been sent to {method === 'email' 
          ? `***** ***${(identifier as string)?.split('@')[0]?.slice(-2)}@${(identifier as string)?.split('@')[1]}` 
          : `***** ***${(identifier as string)?.slice(-2)}`}
      </Text>

      {/* Code input fields */}
      <View className="flex-row justify-between mt-8">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <TextInput
            key={index}
            ref={(ref) => (inputRefs.current[index] = ref)}
            className={`h-14 w-14 text-center text-xl font-bold border rounded-lg ${
              error ? 'border-red-500' : 'border-gray-300'
            } bg-gray-50`}
            keyboardType="number-pad"
            maxLength={1}
            value={code[index]}
            onChangeText={(text) => handleCodeChange(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
          />
        ))}
      </View>

      {/* Error message */}
      {error ? (
        <View className="mt-2 flex-row items-center">
          <Ionicons name="alert-circle" size={18} color="#EF4444" />
          <Text className="text-red-500 ml-1">{error}</Text>
        </View>
      ) : null}

      {/* Resend code section */}
      <View className="mt-6 flex-row items-center justify-center">
        <Text className="text-gray-600">Didn't receive code? </Text>
        {resending ? (
          <ActivityIndicator size="small" color="#9E39BF" />
        ) : (
          <TouchableOpacity onPress={handleResendCode} disabled={secondsLeft > 0}>
            <Text className={`font-semibold ${secondsLeft > 0 ? 'text-gray-400' : 'text-primary'}`}>
              {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : 'Resend again'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Verify Button */}
      <TouchableOpacity
        className={`mt-10 bg-primary rounded-lg py-4 items-center mb-6 ${
          isLoading ? 'opacity-70' : ''
        }`}
        onPress={handleVerifyCode}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <Text className="text-white font-semibold text-base">Verify</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

export default OtpVerification;