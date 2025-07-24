import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StatusBar as RNStatusBar, Animated, Easing, Image, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getBookingStatus, sendBookingRequest, BookingRequest, checkUnifiedStatus, cancelPendingRequestById } from '../../services/bookingService';
import Svg, { Circle } from 'react-native-svg';

export default function WaitingTherapist() {
  const router = useRouter();
  const params = useLocalSearchParams();
  let { therapistId, therapistName, services, distance, latitude, longitude, address, locationName, bookingId } = params;
  const didUnmount = useRef(false);
  if (Array.isArray(bookingId)) bookingId = bookingId[0];

  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusCheckTimer, setStatusCheckTimer] = useState<NodeJS.Timeout | null>(null);
  const [isPendingRequest, setIsPendingRequest] = useState(false);
  const [currentPollingIsPendingRequest, setCurrentPollingIsPendingRequest] = useState(false);
  const [initialBookingDone, setInitialBookingDone] = useState(!!bookingId);
  const [secondsLeft, setSecondsLeft] = useState<number>(120);

  const flipAnimation = useRef(new Animated.Value(0)).current;
  const scaleAnimation = useRef(new Animated.Value(1)).current;
  const progressAnimation = useRef(new Animated.Value(0)).current;

  // Circular Progress Timer Component
  const CircularProgressTimer = ({ secondsLeft, totalSeconds = 120 }: { secondsLeft: number; totalSeconds?: number }) => {
    const size = 200;
    const strokeWidth = 8;
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const progress = (totalSeconds - secondsLeft) / totalSeconds;
    const strokeDashoffset = circumference - (progress * circumference);
    
    // Animate progress
    useEffect(() => {
      Animated.timing(progressAnimation, {
        toValue: progress,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }, [progress]);
    
    // Color based on time remaining
    const getProgressColor = () => {
      if (secondsLeft > 60) return '#10B981'; // Green - plenty of time
      if (secondsLeft > 30) return '#F59E0B'; // Yellow - getting close
      return '#EF4444'; // Red - running out of time
    };
    
    const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };
    
    return (
      <View className="items-center justify-center mb-8">
        <View className="relative items-center justify-center">
          <Svg width={size} height={size} className="transform -rotate-90">
            {/* Background circle */}
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#E5E7EB"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {/* Progress circle */}
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={getProgressColor()}
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </Svg>
          
          {/* Timer content in center */}
          <View className="absolute inset-0 items-center justify-center">
            <View className="items-center">
              {/* Hourglass icon */}
              <Animated.View 
                className="mb-2"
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
                  style={{ width: 40, height: 40 }}
                  resizeMode="contain"
                />
              </Animated.View>
              
              {/* Time display */}
              <Text className="text-2xl font-bold text-gray-800 mb-1">
                {formatTime(secondsLeft)}
              </Text>
              <Text className="text-sm text-gray-500 text-center">
                Time remaining
              </Text>
            </View>
          </View>
        </View>
        
        {/* Progress indicator text */}
        <View className="mt-4 px-6">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-sm text-gray-600">Waiting for response </Text>
            <Text className="text-sm font-medium" style={{ color: getProgressColor() }}>
              {Math.round((1 - progress) * 100)}%
            </Text>
          </View>
          <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <Animated.View 
              className="h-full rounded-full"
              style={{
                backgroundColor: getProgressColor(),
                width: `${(1 - progress) * 100}%`
              }}
            />
          </View>
        </View>
      </View>
    );
  };
  
  useEffect(() => {
    didUnmount.current = false;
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
      setInitialBookingDone(true);
      startStatusPolling(bookingId, true);
    } else {
      sendInitialBookingRequest();
    }

    let countdownTimer: NodeJS.Timeout | null = null;
    if (initialBookingDone) {
      countdownTimer = setInterval(() => {
        setSecondsLeft(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      didUnmount.current = true;
      if (countdownTimer) clearInterval(countdownTimer);
      if (statusCheckTimer) clearInterval(statusCheckTimer);
    };
  }, [initialBookingDone, bookingId]);

  const sendInitialBookingRequest = async () => {
    if (!therapistId || !services || !latitude || !longitude) {
      Alert.alert('Error', 'Missing booking information');
      router.back();
      return;
    }

    try {
      const servicesData = JSON.parse(services as string);
      const servicesPrices: { [key: string]: number } = {};
      servicesData.forEach((service: any) => {
        servicesPrices[service.name.toLowerCase()] = service.price;
      });

      const now = new Date();
      const startTime = new Date(now.getTime() + 60 * 60 * 1000);
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

      const bookingRequest: BookingRequest = {
        id: Number(therapistId),
        services: servicesPrices,
        timeslot_from: startTime.toISOString(),
        timeslot_to: endTime.toISOString(),
        latitude: parseFloat(parseFloat(latitude as string).toFixed(6)),
        longitude: parseFloat(parseFloat(longitude as string).toFixed(6)),
        distance: parseFloat(parseFloat(distance as string).toFixed(6))
      };

      console.log('📤 Sending booking request:', bookingRequest);

      const response = await sendBookingRequest(bookingRequest);
      if (response.success && response.data) {
        console.log('✅ Booking request sent successfully:', response.data);
        console.log('🔍 Debug - pending_booking_id:', response.data.pending_booking_id);
        console.log('🔍 Debug - booking_id:', response.data.booking_id);
        console.log('🔍 Debug - response.data keys:', Object.keys(response.data));
        
        // Use pending_booking_id if available, otherwise fall back to booking_id
        const bookingIdToUse = response.data.pending_booking_id || response.data.booking_id;
        const isPending = response.data.status === 'sent' || !!response.data.pending_booking_id;
        
        console.log('🔍 Debug - bookingIdToUse:', bookingIdToUse);
        console.log('🔍 Debug - isPending:', isPending);
        
        setIsPendingRequest(isPending);
        setInitialBookingDone(true);
        
        if (bookingIdToUse) {
          startStatusPolling(bookingIdToUse, isPending);
        } else {
          console.error('❌ No booking ID or pending booking ID in response');
          console.error('❌ Debug - Full response.data:', JSON.stringify(response.data, null, 2));
          Alert.alert('Error', 'Invalid booking response - no tracking ID');
          router.back();
        }
      } else {
        console.error('❌ Booking request failed:', response.error);
        Alert.alert('Error', response.error || 'Failed to send booking request');
        router.back();
      }
    } catch (error) {
      console.error('❌ Error sending booking request:', error);
      Alert.alert('Error', 'Failed to send booking request');
      router.back();
    }
  };

  const cancelPendingRequest = async (pendingId: number | string) => {
    try {
      console.log('⏳ Cancelling pending request due to timeout:', pendingId);
      const result = await cancelPendingRequestById(pendingId);
      if (result.success) {
        console.log('✅ Pending request cancelled');
      } else {
        console.error('❌ Failed to cancel pending request:', result.error);
      }
    } catch (error) {
      console.error('❌ Error cancelling pending request:', error);
    }
    Alert.alert(
      'No Response',
      'Therapist did not accept your request in time. Please try another therapist.',
      [
        {
          text: 'OK',
          onPress: () => router.replace('/(home)/home')
        }
      ]
    );
  };

  const startStatusPolling = (id: number | string, isRequestPending: boolean = false) => {
    let pollId = bookingId || id;
    if (Array.isArray(pollId)) pollId = pollId[0];
    console.log('⏰ Starting status polling for booking ID:', pollId, 'isPendingRequest:', isRequestPending);

    setIsPendingRequest(isRequestPending);
    setCurrentPollingIsPendingRequest(isRequestPending);

    if (statusCheckTimer) {
      clearInterval(statusCheckTimer);
    }

    let elapsed = 0;
    const pollInterval = 3000;
    const maxWait = 120000;
    const timer = setInterval(() => {
      if (didUnmount.current) {
        clearInterval(timer);
        setStatusCheckTimer(null);
        return;
      }
      elapsed += pollInterval;
      console.log('⏰ Polling interval triggered - checking status...', `Elapsed: ${elapsed}ms`);
      checkBookingStatus(pollId, isRequestPending);
      if (elapsed >= maxWait) {
        clearInterval(timer);
        setStatusCheckTimer(null);
        if (!didUnmount.current) {
          cancelPendingRequest(pollId);
        }
      }
    }, pollInterval);
    setStatusCheckTimer(timer);
    checkBookingStatus(pollId, isRequestPending);
  };

  const checkBookingStatus = async (id?: number | string, isRequestPending?: boolean) => {
    if (didUnmount.current) return;
    
    let currentBookingId = bookingId || id;
    if (Array.isArray(currentBookingId)) currentBookingId = currentBookingId[0];
    const currentIsPendingRequest = isRequestPending !== undefined ? isRequestPending : isPendingRequest;

    console.log('🔍 checkBookingStatus called with:', {
      id,
      bookingId,
      currentBookingId,
      checkingStatus,
      isPendingRequest,
      isRequestPending,
      currentIsPendingRequest
    });

    if (!currentBookingId) {
      console.log('⚠️ Skipping status check - no booking ID');
      return;
    }

    setCheckingStatus(true);
    
    try {
      if (didUnmount.current) {
        setCheckingStatus(false);
        return;
      }
      
      console.log('🔍 Checking unified status for ID:', currentBookingId, 'isPendingRequest:', currentIsPendingRequest);
      const response = await checkUnifiedStatus(String(currentBookingId), currentIsPendingRequest);

      if (response.success && response.data) {
        console.log('📊 Unified status response:', response.data);

        const shouldNavigate = response.data.status === 'accepted';
        
        if (shouldNavigate) {
          if (statusCheckTimer) {
            clearInterval(statusCheckTimer);
            setStatusCheckTimer(null);
          }
          
          didUnmount.current = true;
          console.log('✅ Booking accepted! Navigating to book appointment...');
          
          setCheckingStatus(false);
          
          router.replace({
            pathname: '/(home)/book_appointment',
            params: {
              id: therapistId,
              name: therapistName,
              services: services,
              distance: distance,
              latitude: latitude,
              longitude: longitude,
              address: address,
              locationName: locationName,
              bookingId: currentBookingId.toString()
            }
          });
          return;
        } 
        
        if (response.data.status === 'rejected') {
          if (statusCheckTimer) {
            clearInterval(statusCheckTimer);
            setStatusCheckTimer(null);
          }
          didUnmount.current = true;
          setCheckingStatus(false);
          cancelPendingRequest(currentBookingId);
          return;
        }

        if (currentIsPendingRequest && !response.data.isPendingRequest) {
          console.log('🔄 Status changed from pending request to booking');
          setIsPendingRequest(false);
          setCurrentPollingIsPendingRequest(false);
        }

        console.log('📊 Status still pending, continuing to poll...');
        
      } else {
        console.error('❌ Failed to get unified status:', response.error);
      }
    } catch (error) {
      console.error('❌ Error checking unified status:', error);
    } finally {
      if (!didUnmount.current) {
        setCheckingStatus(false);
      }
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
      <View className="py-10 px-4">
        <TouchableOpacity 
          className="flex-row items-center"
          onPress={handleBack}
        >
          <Ionicons name="chevron-back" size={24} color="black" />
          <Text className="text-lg ml-1 text-black">Back</Text>
        </TouchableOpacity>
      </View>
      <View className="flex-1 justify-center items-center px-5">
        {/* Show circular progress timer when booking is done */}
        {initialBookingDone ? (
          <CircularProgressTimer secondsLeft={secondsLeft} totalSeconds={120} />
        ) : (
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
        )}

        <Text className="text-xl font-bold text-center mb-5">
          {initialBookingDone ? 
            'Waiting for the Therapist to Accept the Request' : 
            'Sending Booking Request...'
          }
        </Text>
        
        <Text className="text-sm text-gray-500 text-center px-4">
          {initialBookingDone ? 
            `${therapistName || 'The therapist'} will be notified of your booking request. Please wait while they review and accept it.` :
            'Please wait while we send your booking request...'
          }
        </Text>
      </View>
    </View>
  );
}