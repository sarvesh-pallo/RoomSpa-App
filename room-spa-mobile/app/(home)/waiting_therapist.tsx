import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StatusBar as RNStatusBar, Animated, Easing, Image, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getBookingStatus } from '../../services/bookingService';

export default function WaitingTherapist() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { bookingId, therapistName } = params;
  
  const [checkingStatus, setCheckingStatus] = useState(false);  const [statusCheckTimer, setStatusCheckTimer] = useState<NodeJS.Timeout | null>(null);
  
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
    if (bookingId) {
      const timer = setInterval(() => {
        checkBookingStatus();
      }, 10000);
      
      setStatusCheckTimer(timer);
      
      checkBookingStatus();
    }
    
    return () => {
      if (statusCheckTimer) {
        clearInterval(statusCheckTimer);
      }
    };
  }, [bookingId]);

  const checkBookingStatus = async () => {
    if (!bookingId || checkingStatus) return;
    
    try {
      setCheckingStatus(true);
      
      const response = await getBookingStatus(Number(bookingId));
        if (response.success && response.data) {
        if (response.data.status === 'accepted') {
          if (statusCheckTimer) {
            clearInterval(statusCheckTimer);
          }
          
          router.replace({
            pathname: '/(home)/booking_success',
            params: { therapistName: therapistName || 'Therapist' }
          });
        }
        else if (response.data.status === 'rejected') {
          if (statusCheckTimer) {
            clearInterval(statusCheckTimer);
          }
          
          Alert.alert(
            'Booking Rejected',
            'Unfortunately, the therapist is not available at the moment. Please try booking with another therapist.',
            [
              { 
                text: 'OK', 
                onPress: () => router.replace('/home')
              }
            ]
          );
        }
      }
    } catch (error) {
      console.error('Error checking booking status:', error);
    } finally {
      setCheckingStatus(false);
    }
  };
  const handleBack = () => {
    if (statusCheckTimer) {
      clearInterval(statusCheckTimer);
    }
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
