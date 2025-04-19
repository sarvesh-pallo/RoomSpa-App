import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  StatusBar as RNStatusBar 
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/authContext';

interface ServiceRequest {
  id: string;
  customerName: string;
  location: string;
  distance: string;
  services: Array<{
    name: string;
    count: number;
  }>;
  price: number;
  timeRemaining: string;
}

export default function TherapistHome() {
  const router = useRouter();
  const { userData } = useAuth();
  const [liveRequests, setLiveRequests] = useState<ServiceRequest[]>([
    {
      id: '1',
      customerName: 'Aditya',
      location: 'Lampang, Thailand',
      distance: '800m',
      services: [
        { name: 'Foot Massage', count: 1 },
        { name: 'Oil Massage', count: 2 }
      ],
      price: 220,
      timeRemaining: '02:20'
    },
    {
      id: '2',
      customerName: 'Aditya',
      location: 'Lampang, Thailand',
      distance: '800m',
      services: [
        { name: 'Foot Massage', count: 1 },
        { name: 'Oil Massage', count: 2 }
      ],
      price: 220,
      timeRemaining: '02:20'
    },
    {
      id: '3',
      customerName: 'Aditya',
      location: 'Lampang, Thailand',
      distance: '800m',
      services: [
        { name: 'Foot Massage', count: 1 },
        { name: 'Oil Massage', count: 2 }
      ],
      price: 220,
      timeRemaining: '02:20'
    }
  ]);

  const handleAcceptRequest = (requestId: string) => {

    console.log(`Accepting request ${requestId}`);

};

  return (
    <View className="flex-1 bg-gray-50" style={{ marginTop: RNStatusBar.currentHeight || 0 }}>
      <StatusBar style="dark" />
      

      <View className="bg-white px-4 py-4 shadow-sm">
        <View className="flex-row justify-between items-center">
          <TouchableOpacity>
            <Ionicons name="menu-outline" size={28} color="#333" />
          </TouchableOpacity>
          <View>
            <Text className="text-center font-bold text-2xl">
              <Text className="text-primary">THB</Text> 0
            </Text>
          </View>
          <TouchableOpacity>
            <Ionicons name="notifications-outline" size={28} color="#333" />
          </TouchableOpacity>
        </View>
      </View>
      

      <View className="bg-white mt-2 px-5 py-4 flex-row items-center">
        <Image 
          source={require('../../assets/images/auth/therapist.png')}
          className="w-14 h-14 rounded-full bg-yellow-100"
        />
        <View className="ml-3 flex-1">
          <Text className="text-xl font-bold">
            Hi, {userData?.name || 'Sophie'}!
          </Text>
          <Text className="text-gray-500">
            {userData?.location || 'Lampang, Thailand'}
          </Text>
        </View>
        <View className="flex-row items-center">
          <View className="w-3 h-3 rounded-full bg-green-500 mr-2" />
          <Text className="font-medium">Online</Text>
        </View>
      </View>
      

      <ScrollView className="flex-1 mt-4">
        <View className="px-4 mb-4">
          <Text className="text-xl font-bold">Live Requests</Text>
        </View>
        
        {liveRequests.map((request) => (
          <View key={request.id} className="bg-white rounded-xl mx-4 mb-4 shadow-sm">
            <View className="p-4">

              <View className="flex-row mb-3">
                <Image 
                  source={require('../../assets/images/auth/therapist.png')}
                  className="w-12 h-12 rounded-full"
                />
                <View className="ml-3 flex-1 justify-center">
                  <Text className="text-lg font-bold">{request.customerName}</Text>
                  <View className="flex-row items-center">
                    <Ionicons name="location" size={14} color="#9E39BF" />
                    <Text className="text-gray-500 ml-1">{request.location}</Text>
                  </View>
                  <View className="flex-row items-center">
                    <Ionicons name="navigate" size={14} color="#9E39BF" />
                    <Text className="text-gray-500 ml-1">{request.distance}</Text>
                  </View>
                </View>
                <View className="items-end">
                  <Text className="text-gray-500">Accept in</Text>
                  <View className="flex-row items-center">
                    <Ionicons name="time-outline" size={16} color="#9E39BF" />
                    <Text className="ml-1 text-primary font-bold">{request.timeRemaining}</Text>
                  </View>
                </View>
              </View>
              

              <Text className="font-semibold mb-2">Services</Text>
              <View className="flex-row flex-wrap gap-2 mb-3">
                {request.services.map((service, index) => (
                  <View key={index} className="bg-gray-100 rounded-full px-4 py-2">
                    <Text className="text-gray-800">
                      {service.name} X {service.count}
                    </Text>
                  </View>
                ))}
              </View>
              

              <View className="flex-row justify-end items-center mb-2">
                <Text className="text-2xl font-bold text-primary mr-2">
                  THB {request.price}
                </Text>
              </View>
              
              <TouchableOpacity 
                onPress={() => handleAcceptRequest(request.id)}
                className="bg-primary py-4 rounded-lg items-center"
              >
                <Text className="text-white font-bold text-base">Accept Request</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
      

      <View className="bg-white border-t border-gray-200">
        <View className="flex-row justify-around items-center py-3">
          <TouchableOpacity className="items-center">
            <Ionicons name="home-outline" size={24} color="#9E39BF" />
            <Text className="text-xs mt-1 text-primary">Home</Text>
          </TouchableOpacity>
          
          <TouchableOpacity className="items-center">
            <View className="bg-primary w-16 h-16 rounded-full -mt-8 items-center justify-center border-4 border-white">
              <Ionicons name="wallet-outline" size={28} color="white" />
            </View>
            <Text className="text-xs mt-0 text-primary font-semibold">Earnings</Text>
          </TouchableOpacity>
          
          <TouchableOpacity className="items-center">
            <Ionicons name="chatbox-outline" size={24} color="gray" />
            <Text className="text-xs mt-1 text-gray-500">Inbox</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}