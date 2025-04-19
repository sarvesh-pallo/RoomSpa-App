import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { requestVerification } from '../../services/authService';
import { useAuth } from '../../context/authContext';

const SignupVerificationMethod = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { email, phone, registrationData: registrationDataParam } = params;
  const { register } = useAuth();


  const parsedRegistrationData = registrationDataParam ? JSON.parse(registrationDataParam as string) : null;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<'sms' | 'email' | null>(null);


  const maskedPhone = phone 
    ? `***** ***${(phone as string)?.slice(-2)}`
    : null;
  

    const maskedEmail = email 
    ? `**** **** **** ${(email as string)?.split('@')[1]}`
    : null;

  const handleContinue = async () => {
    if (!selectedMethod) {
      setError('Please select a verification method');
      return;
    }

    if (!parsedRegistrationData) {
      setError('Registration data is missing');
      return;
    }

    setIsLoading(true);
    try {

      const registerResult = await register(parsedRegistrationData);
      
      if (registerResult.success) {

        const identifier = selectedMethod === 'email' ? email : phone;
        

        const response = await requestVerification({
          identifier: identifier as string,
          method: selectedMethod
        });

        if (response.success) {

          router.push({
            pathname: '/(auth)/phone_verification',
            params: { 
              identifier: identifier as string,
              method: selectedMethod,
              isReset: 'false'
            }
          });
        } else {
          setError(response.message || 'Failed to send verification code.');
        }
      } else {

        setError(registerResult.message || 'Registration failed. Please try again.');
        Alert.alert("Registration Failed", registerResult.message || "Something went wrong. Please try again.");
      }
    } catch (error: any) {
      console.error('Error in registration/verification process:', error);
      setError('An error occurred. Please try again.');
      Alert.alert("Error", "Failed to complete the registration process. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white px-4">
      <View className="flex-1">
        <ScrollView>

          <TouchableOpacity onPress={() => router.back()} className="flex-row items-center gap-1 mt-12">
            <Ionicons name="chevron-back" size={18} color="black" />
            <Text className="text-base font-semibold">Back</Text>
          </TouchableOpacity>
          
          <Text className="text-2xl font-bold mt-10 text-center">Verification Method</Text>
          <Text className="text-gray-500 mt-2 text-center">
            Select which contact details should we use to verify your account
          </Text>

          <View className="mt-6">

            {phone && (
              <TouchableOpacity 
                className={`border mt-6 p-4 rounded-lg flex-row items-center ${
                  selectedMethod === 'sms' ? 'border-primary bg-primary/10' : 'border-primary-2 bg-primary-2/20'
                }`}
                onPress={() => setSelectedMethod('sms')}
              >
                <View className="w-12 h-12 bg-purple-100 rounded-full items-center justify-center mr-4">
                  <Ionicons name="chatbox" size={24} color="#9E39BF" />
                </View>
                <View>
                  <Text className="font-semibold text-base">Via SMS</Text>
                  <Text className="text-gray-500">{maskedPhone}</Text>
                </View>
              </TouchableOpacity>
            )}
            
            {email && (
              <TouchableOpacity 
                className={`border mt-4 p-4 rounded-lg flex-row items-center ${
                  selectedMethod === 'email' ? 'border-primary bg-primary/10' : 'border-primary-2 bg-primary-2/20'
                }`}
                onPress={() => setSelectedMethod('email')}
              >
                <View className="w-12 h-12 bg-purple-100 rounded-full items-center justify-center mr-4">
                  <Ionicons name="mail" size={24} color="#9E39BF" />
                </View>
                <View>
                  <Text className="font-semibold text-base">Via Email</Text>
                  <Text className="text-gray-500">{maskedEmail}</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>


          {error ? <Text className="text-red-500 mt-3">{error}</Text> : null}
          

          <View style={{ minHeight: 300 }}></View>
        </ScrollView>
      </View>


      <View className="pb-8 pt-4 bg-white">
        <TouchableOpacity
          className={`bg-primary rounded-lg py-4 items-center ${
            isLoading || !selectedMethod ? 'opacity-70' : ''
          }`}
          onPress={handleContinue}
          disabled={!selectedMethod || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text className="text-white font-semibold text-base">Continue</Text>
          )}
        </TouchableOpacity>
      
      </View>
    </View>
  );
};

export default SignupVerificationMethod;