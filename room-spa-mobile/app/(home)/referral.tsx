import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, Alert, Share, Clipboard } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import BottomTabBar from '../../components/BottomTabBar';

export default function ReferralScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [fromSidebar, setFromSidebar] = useState(false);
  const [referralCode, setReferralCode] = useState('RkMFucd');
  
  useEffect(() => {
    if (params.from === 'sidebar') {
      setFromSidebar(true);
    }
  }, [params]);
  
  const handleCopyCode = () => {
    Clipboard.setString(referralCode);
    Alert.alert('Success', 'Referral code copied to clipboard!');
  };
  
  const handleInvite = async () => {
    try {
      const result = await Share.share({
        message: `Join RoomSpa and get $20 off your first booking! Use my referral code: ${referralCode}`,
        title: 'Join RoomSpa'
      });
      
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          console.log('Shared with activity type:', result.activityType);
        } else {
          console.log('Shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        console.log('Share dismissed');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong while sharing');
    }
  };

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      

      <View className="pt-12 px-4 pb-4 flex-row items-center">
        {fromSidebar ? (
          <TouchableOpacity onPress={() => router.back()} className="mr-2">
            <Ionicons name="chevron-back" size={24} color="#333" />
          </TouchableOpacity>
        ) : null}
        <Text className="text-xl font-semibold">Referral</Text>
      </View>
      

      <View className="px-4 flex-1">
        <Text className="text-lg text-gray-700 mb-4">
          Refer a friend and Earn $20
        </Text>
        

        <View className="border border-gray-300 rounded-lg flex-row items-center justify-between p-4 mb-6">
          <Text className="text-lg text-gray-800">{referralCode}</Text>
          <TouchableOpacity onPress={handleCopyCode}>
            <MaterialIcons name="content-copy" size={20} color="#666" />
          </TouchableOpacity>
        </View>
        

        <TouchableOpacity 
          className="bg-primary py-4 rounded-md items-center"
          onPress={handleInvite}
        >
          <Text className="text-white font-medium text-lg">Invite</Text>
        </TouchableOpacity>
        

        <View className="mt-8">
          <Text className="text-lg font-medium text-gray-800 mb-4">
            How it works
          </Text>
          
          <View className="mb-4">
            <View className="flex-row items-center mb-2">
              <View className="w-6 h-6 bg-primary rounded-full items-center justify-center mr-2">
                <Text className="text-white font-bold">1</Text>
              </View>
              <Text className="text-base text-gray-700">Share your referral code</Text>
            </View>
            <Text className="text-gray-500 ml-8">
              Send your unique referral code to your friends
            </Text>
          </View>
          
          <View className="mb-4">
            <View className="flex-row items-center mb-2">
              <View className="w-6 h-6 bg-primary rounded-full items-center justify-center mr-2">
                <Text className="text-white font-bold">2</Text>
              </View>
              <Text className="text-base text-gray-700">Friend signs up</Text>
            </View>
            <Text className="text-gray-500 ml-8">
              When your friend uses your code during signup
            </Text>
          </View>
          
          <View>
            <View className="flex-row items-center mb-2">
              <View className="w-6 h-6 bg-primary rounded-full items-center justify-center mr-2">
                <Text className="text-white font-bold">3</Text>
              </View>
              <Text className="text-base text-gray-700">You both get rewarded</Text>
            </View>
            <Text className="text-gray-500 ml-8">
              You'll both receive $20 in your wallet when they complete their first booking
            </Text>
          </View>
        </View>
      </View>
      

      {!fromSidebar && <BottomTabBar currentRoute="/(home)/referral" />}
    </View>
  );
}
