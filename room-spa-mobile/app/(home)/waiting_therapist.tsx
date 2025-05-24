import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StatusBar as RNStatusBar, Animated, Easing, Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function WaitingTherapist() {
  const router = useRouter();
  const flipAnimation = useRef(new Animated.Value(0)).current;
  const scaleAnimation = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(flipAnimation, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
    
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnimation, {
          toValue: 1.05,
          duration: 2000,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnimation, {
          toValue: 0.95,
          duration: 2000,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handleBack = () => {
    router.back();
  };
  return (
    <View className="flex-1 bg-white" style={{ marginTop: RNStatusBar.currentHeight || 0 }}>
      <StatusBar style="dark" />
      <View className="py-10 px-4">        <TouchableOpacity 
          className="flex-row items-center"
          onPress={handleBack}
        >
          <Ionicons name="chevron-back" size={24} color="black" />
          <Text className="text-lg ml-1 text-black">Back</Text>
        </TouchableOpacity>
      </View>
      <View className="flex-1 justify-center items-center px-5">
        <Animated.View 
          className="mb-8 items-center justify-center"
          style={{
            transform: [
              {
                rotateX: flipAnimation.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: ['0deg', '180deg', '360deg']
                })
              },
              { scale: scaleAnimation }
            ]
          }}
        >
          <Image 
            source={require('../../assets/images/hourglass.png')} 
            style={{ width: 70, height: 70 }}
            resizeMode="contain"
          />
        </Animated.View>

        <Text className="text-xl font-bold text-center mb-5">
          Waiting for the Therapist to Accept the Request
        </Text>
        
        <Text className="text-sm text-gray-500 text-center">
          The therapist will be notified of your booking request.
          Please wait while they review and accept it.
        </Text>
      </View>
    </View>
  );
}
