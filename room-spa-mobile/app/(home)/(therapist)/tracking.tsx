import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { LocationWebSocketService, LocationData } from '../../../services/locationWebSocketService';

const { width, height } = Dimensions.get('window');

export default function TherapistTracking() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { customerId, bookingId } = params;
  
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [locationPermission, setLocationPermission] = useState(false);
  
  const wsServiceRef = useRef<LocationWebSocketService | null>(null);
  const locationSubscriptionRef = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    requestLocationPermission();
    return () => {
      cleanup();
    };
  }, []);

  const requestLocationPermission = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Location permission is required to share your location with the customer.',
          [{ text: 'OK' }]
        );
        return;
      }
      setLocationPermission(true);
    } catch (error) {
      console.error('Error requesting location permission:', error);
      Alert.alert('Error', 'Failed to request location permission');
    }
  };

  const initializeWebSocket = async () => {
    if (!customerId) {
      Alert.alert('Error', 'Customer ID is required to start location sharing');
      return;
    }

    try {
      // Get therapist ID from storage or context
      const therapistId = '1'; // TODO: Get from user context/storage
      
      wsServiceRef.current = new LocationWebSocketService({
        customerId: customerId as string,
        therapistId,
        onConnect: () => {
          console.log('WebSocket connected');
          setConnectionStatus('connected');
        },
        onDisconnect: (code) => {
          console.log('WebSocket disconnected with code:', code);
          setConnectionStatus('disconnected');
          if (isSharing) {
            Alert.alert('Connection Lost', 'Location sharing has been interrupted. Attempting to reconnect...');
          }
        },
        onError: (error) => {
          console.error('WebSocket error:', error);
          setConnectionStatus('disconnected');
          Alert.alert('Connection Error', 'Failed to connect to location service');
        }
      });

      setConnectionStatus('connecting');
      await wsServiceRef.current.connect();
    } catch (error) {
      console.error('Error initializing WebSocket:', error);
      setConnectionStatus('disconnected');
      Alert.alert('Error', 'Failed to initialize location sharing service');
    }
  };

  const startLocationSharing = async () => {
    if (!locationPermission) {
      await requestLocationPermission();
      return;
    }

    try {
      // Initialize WebSocket if not already done
      if (!wsServiceRef.current) {
        await initializeWebSocket();
      }

      // Start location tracking
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 10, // Update every 10 meters
        },
        (location) => {
          const locationData: LocationData = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };
          
          setCurrentLocation(locationData);
          
          // Send location via WebSocket
          if (wsServiceRef.current?.isConnected()) {
            wsServiceRef.current.sendLocation(locationData);
          }
        }
      );

      locationSubscriptionRef.current = subscription;
      setIsSharing(true);

    } catch (error) {
      console.error('Error starting location sharing:', error);
      Alert.alert('Error', 'Failed to start location sharing');
    }
  };

  const stopLocationSharing = () => {
    if (locationSubscriptionRef.current) {
      locationSubscriptionRef.current.remove();
      locationSubscriptionRef.current = null;
    }
    
    wsServiceRef.current?.disconnect();
    wsServiceRef.current = null;
    
    setIsSharing(false);
    setConnectionStatus('disconnected');
    setCurrentLocation(null);
  };

  const cleanup = () => {
    stopLocationSharing();
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return '#4CAF50';
      case 'connecting': return '#FF9800';
      case 'disconnected': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Connected';
      case 'connecting': return 'Connecting...';
      case 'disconnected': return 'Disconnected';
      default: return 'Unknown';
    }
  };

  const TherapistMarkerIcon = () => (
    <View style={styles.markerContainer}>
      <View style={styles.therapistMarker}>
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
          region={currentLocation ? {
            latitude: currentLocation.latitude,
            longitude: currentLocation.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01
          } : {
            latitude: 13.756331,
            longitude: 100.501762,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02
          }}
          showsUserLocation={true}
          followsUserLocation={isSharing}
        >
          {currentLocation && (
            <Marker coordinate={currentLocation}>
              <TherapistMarkerIcon />
            </Marker>
          )}
        </MapView>
      </View>

      {/* Header */}
      <TouchableOpacity
        className="absolute top-12 left-4 bg-white p-2 rounded-full shadow-md"
        onPress={() => router.back()}
      >
        <Ionicons name="chevron-back" size={24} color="#333" />
      </TouchableOpacity>

      {/* Connection Status */}
      <View className="absolute top-12 right-4 bg-white px-3 py-2 rounded-full shadow-md flex-row items-center">
        <View 
          style={[styles.statusDot, { backgroundColor: getConnectionStatusColor() }]} 
        />
        <Text className="text-xs ml-2">{getConnectionStatusText()}</Text>
      </View>

      {/* Bottom Panel */}
      <View className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-lg">
        <View className="w-16 h-1 bg-gray-300 rounded-full self-center my-3" />

        <View className="px-4 pb-6">
          <Text className="text-center text-lg font-medium mb-2">
            Location Sharing
          </Text>
          
          <Text className="text-center text-sm text-gray-600 mb-4">
            Share your real-time location with your customer
          </Text>

          {/* Current Location Info */}
          {currentLocation && (
            <View className="bg-gray-50 p-3 rounded-lg mb-4">
              <Text className="text-sm font-medium mb-1">Current Location</Text>
              <Text className="text-xs text-gray-600">
                Lat: {currentLocation.latitude.toFixed(6)}, 
                Lng: {currentLocation.longitude.toFixed(6)}
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View className="flex-row justify-center gap-4">
            {!isSharing ? (
              <TouchableOpacity
                className="flex-1 h-12 bg-primary rounded-md flex-row justify-center items-center"
                onPress={startLocationSharing}
                disabled={connectionStatus === 'connecting'}
              >
                {connectionStatus === 'connecting' ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <>
                    <Ionicons name="location" size={20} color="white" />
                    <Text className="text-white font-medium ml-2">Start Sharing</Text>
                  </>
                )}
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                className="flex-1 h-12 bg-red-500 rounded-md flex-row justify-center items-center"
                onPress={stopLocationSharing}
              >
                <Ionicons name="stop" size={20} color="white" />
                <Text className="text-white font-medium ml-2">Stop Sharing</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Status Info */}
          <View className="mt-4 p-3 bg-blue-50 rounded-lg">
            <Text className="text-sm font-medium text-blue-800 mb-1">
              {isSharing ? 'Location Sharing Active' : 'Location Sharing Inactive'}
            </Text>
            <Text className="text-xs text-blue-600">
              {isSharing 
                ? 'Your location is being shared with the customer in real-time'
                : 'Tap "Start Sharing" to begin sharing your location'
              }
            </Text>
          </View>

          {/* Booking Info */}
          {bookingId && (
            <View className="mt-3 p-2 bg-gray-100 rounded-lg">
              <Text className="text-xs text-gray-600">
                Booking ID: {bookingId}
              </Text>
            </View>
          )}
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
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});