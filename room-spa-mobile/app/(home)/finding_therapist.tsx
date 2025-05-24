import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StatusBar as RNStatusBar, Animated, Easing } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function FindingTherapist() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { services, total } = params;
  

  const [selectedServices, setSelectedServices] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  
  useEffect(() => {
    if (services) {
      try {
        const parsedServices = JSON.parse(services as string);
        setSelectedServices(parsedServices);
      } catch (error) {
        console.error('Error parsing services:', error);
      }
    }
    
    if (total) {
      setTotalPrice(parseFloat(total as string));
    }
  }, [services, total]);
  
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0.4)).current;  
  
  useEffect(() => {
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 2500, 
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
    
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 1200,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.95,
          duration: 1200,
          easing: Easing.ease,
          useNativeDriver: true,
        })
      ])
    ).start();
    
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacityAnim, {
          toValue: 0.7,
          duration: 1500,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.3,
          duration: 1500,
          easing: Easing.ease,
          useNativeDriver: true,
        })
      ])
    ).start();    const timer = setTimeout(() => {
      router.replace('/(home)/available_therapist');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View className="flex-1 bg-white" style={{ marginTop: RNStatusBar.currentHeight || 0 }}>
      <StatusBar style="dark" />

      <View className="py-10 px-4">
        <TouchableOpacity 
          className="flex-row items-center"
          onPress={() => router.back()}
        >
          <Text>
            <Ionicons name="chevron-back" size={24} color="#9E39BF" />
          </Text>
          <Text className="text-lg ml-1">Back</Text>
        </TouchableOpacity>
      </View>
      
      <View className="flex-1 justify-center items-center px-5">
        <View className="w-60 h-60 mb-10">
          <View className="relative w-full h-full border-2 border-primary rounded-full overflow-hidden">
            <Animated.View className="absolute inset-0 border-2 border-purple-300 rounded-full" style={{
              transform: [
                { scale: pulseAnim }
              ],
              margin: 4
            }} />
            
            <View className="absolute inset-0 items-center justify-center">
              <Animated.View 
                style={{
                  width: '100%',
                  height: '100%',
                  position: 'absolute',
                  transform: [
                    { 
                      rotate: rotateAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0deg', '360deg']
                      }) 
                    }
                  ],
                }}
              >
                <Animated.View 
                  style={{
                    width: '50%',
                    height: '50%',
                    backgroundColor: 'rgba(158, 57, 191, 0.5)',
                    position: 'absolute',
                    right: 0,
                    bottom: '50%',
                    borderBottomLeftRadius: 120,
                    opacity: opacityAnim
                  }}
                />
              </Animated.View>
              <View className="w-4 h-4 bg-primary rounded-full" />
            </View>
          </View>        
          </View>
        
        <Text className="text-2xl font-semibold text-center text-primary mb-2">
          Finding Therapist Around You...
        </Text>
        <Text className="text-sm text-black text-center">
          We're searching for the best therapists near your location
        </Text>
      </View>
    </View>
  );
}
