import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../components/BottomTabBar';

export default function AboutUsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [fromSidebar, setFromSidebar] = useState(false);

  useEffect(() => {
    if (params.from === 'sidebar') {
      setFromSidebar(true);
    }
  }, [params]);

  const aboutUsContent = `
Professional Rideshare Platform. Here we will provide you only interesting content, which you will like very much. We're dedicated to providing you the best of Rideshare, with a focus on dependability and Earning. We're working to turn our passion for Rideshare into a booming online website. We hope you enjoy our Rideshare as much as we enjoy offering them to you. I will keep posting more important posts on my Website for all of you. Please give your support and love.

Professional Rideshare Platform. Here we will provide you only interesting content, which you will like very much. We're dedicated to providing you the best of Rideshare, with a focus on dependability and Earning. We're working to turn our passion for Rideshare into a booming online website. We hope you enjoy our Rideshare as much as we enjoy offering them to you. I will keep posting more important posts on my Website for all of you. Please give your support and love.
  `;

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      
      {/* Header */}
      <View className="pt-12 px-4 pb-4 flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-2">
          <Ionicons name="chevron-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-xl font-semibold">About Us</Text>
      </View>
      
      {/* About Us Content */}
      <ScrollView className="flex-1 px-4 pb-24">
        <Text className="text-base text-gray-700 leading-6">
          {aboutUsContent}
        </Text>
        
        {/* Company Information (Optional) */}
        <View className="mt-8">
          <Text className="text-lg font-semibold mb-2">Contact Information</Text>
          <Text className="text-base text-gray-700 mb-1">Email: support@roomspa.com</Text>
          <Text className="text-base text-gray-700 mb-1">Phone: +1 (123) 456-7890</Text>
          <Text className="text-base text-gray-700 mb-1">Address: 123 Main Street, City, Country</Text>
        </View>
        
        {/* Version Information */}
        <View className="mt-8 pb-8 items-center">
          <Text className="text-sm text-gray-500">Version 1.0.0</Text>
          <Text className="text-sm text-gray-500 mt-1">© 2025 RoomSpa. All rights reserved.</Text>
        </View>
      </ScrollView>
      
      {/* Bottom Tab Bar - Only show when not navigating from sidebar */}
      {!fromSidebar && <BottomTabBar currentRoute="/(home)/about_us" />}
    </View>
  );
}
