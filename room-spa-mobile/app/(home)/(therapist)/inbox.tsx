import React from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, SafeAreaView, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import TherapistBottomTabBar from '@/components/TherapistBottomTabBar';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  image: any;
}

const doctors: Doctor[] = [
  {
    id: '1',
    name: 'Dr. Rahul Soni',
    specialty: 'Psychologists',
    image: require('../../../assets/images/inbox/doctor.png')
  },
  {
    id: '2',
    name: 'Dr. Tushar Singh',
    specialty: 'Neurologist',
    image: require('../../../assets/images/inbox/doctor.png')
  },
  {
    id: '3',
    name: 'Dr. Jyoti Gupta',
    specialty: 'Dentist',
    image: require('../../../assets/images/inbox/doctor.png')
  },
  {
    id: '4',
    name: 'Dr. Aastha Kumar',
    specialty: 'Pediatrician',
    image: require('../../../assets/images/inbox/doctor.png')
  },
  {
    id: '5',
    name: 'Dr. Manish Dev',
    specialty: 'Psychiatrist',
    image: require('../../../assets/images/inbox/doctor.png')
  },
  {
    id: '6',
    name: 'Dr. Manish Agarwal',
    specialty: 'Cardiologist',
    image: require('../../../assets/images/inbox/doctor.png')
  }
];

export default function InboxScreen() {
  const router = useRouter();

  const renderDoctorItem = ({ item }: { item: Doctor }) => (
    <TouchableOpacity 
      className="flex-row items-center py-3"
      onPress={() => router.push({
        pathname: '/(home)/chat',
        params: { 
          therapist_name: item.name,
          // Add other necessary params here
        }
      })}
    >
      <Image 
        source={item.image}
        className="w-12 h-12 rounded-full"
        defaultSource={require('../../../assets/images/inbox/doctor.png')}
      />
      <View className="ml-3 flex-1">
        <Text className="text-base font-medium text-gray-800">{item.name}</Text>
        <Text className="text-sm text-gray-500">{item.specialty}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-white mt-10">
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text className="text-xl font-medium">Inbox</Text>
        </View>
        <View className="flex-row">
          <TouchableOpacity className="mr-4">
            <Ionicons name="search" size={24} color="#333" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Ionicons name="heart-outline" size={24} color="#333" />
          </TouchableOpacity>
        </View>
      </View>
      
      {/* Doctor List */}
      <FlatList
        data={doctors}
        renderItem={renderDoctorItem}
        keyExtractor={item => item.id}
        contentContainerClassName="px-4"
        ItemSeparatorComponent={() => (
          <View className="h-px bg-gray-100" />
        )}
      />

      <TherapistBottomTabBar/>
    </SafeAreaView>
  );
}
