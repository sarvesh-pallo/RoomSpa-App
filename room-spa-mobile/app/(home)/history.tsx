import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, Image, BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams, useNavigation } from 'expo-router';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import BottomTabBar from '../../components/BottomTabBar';

interface AppointmentItem {
  id: string;
  name: string;
  service: string;
  time: string;
  date?: string;
  address?: string;
  status: 'upcoming' | 'completed' | 'cancelled';
}

export default function HistoryScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');
  const [fromSidebar, setFromSidebar] = useState(false);
  
  useEffect(() => {

    if (params.from === 'sidebar') {
      setFromSidebar(true);
    }
    

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (fromSidebar) {
        router.back();
        return true;
      }
      return false;
    });
    
    return () => backHandler.remove();
  }, [params, fromSidebar]);
  

  const [appointments, setAppointments] = useState<AppointmentItem[]>([
    {
      id: '1',
      name: 'Nate James',
      service: 'Nails',
      time: '09:20 am',
      date: 'Today',
      address: '123 Main St, New York',
      status: 'upcoming'
    },
    {
      id: '2',
      name: 'Henry',
      service: 'Oil Massage',
      time: '10:00 am',
      date: 'Yesterday',
      address: '456 Park Ave, New York',
      status: 'completed'
    },
    {
      id: '3',
      name: 'William',
      service: 'Thai Massage',
      time: '2:30 pm',
      date: 'May 15, 2023',
      address: '789 Broadway, New York',
      status: 'completed'
    },
    {
      id: '4',
      name: 'Nate',
      service: 'Head Massage',
      time: '3:00 pm',
      date: 'May 10, 2023',
      address: '321 Fifth Ave, New York',
      status: 'completed'
    },
    {
      id: '5',
      name: 'Henry',
      service: 'Oil Massage',
      time: '1:00 pm',
      date: 'May 20, 2023',
      address: '654 Lexington Ave, New York',
      status: 'cancelled'
    },
    {
      id: '6',
      name: 'William',
      service: 'Oil Massage',
      time: '11:00 am',
      date: 'May 22, 2023',
      address: '987 Madison Ave, New York',
      status: 'cancelled'
    },
    {
      id: '7',
      name: 'Nate',
      service: 'Oil Massage',
      time: '4:30 pm',
      date: 'May 25, 2023',
      address: '147 Third Ave, New York',
      status: 'cancelled'
    },
    {
      id: '8',
      name: 'Henry',
      service: 'Oil Massage',
      time: '2:00 pm',
      date: 'May 28, 2023',
      address: '258 Second Ave, New York',
      status: 'cancelled'
    }
  ]);

  const filteredAppointments = appointments.filter(
    appointment => appointment.status === activeTab
  );

  const renderAppointmentItem = ({ item }: { item: AppointmentItem }) => {
    let statusComponent;
    
    switch (activeTab) {
      case 'upcoming':
        statusComponent = (
          <View className="flex-row items-center">
            <MaterialIcons name="access-time" size={16} color="#9E39BF" />
            <Text className="text-primary ml-1">{item.time}</Text>
          </View>
        );
        break;
      case 'completed':
        statusComponent = (
          <View className="bg-green-100 px-3 py-1 rounded-full">
            <Text className="text-green-600 font-medium text-xs">Done</Text>
          </View>
        );
        break;
      case 'cancelled':
        statusComponent = (
          <View className="bg-red-100 px-3 py-1 rounded-full">
            <Text className="text-red-600 font-medium text-xs">Cancel</Text>
          </View>
        );
        break;
    }

    return (
      <View className="border border-gray-200 rounded-xl p-4 mb-4 shadow-sm bg-white">
        <View className="flex-row justify-between items-center mb-2">
          <View className="flex-row items-center">
            <View className="h-10 w-10 rounded-full bg-purple-100 items-center justify-center mr-3">
              <Text className="text-primary font-medium">{item.name.charAt(0)}</Text>
            </View>
            <View>
              <Text className="font-medium text-gray-800 text-base">{item.name}</Text>
              <Text className="text-gray-500 text-sm">{item.service}</Text>
            </View>
          </View>
          {statusComponent}
        </View>
        
        {activeTab === 'upcoming' && (
          <View className="mt-2 pt-2 border-t border-gray-100">
            <View className="flex-row items-center mt-1">
              <MaterialIcons name="event" size={16} color="#9E39BF" className="mr-2" />
              <Text className="text-gray-500 text-sm ml-1">{item.date}</Text>
            </View>
            <View className="flex-row items-start mt-2">
              <MaterialIcons name="location-on" size={16} color="#9E39BF" className="mr-2" />
              <Text className="text-gray-500 text-sm ml-1 flex-1">{item.address}</Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderEmptyList = () => (
    <View className="flex-1 justify-center items-center mt-20">
      <MaterialIcons name="event-busy" size={60} color="#9E39BF" opacity={0.5} />
      <Text className="text-gray-400 mt-4 text-center">
        No {activeTab} appointments found
      </Text>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-50">
      <StatusBar style="dark" />

      <View className="pt-12 px-4 pb-4 flex-row items-center bg-white">
        {fromSidebar && (
          <TouchableOpacity onPress={() => router.back()} className="mr-2">
            <Ionicons name="chevron-back" size={24} color="#333" />
          </TouchableOpacity>
        )}
        <Text className="text-xl font-semibold text-gray-800 flex-1">Booking History</Text>
        <TouchableOpacity onPress={() => router.push('/(home)/notification')}>
          <Ionicons name="notifications-outline" size={24} color="#333" />
        </TouchableOpacity>
      </View>
      

      <View className="mx-4 my-4">
        <View className="flex-row border border-primary rounded-md overflow-hidden bg-white">
          <TouchableOpacity 
            className={`flex-1 py-3 items-center ${activeTab === 'upcoming' ? 'bg-primary' : 'bg-white'}`}
            onPress={() => setActiveTab('upcoming')}
          >
            <Text className={`font-medium ${activeTab === 'upcoming' ? 'text-white' : 'text-gray-600'}`}>Upcoming</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            className={`flex-1 py-3 items-center ${activeTab === 'completed' ? 'bg-primary' : 'bg-white'}`}
            onPress={() => setActiveTab('completed')}
          >
            <Text className={`font-medium ${activeTab === 'completed' ? 'text-white' : 'text-gray-600'}`}>Completed</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            className={`flex-1 py-3 items-center ${activeTab === 'cancelled' ? 'bg-primary' : 'bg-white'}`}
            onPress={() => setActiveTab('cancelled')}
          >
            <Text className={`font-medium ${activeTab === 'cancelled' ? 'text-white' : 'text-gray-600'}`}>Cancelled</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={filteredAppointments}
        renderItem={renderAppointmentItem}
        ListEmptyComponent={renderEmptyList}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: fromSidebar ? 20 : 100 }}
        showsVerticalScrollIndicator={false}
      />
      

      {!fromSidebar && <BottomTabBar currentRoute="/(home)/history" />}
    </View>
  );
}
