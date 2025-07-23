import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Dimensions, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Therapist } from '../../services/therapistSearchService';
import { LocationWebSocketService, LocationMessage, LocationData } from '../../services/locationWebSocketService';

const { width, height } = Dimensions.get('window');

export default function TherapistTracking() {  
  const router = useRouter();
  const params = useLocalSearchParams();
  const { therapistName = "Shofie Sen", bookingId, therapistId } = params;
  const [remainingTime, setRemainingTime] = useState('3:35');
  const [therapist, setTherapist] = useState<Therapist | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');

  // Initialize with default Bangkok coordinates
  const [therapistLocation, setTherapistLocation] = useState<LocationData>({
    latitude: 13.756331,
    longitude: 100.501762,
  });

  const [userLocation, setUserLocation] = useState<LocationData>({
    latitude: 13.751331,
    longitude: 100.492762,
  });

  const wsServiceRef = useRef<LocationWebSocketService | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const [minutes, seconds] = remainingTime.split(':').map(Number);
      let newSeconds = seconds - 1;
      let newMinutes = minutes;

      if (newSeconds < 0) {
        newSeconds = 59;
        newMinutes -= 1;
      }

      if (newMinutes < 0) {
        clearInterval(timer);
        return;
      }

      setRemainingTime(`${newMinutes}:${newSeconds.toString().padStart(2, '0')}`);
    }, 60000);

    return () => clearInterval(timer);
  }, [remainingTime]);

  // Initialize WebSocket connection for real-time location tracking
  useEffect(() => {
    initializeLocationTracking();
    
    return () => {
      cleanup();
    };
  }, [therapistId]);

  const initializeLocationTracking = async () => {
    if (!therapistId) {
      console.warn('No therapist ID provided for location tracking');
      return;
    }

    try {
      // Get customer ID from storage or context
      const customerId = '1'; // TODO: Get from user context/storage
      
      wsServiceRef.current = new LocationWebSocketService({
        customerId,
        therapistId: therapistId as string,
        onLocationUpdate: (locationMessage: LocationMessage) => {
          console.log('Received location update:', locationMessage);
          setTherapistLocation({
            latitude: locationMessage.latitude,
            longitude: locationMessage.longitude,
          });
        },
        onConnect: () => {
          console.log('Location tracking connected');
          setConnectionStatus('connected');
        },
        onDisconnect: (code) => {
          console.log('Location tracking disconnected:', code);
          setConnectionStatus('disconnected');
        },
        onError: (error) => {
          console.error('Location tracking error:', error);
          setConnectionStatus('disconnected');
          Alert.alert('Connection Error', 'Failed to connect to location tracking service');
        }
      });

      setConnectionStatus('connecting');
      await wsServiceRef.current.connect();
    } catch (error) {
      console.error('Error initializing location tracking:', error);
      setConnectionStatus('disconnected');
    }
  };

  const cleanup = () => {
    wsServiceRef.current?.disconnect();
    wsServiceRef.current = null;
  };

  // Fallback to static location if WebSocket fails
  useEffect(() => {
    if (therapist?.address && connectionStatus === 'disconnected') {
      setTherapistLocation({
        latitude: therapist.address.latitude,
        longitude: therapist.address.longitude
      });
    }
  }, [therapist, connectionStatus]);

  const handleCancel = () => {
    router.replace({
      pathname: '/cancel_therapist',
      params: { bookingId }
    });
  };

  const handleChat = () => {
    // TODO: Implement chat functionality
  };


  const TherapistMarkerIcon = () => (
    <View style={styles.markerContainer}>
      <View style={styles.therapistMarker}>
        <View style={{ width: 12, height: 12, backgroundColor: 'white', borderRadius: 6 }} />
      </View>
    </View>
  );

  const UserMarkerIcon = () => (
    <View style={styles.markerContainer}>
      <View style={styles.userMarker}>
        <View style={{ width: 12, height: 12, backgroundColor: 'white', borderRadius: 6 }} />
      </View>
    </View>
  );

  return (
    <View className="flex-1">
      <StatusBar style="dark" />

      <View style={styles.mapContainer}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={{
            latitude: (therapistLocation.latitude + userLocation.latitude) / 2,
            longitude: (therapistLocation.longitude + userLocation.longitude) / 2,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02
          }}
        >
          <Marker coordinate={therapistLocation}>
            <TherapistMarkerIcon />
          </Marker>
          <Marker coordinate={userLocation}>
            <UserMarkerIcon />
          </Marker>
          <Polyline
            coordinates={[therapistLocation, userLocation]}
            strokeWidth={4}
            strokeColor="#9E39BF"
          />
        </MapView>
      </View>

      <TouchableOpacity
        className="absolute top-12 left-4 bg-white p-2 rounded-full shadow-md"
        onPress={() => router.back()}
      >
        <Ionicons name="chevron-back" size={24} color="#333" />
      </TouchableOpacity>

      {/* Connection Status Indicator */}
      <View className="absolute top-12 right-4 bg-white px-3 py-2 rounded-full shadow-md flex-row items-center">
        <View 
          style={[
            { width: 8, height: 8, borderRadius: 4 },
            { backgroundColor: connectionStatus === 'connected' ? '#4CAF50' : connectionStatus === 'connecting' ? '#FF9800' : '#F44336' }
          ]} 
        />
        <Text className="text-xs ml-2">
          {connectionStatus === 'connected' ? 'Live' : connectionStatus === 'connecting' ? 'Connecting...' : 'Offline'}
        </Text>
      </View>

      <View className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-lg">
        <View className="w-16 h-1 bg-gray-300 rounded-full self-center my-3" />

        <View className="px-4 pb-6">
          <Text className="text-center text-lg font-medium mb-2">
            Your Therapist is coming in {remainingTime}
          </Text>
          
          {/* Location Status */}
          <View className="mb-4 p-2 bg-blue-50 rounded-lg">
            <Text className="text-center text-sm text-blue-800">
              {connectionStatus === 'connected' 
                ? '🟢 Live location tracking active'
                : connectionStatus === 'connecting'
                ? '🟡 Connecting to live tracking...'
                : '🔴 Using last known location'
              }
            </Text>
          </View>

          <View className="flex-row items-center pb-4 border-b border-gray-200">
            <Image
              source={require('../../assets/images/therapist/profile-img.png')}
              className="w-12 h-12 rounded-lg"
            />
            <View className="ml-3 flex-1">
              <Text className="font-medium">{therapistName}</Text>
              <View className="flex-row items-center">
                <Ionicons name="location-outline" size={14} color="#666" />
                <Text className="text-gray-500 text-xs ml-1">{therapist?.address?.address || 'Location updating...'}</Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="star" size={14} color="#FFD700" />
                <Text className="text-gray-500 text-xs ml-1">4.9 (31 reviews)</Text>
              </View>
            </View>
          </View>

          <View className="my-3">
            <View className='flex-row justify-between items-center'>
              <Text className="text-gray-700 mb-2">Payment method</Text>
              <Text className="font-bold text-lg">THB 220.00</Text>
            </View>

            <View className="flex-row items-center">
              <View className="flex-row items-center bg-[#FDF6FF] border border-primary p-2 rounded-lg w-full">
                <View className="w-12 h-12 rounded items-center justify-center mr-2">
                  <Image
                    source={require('../../assets/images/payment/Visa.png')}
                    style={{ width: 30, height: 20 }}
                    resizeMode="contain"
                  />
                </View>
                <View className='flex-1 flex-col text-left'>
                  <Text className="text-gray-600 text-sm">**** **** **** 8970</Text>
                  <Text className="text-gray-400 text-xs ml-2">Expires: 12/26</Text>
                </View>
              </View>
            </View>
          </View>

          <View className="flex-row justify-between mt-2">
            <View className='flex-row gap-2'>
              <TouchableOpacity
                className="w-12 h-12 border border-primary rounded-full flex-row justify-center items-center"
                onPress={handleChat}
              >
                <Ionicons name="call-outline" size={20} color="#9E39BF" />
              </TouchableOpacity>
              <TouchableOpacity
                className="w-12 h-12 border border-primary rounded-full flex-row justify-center items-center"
                onPress={handleChat}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={20} color="#9E39BF" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              className="w-[48%] h-12 bg-primary rounded-md flex-row justify-center items-center"
              onPress={handleCancel}
            >
              <Text className="text-white font-medium">Cancel Therapist</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mapContainer: {
    width,
    height,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  therapistMarker: {
    backgroundColor: '#9E39BF',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  userMarker: {
    backgroundColor: '#9E39BF',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
});
