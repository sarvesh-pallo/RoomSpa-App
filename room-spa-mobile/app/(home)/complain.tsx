import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, ScrollView, Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../components/BottomTabBar';

type ComplaintType = 
  | 'Therapist not Professional'
  | 'Service Quality Issue'
  | 'Late Arrival'
  | 'App Technical Issue'
  | 'Payment Problem'
  | 'Other';

export default function ComplainScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [fromSidebar, setFromSidebar] = useState(false);
  const [complaintType, setComplaintType] = useState<ComplaintType>('Therapist not Professional');
  const [complaintText, setComplaintText] = useState<string>('');
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  
  const complaintTypes: ComplaintType[] = [
    'Therapist not Professional',
    'Service Quality Issue',
    'Late Arrival',
    'App Technical Issue',
    'Payment Problem',
    'Other'
  ];

  useEffect(() => {
    if (params.from === 'sidebar') {
      setFromSidebar(true);
    }
  }, [params]);
  
  const handleSubmit = () => {
    setShowSuccessModal(true);
  };

  const handleBackHome = () => {
    setShowSuccessModal(false);
    router.push('/(home)/home');
  };
  
  const isSubmitDisabled = complaintText.length < 10;

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      
      <View className="pt-12 px-4 pb-4 flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-2">
          <Ionicons name="chevron-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-xl font-semibold">Complain</Text>
      </View>
      
      <ScrollView className="flex-1 px-4">
        <View className="mb-4 relative">
          <TouchableOpacity 
            className="border border-gray-300 rounded-lg flex-row justify-between items-center p-4"
            onPress={() => setShowDropdown(!showDropdown)}
          >
            <Text className="text-base text-gray-800">{complaintType}</Text>
            <Ionicons 
              name={showDropdown ? "chevron-up" : "chevron-down"} 
              size={20} 
              color="#333" 
            />
          </TouchableOpacity>
          
          {showDropdown && (
            <View className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-b-lg z-10 shadow-md">
              {complaintTypes.map((type, index) => (
                <TouchableOpacity
                  key={index}
                  className={`p-4 ${index !== complaintTypes.length - 1 ? 'border-b border-gray-100' : ''}`}
                  onPress={() => {
                    setComplaintType(type);
                    setShowDropdown(false);
                  }}
                >
                  <Text className="text-base text-gray-800">{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
        
        <TextInput
          className="border border-gray-300 rounded-lg p-4 min-h-[120px] text-base mb-6"
          placeholder="Write your complain here (minimum 10 characters)"
          placeholderTextColor="#a0aec0"
          multiline
          textAlignVertical="top"
          value={complaintText}
          onChangeText={setComplaintText}
        />
        
        <TouchableOpacity 
          className={`bg-primary rounded-lg py-4 mb-8 items-center ${isSubmitDisabled ? 'opacity-50' : ''}`}
          onPress={handleSubmit}
          disabled={isSubmitDisabled}
        >
          <Text className="text-white font-medium text-base">Submit</Text>
        </TouchableOpacity>
      </ScrollView>
      
      <Modal
        visible={showSuccessModal}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
      >
        <View className="flex-1 bg-black/50 justify-center items-center">
          <View className="bg-white rounded-lg p-6 w-[80%] items-center">
            <TouchableOpacity 
              className="absolute top-2 right-2" 
              onPress={() => setShowSuccessModal(false)}
            >
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
            
            <View className="w-20 h-20 mb-4">
              <Image 
                source={require('../../assets/images/payment/tick.png')} 
                className="w-full h-full"
                resizeMode="contain"
              />
            </View>
            
            <Text className="text-xl font-semibold text-center mb-1">Send successful</Text>
            <Text className="text-gray-600 text-center text-sm mb-6">Your complain has been send successful</Text>
            
            <TouchableOpacity 
              className="bg-primary rounded-lg py-3 w-full items-center"
              onPress={handleBackHome}
            >
              <Text className="text-white font-medium">Back Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      
      {!fromSidebar && <BottomTabBar currentRoute="/(home)/complain" />}
    </View>
  );
}
