import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

interface BottomTabBarProps {
  currentRoute?: string;
}

const BottomTabBar: React.FC<BottomTabBarProps> = ({ currentRoute }) => {
  const router = useRouter();
  const pathname = usePathname();
  const activeRoute = currentRoute || pathname;

  return (
    <View className="flex-row justify-around items-center bg-white py-3 border-t border-gray-200">
      <TouchableOpacity 
        className="items-center"
        onPress={() => router.push('/(home)/home')}
      >
        <Ionicons 
          name={activeRoute.includes('/home') && !activeRoute.includes('/history') ? "home" : "home-outline"} 
          size={24} 
          color={activeRoute.includes('/home') && !activeRoute.includes('/history') ? "#9E39BF" : "gray"} 
        />
        <Text 
          className={`text-xs mt-1 ${activeRoute.includes('/home') && !activeRoute.includes('/history') ? "text-primary" : "text-gray-500"}`}
        >
          Home
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        className="items-center"
        onPress={() => router.push('/(home)/services')}
      >
        <Ionicons 
          name={activeRoute.includes('/services') ? "list" : "list-outline"} 
          size={24} 
          color={activeRoute.includes('/services') ? "#9E39BF" : "gray"} 
        />
        <Text 
          className={`text-xs mt-1 ${activeRoute.includes('/services') ? "text-primary" : "text-gray-500"}`}
        >
          Services
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        className="items-center -mt-16"
        onPress={() => router.push('/(home)/wallet')}
      >
        <View className="relative flex items-center justify-center">
          <MaterialCommunityIcons name="hexagon" size={85} color="#9E39BF" />
          <Ionicons 
            name="wallet-outline" 
            size={28} 
            color="white" 
            style={{ position: 'absolute' }}
          />
        </View>
        <Text className="text-xs font-bold text-primary">Wallet</Text>
      </TouchableOpacity>
      
        <TouchableOpacity 
        className="items-center"
        onPress={() => router.push('/(home)/offer')}
      >
        <Ionicons 
          name={activeRoute.includes('/offer') ? "pricetags" : "pricetags-outline"} 
          size={24} 
          color={activeRoute.includes('/offer') ? "#9E39BF" : "gray"} 
        />
        <Text 
          className={`text-xs mt-1 ${activeRoute.includes('/offer') ? "text-primary" : "text-gray-500"}`}
        >
          Offer
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        className="items-center"
        onPress={() => router.push('/(home)/profile')}
      >
        <Ionicons 
          name={activeRoute.includes('/profile') ? "person" : "person-outline"} 
          size={24} 
          color={activeRoute.includes('/profile') ? "#9E39BF" : "gray"} 
        />
        <Text 
          className={`text-xs mt-1 ${activeRoute.includes('/profile') ? "text-primary" : "text-gray-500"}`}
        >
          Profile
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default BottomTabBar;