import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

interface TherapistBottomTabBarProps {
  currentRoute?: string;
}

const TherapistBottomTabBar: React.FC<TherapistBottomTabBarProps> = ({ currentRoute }) => {
  const router = useRouter();
  const pathname = usePathname();
  const activeRoute = currentRoute || pathname;

  return (
    <View className="flex-row justify-around items-center bg-white py-3 border-t border-gray-200">
      <TouchableOpacity 
        className="items-center"
        onPress={() => router.push('/(home)/(therapist)/therapist_home')}
      >
        <Ionicons 
          name={activeRoute.includes('therapist_home') ? "home" : "home-outline"} 
          size={24} 
          color={activeRoute.includes('therapist_home') ? "#9E39BF" : "gray"} 
        />
        <Text 
          className={`text-xs mt-1 ${activeRoute.includes('therapist_home') ? "text-primary" : "text-gray-500"}`}
        >
          Home
        </Text>
      </TouchableOpacity>


      <TouchableOpacity 
        className="items-center -mt-16"
        onPress={() => router.push('/(home)/(therapist)/earnings')}
      >
        <View className="relative flex items-center justify-center">
          <MaterialCommunityIcons name="hexagon" size={85} color="#9E39BF" />
          <MaterialCommunityIcons 
            name="currency-usd" 
            size={28} 
            color="white" 
            style={{ position: 'absolute' }}
          />
        </View>
        <Text className="text-xs font-bold text-primary">Earnings</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        className="items-center"
        onPress={() => router.push('/(home)/(therapist)/inbox')}
      >
        <Ionicons 
          name={activeRoute.includes('inbox') ? "mail" : "mail-outline"} 
          size={24} 
          color={activeRoute.includes('inbox') ? "#9E39BF" : "gray"} 
        />
        <Text 
          className={`text-xs mt-1 ${activeRoute.includes('inbox') ? "text-primary" : "text-gray-500"}`}
        >
          Inbox
        </Text>
      </TouchableOpacity>

      
    </View>
  );
};

export default TherapistBottomTabBar;