import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { getBankDetails, updateBankDetails } from '../services/therapistService';
import { useAuth } from '../context/authContext';

interface BankDetails {
  id?: number;
  bank_name: string;
  account_number: string;
  swift_code: string;
}

interface BankDetailsFormProps {
  initialBankDetails?: BankDetails;
  onBankDetailsUpdated?: (bankDetails: BankDetails) => void;
}

const BankDetailsForm = ({ initialBankDetails, onBankDetailsUpdated }: BankDetailsFormProps) => {
  const { userData, setUserData } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetchingDetails, setFetchingDetails] = useState(true);
    const [bankDetails, setBankDetails] = useState<BankDetails>({
    id: initialBankDetails?.id,
    bank_name: initialBankDetails?.bank_name || '',
    account_number: initialBankDetails?.account_number || '',
    swift_code: initialBankDetails?.swift_code || ''
  });


  useEffect(() => {
    if (!initialBankDetails) {
      fetchBankDetails();
    } else {
      setFetchingDetails(false);
    }
  }, [initialBankDetails]);

  const fetchBankDetails = async () => {
    setFetchingDetails(true);
    try {
      const response = await getBankDetails();      if (response.success && response.data && response.data.length > 0) {
        const details = response.data[0];
        setBankDetails({
          id: details.id,
          bank_name: details.bank_name || '',
          account_number: details.account_number || '',
          swift_code: details.swift_code || ''
        });
      }
    } catch (error) {
      console.error("Failed to fetch bank details:", error);
      Alert.alert("Error", "Failed to load your bank details. Please try again.");
    } finally {
      setFetchingDetails(false);
    }
  };

  const handleChange = (field: keyof BankDetails, value: string) => {
    setBankDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {

    if (!bankDetails.bank_name.trim()) {
      Alert.alert("Error", "Please enter your bank name");
      return;
    }
    if (!bankDetails.account_number.trim()) {
      Alert.alert("Error", "Please enter your account number");
      return;
    }
    if (!bankDetails.swift_code.trim()) {
      Alert.alert("Error", "Please enter the SWIFT code");
      return;
    }

    try {
      setLoading(true);
      const response = await updateBankDetails(bankDetails);
      
      if (response.success) {

        if (onBankDetailsUpdated) {
          onBankDetailsUpdated(bankDetails);
        }
        

        if (userData?.therapistData) {
          setUserData({
            ...userData,
            therapistData: {
              ...userData.therapistData,
              bankDetails: bankDetails
            }
          });
        }
        
        Alert.alert("Success", "Your bank details have been updated successfully");
      } else {
        Alert.alert("Error", response.error || "Failed to update bank details");
      }
    } catch (error) {
      console.error("Error saving bank details:", error);
      Alert.alert("Error", error instanceof Error ? error.message : "An error occurred while saving your bank details");
    } finally {
      setLoading(false);
    }
  };

  if (fetchingDetails) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#9E39BF" />
        <Text className="mt-2 text-gray-600">Loading bank details...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <Text className="font-bold text-xl mb-6">Bank Details</Text>
      
      <View className="mb-6">
        <Text className="text-gray-600 mb-2">
          Please provide your bank details for receiving payments.
        </Text>
        
        <View className="mb-4">
          <Text className="mb-1 text-gray-600">Bank Name</Text>
          <TextInput
            value={bankDetails.bank_name}
            onChangeText={(text) => handleChange('bank_name', text)}
            placeholder="Enter your bank name"
            className="border border-gray-200 rounded-lg p-3 bg-white"
          />
        </View>
        
        <View className="mb-4">
          <Text className="mb-1 text-gray-600">Account Number</Text>
          <TextInput
            value={bankDetails.account_number}
            onChangeText={(text) => handleChange('account_number', text)}
            placeholder="Enter your account number"
            keyboardType="numeric"
            className="border border-gray-200 rounded-lg p-3 bg-white"
          />
        </View>
        
        <View className="mb-4">
          <Text className="mb-1 text-gray-600">SWIFT Code</Text>
          <TextInput
            value={bankDetails.swift_code}
            onChangeText={(text) => handleChange('swift_code', text)}
            placeholder="Enter the SWIFT code"
            autoCapitalize="characters"
            className="border border-gray-200 rounded-lg p-3 bg-white"
          />
        </View>
      </View>
      
      <TouchableOpacity
        onPress={handleSave}
        disabled={loading}
        className="bg-primary w-full rounded-lg py-4 mt-4"
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white text-center text-lg font-medium">
            Save Bank Details
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

export default BankDetailsForm;