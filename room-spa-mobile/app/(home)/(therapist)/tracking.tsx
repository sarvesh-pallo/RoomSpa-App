import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { LocationWebSocketService, LocationData } from '../../../services/locationWebSocketService';
import { fetchBooking } from '../../../services/bookingService';
import { getUserProfile } from '../../../services/authService';
import { getAuthToken } from '../../../services/storageService';
import { updateTherapistLocation } from '../../../services/therapistService';
import { TherapistMarker, CustomerMarker } from '../../../components/CustomMapMarkers';

const { width, height } = Dimensions.get('window');

export default function TherapistTracking() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { customerId, bookingId, customerName = "Customer" } = params;
  
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [customerLocation, setCustomerLocation] = useState<LocationData | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [locationPermission, setLocationPermission] = useState(false);
  // Initialize therapist ID from params if available, otherwise it will be set from profile
  // Use useRef to ensure therapist ID persists across renders
  const therapistIdRef = useRef<string>(params.therapist_id ? String(params.therapist_id) : '');
  const [therapistId, setTherapistId] = useState<string>(therapistIdRef.current);
  
  // Update the ref whenever therapist ID changes
  useEffect(() => {
    if (therapistId) {
      therapistIdRef.current = therapistId;
    }
  }, [therapistId]);
  const [bookingDetails, setBookingDetails] = useState<any>(null);
  const [estimatedTime, setEstimatedTime] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [therapistOnline, setTherapistOnline] = useState(false);
  const [customerOnline, setCustomerOnline] = useState(false);
  
  const wsServiceRef = useRef<LocationWebSocketService | null>(null);
  const locationSubscriptionRef = useRef<Location.LocationSubscription | null>(null);

  // Check if user is a therapist
  const checkUserRole = async () => {
    try {
      const token = await getAuthToken();
      if (!token) {
        console.error('❌ No auth token available for role check');
        return false;
      }
      
      const profileResponse = await getUserProfile(token);
      if (!profileResponse.success || !profileResponse.data) {
        console.error('❌ Failed to get user profile for role check');
        return false;
      }
      
      const isTherapist = profileResponse.data.role === 'therapist';
      if (!isTherapist) {
        console.error('❌ User is not a therapist, cannot update location or connect to WebSocket');
      }
      
      return isTherapist;
    } catch (error) {
      console.error('❌ Error checking user role:', error);
      return false;
    }
  };
  
  useEffect(() => {
    const initializeTracking = async () => {
      // First check if user is a therapist
      const isTherapist = await checkUserRole();
      if (!isTherapist) {
        console.error('❌ User is not a therapist, aborting tracking initialization');
        return;
      }
      
      await requestLocationPermission();
      
      // Fetch booking details first to ensure therapistId is set
      await fetchBookingDetails();
      
      console.log('🔍 DEBUG - After fetchBookingDetails:', { therapistId, customerId });
      
      // Only start location sharing if we have the necessary permissions and IDs
      if (locationPermission && therapistId && customerId) {
        console.log('📍 Starting location sharing with IDs:', { therapistId, customerId });
        startLocationSharing();
      } else {
        console.warn('⚠️ Cannot start location sharing:', { 
          hasLocationPermission: locationPermission,
          hasTherapistId: !!therapistId,
          hasCustomerId: !!customerId
        });
      }
    };
    
    initializeTracking();
    
    return () => {
      cleanup();
    };
  }, [locationPermission, therapistId, customerId]);
  
  useEffect(() => {
    if (locationPermission && !isSharing) {
      startLocationSharing();
    }
  }, [locationPermission]);
  
  // Update therapist location with current device location
  const updateTherapistCurrentLocation = async () => {
    try {
      setIsLoading(true);
      
      // Request location permission if not already granted
      if (!locationPermission) {
        await requestLocationPermission();
      }
      
      // Get current location
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to update your location');
        return;
      }
      
      // Get current position
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High
      });
      
      // Update therapist location in the backend
      // Limit coordinates to 6 decimal places to comply with API validation
      const locationData = {
        latitude: location.coords.latitude.toFixed(6).toString(),
        longitude: location.coords.longitude.toFixed(6).toString(),
        address: "Current Location", // This could be improved with reverse geocoding
        service_radius: "10.00" // Default service radius
      };
      
      const response = await updateTherapistLocation(locationData);
      
      if (response.success) {
        console.log('✅ Therapist location updated successfully:', locationData);
        
        // Update local state with the new location
        setCurrentLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude
        });
        setTherapistOnline(true);
        
        // If we have booking details, update the source location
        if (bookingDetails) {
          const updatedBookingDetails = { ...bookingDetails };
          updatedBookingDetails.source = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude
          };
          setBookingDetails(updatedBookingDetails);
        }
      } else {
        console.error('❌ Failed to update therapist location:', response.error);
        if (response.error?.includes('403') || response.error?.includes('permission')) {
          console.error('❌ User does not have permission to update therapist location');
          return;
        }
        Alert.alert('Error', 'Failed to update your location');
      }
    } catch (error) {
      console.error('Error updating therapist location:', error);
      Alert.alert('Error', 'Failed to update your location');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchBookingDetails = async () => {
    if (!bookingId) {
      Alert.alert('Error', 'No booking ID provided');
      return;
    }
    
    try {
      setIsLoading(true);
      const token = await getAuthToken();
      if (!token) {
        Alert.alert('Authentication Error', 'Please log in to continue');
        setIsLoading(false);
        return;
      }
      
      // Get therapist ID from profile
      const profileResponse = await getUserProfile(token);
      if (!profileResponse.success || !profileResponse.data) {
        Alert.alert('Profile Error', 'Failed to load your profile information');
        setIsLoading(false);
        return;
      }
      
      const fetchedTherapistId = profileResponse.data.id || profileResponse.data.user_id;
      if (!fetchedTherapistId) {
        Alert.alert('Profile Error', 'Could not determine your therapist ID');
        setIsLoading(false);
        return;
      }
      
      setTherapistId(fetchedTherapistId.toString());
      
      // Fetch booking details
      const actualBookingId = Array.isArray(bookingId) ? bookingId[0] : bookingId;
      const response = await fetchBooking(actualBookingId.toString());
      
      if (response.success && response.data) {
        console.log('📋 Booking details:', response.data);
        setBookingDetails(response.data);
        
        // Set customer location if available in the destination field
        if (response.data.destination) {
          setCustomerLocation({
            latitude: response.data.destination.latitude,
            longitude: response.data.destination.longitude
          });
          setCustomerOnline(true);
        }
        
        // Update therapist's current location and send it to the backend
        await updateTherapistCurrentLocation();
        
        // Calculate estimated time based on distance
        if (response.data.distance) {
          const distanceInKm = parseFloat(response.data.distance);
          const averageSpeedKmPerMinute = 0.5; // 30 km/h in km/minute
          const estimatedMinutes = Math.round(distanceInKm / averageSpeedKmPerMinute);
          const hours = Math.floor(estimatedMinutes / 60);
          const minutes = estimatedMinutes % 60;
          setEstimatedTime(`${hours > 0 ? `${hours}:` : ''}${minutes.toString().padStart(2, '0')}`);
        }
      } else {
        Alert.alert('Error', response.error || 'Failed to fetch booking details');
      }
    } catch (error) {
      console.error('Error fetching booking details:', error);
      Alert.alert('Error', 'Failed to fetch booking information');
    } finally {
      setIsLoading(false);
    }
  };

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
      // Get therapist ID from user profile if not already available
      if (!therapistId) {
        console.log('🔍 Therapist ID not available, getting from profile...');
        const token = await getAuthToken();
        if (!token) {
          Alert.alert('Authentication Error', 'Please log in to continue');
          return;
        }
        
        // Get therapist ID from profile
        const profileResponse = await getUserProfile(token);
        if (!profileResponse.success || !profileResponse.data) {
          Alert.alert('Profile Error', 'Failed to load your profile information');
          return;
        }
        
        const profileTherapistId = profileResponse.data.id || profileResponse.data.user_id;
        if (!profileTherapistId) {
          Alert.alert('Profile Error', 'Could not determine your therapist ID');
          return;
        }
        
        console.log('🔑 Using therapist ID from profile:', profileTherapistId);
        setTherapistId(profileTherapistId.toString());
      }
      
      setConnectionStatus('connecting');
      
      // Validate therapist ID before initializing WebSocket
      if (!therapistId || therapistId.trim() === '') {
        console.log('🔍 Therapist ID not available, using ID from therapistIdRef...');
        
        // Try to use the persisted therapist ID from the ref
        if (therapistIdRef.current && therapistIdRef.current.trim() !== '') {
          console.log('🔑 Using persisted therapist ID:', therapistIdRef.current);
          setTherapistId(therapistIdRef.current);
          return; // Return and let the useEffect trigger this function again with the updated ID
        }
        
        console.error('❌ No valid therapist ID available for WebSocket');
        Alert.alert('Error', 'Could not determine therapist ID for location sharing');
        return;
      }
      
      console.log('📡 Initializing WebSocket with IDs:', {
        customerId,
        therapistId: `"${therapistId}"` // Log with quotes to see if there are any hidden characters
      });
      
      wsServiceRef.current = new LocationWebSocketService({
        customerId: customerId as string,
        therapistId: therapistId.trim(), // Ensure no whitespace
        onConnect: () => {
          setConnectionStatus('connected');
          setTherapistOnline(true);
        },
        onDisconnect: (code) => {
          setConnectionStatus('disconnected');
          setTherapistOnline(false);
          
          if (isSharing) {
            Alert.alert(
              'Connection Lost', 
              'Location sharing has been interrupted. Please check your internet connection.',
              [{ text: 'OK' }]
            );
          }
        },
        onError: (error) => {
          console.error('WebSocket error:', error);
          setConnectionStatus('disconnected');
          setTherapistOnline(false);
          Alert.alert('Connection Error', 'Failed to connect to location service');
        },
        onLocationUpdate: (locationData) => {
          if (locationData.latitude && locationData.longitude) {
            setCustomerLocation({
              latitude: locationData.latitude,
              longitude: locationData.longitude
            });
            setCustomerOnline(true);
          }
        }
      });

      await wsServiceRef.current.connect();
    } catch (error) {
      console.error('Error initializing WebSocket:', error);
      setConnectionStatus('disconnected');
      setTherapistOnline(false);
      Alert.alert('Error', 'Failed to initialize location sharing service');
    }
  };

  // Reference to track last backend location update time
  const lastLocationUpdateRef = useRef<number | null>(null);

  const startLocationSharing = async () => {
    if (!locationPermission) {
      await requestLocationPermission();
      return;
    }

    try {
      setIsLoading(true);
      
      // Update therapist location in the backend first
      await updateTherapistCurrentLocation();
      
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
        async (location) => {
          const locationData: LocationData = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };
          
          setCurrentLocation(locationData);
          setTherapistOnline(true);
          
          // Send location via WebSocket
          if (wsServiceRef.current?.isConnected()) {
            wsServiceRef.current.sendLocation(locationData);
          }
          
          // Periodically update therapist location in the backend (every 30 seconds)
          // This ensures the backend always has the latest location even if WebSocket fails
          const now = new Date().getTime();
          if (!lastLocationUpdateRef.current || (now - lastLocationUpdateRef.current) > 30000) {
            const backendLocationData = {
              latitude: location.coords.latitude.toFixed(6).toString(),
              longitude: location.coords.longitude.toFixed(6).toString(),
              address: "Current Location",
              service_radius: "10.00"
            };
            
            try {
              const response = await updateTherapistLocation(backendLocationData);
              if (response.success) {
                lastLocationUpdateRef.current = now;
                console.log('📍 Periodic location update sent to backend');
              }
            } catch (err) {
              console.error('Failed to update backend location:', err);
            }
          }
        }
      );

      locationSubscriptionRef.current = subscription;
      setIsSharing(true);
      setIsLoading(false);

    } catch (error) {
      console.error('Error starting location sharing:', error);
      setTherapistOnline(false);
      setIsLoading(false);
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
    setTherapistOnline(false);
    setCurrentLocation(null);
  };

  const cleanup = () => {
    console.log('🗑 Cleaning up resources in tracking page');
    
    // Stop location sharing
    if (isSharing) {
      stopLocationSharing();
    }
    
    // Disconnect WebSocket
    if (wsServiceRef.current) {
      console.log('📴 Disconnecting WebSocket connection');
      wsServiceRef.current.disconnect();
      wsServiceRef.current = null;
    }
    
    // Cancel any location subscriptions
    if (locationSubscriptionRef.current) {
      console.log('📴 Cancelling location subscription');
      locationSubscriptionRef.current.remove();
      locationSubscriptionRef.current = null;
    }
    
    // Reset state
    setIsSharing(false);
    setConnectionStatus('disconnected');
    setTherapistOnline(false);
    setCustomerOnline(false);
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

  // Handle chat button press
  const handleChat = () => {
    if (!therapistId || !customerId) {
      Alert.alert('Error', 'Missing customer or therapist information');
      return;
    }
    
    router.push({
      pathname: '/(home)/(therapist)/chat',
      params: {
        booking_id: bookingId,
        customer_name: customerName,
        customer_id: customerId,
        therapist_id: therapistId,
        conversation_id: undefined // Will be created if doesn't exist
      }
    });
  };

  return (
    <View className="flex-1">
      <StatusBar style="dark" />

      <View style={styles.mapContainer}>
        {isLoading ? (
          <View style={[styles.map, { justifyContent: 'center', alignItems: 'center' }]}>
            <ActivityIndicator size="large" color="#9E39BF" />
            <Text className="mt-4 text-gray-600">Loading map...</Text>
          </View>
        ) : (
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            region={currentLocation && customerLocation ? {
              latitude: (currentLocation.latitude + customerLocation.latitude) / 2,
              longitude: (currentLocation.longitude + customerLocation.longitude) / 2,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05
            } : currentLocation ? {
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01
            } : customerLocation ? {
              latitude: customerLocation.latitude,
              longitude: customerLocation.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01
            } : {
              // Default to a central location only if no locations are available
              latitude: 17.408371, // Using coordinates from the API example
              longitude: 78.409298,
              latitudeDelta: 0.02,
              longitudeDelta: 0.02
            }}
            showsUserLocation={false}
            followsUserLocation={isSharing}
          >
            {currentLocation && (
              <Marker 
                coordinate={currentLocation}
                pinColor="#9E39BF" // Purple for therapist
                title="You (Therapist)"
                description={therapistOnline ? "Online" : "Offline"}
              />
            )}
            
            {customerLocation && (
              <Marker 
                coordinate={customerLocation}
                pinColor="#4285F4" // Blue for customer
                title="Customer"
                description={customerOnline ? "Online" : "Offline"}
              />
            )}
            
            {currentLocation && customerLocation && (
              <Polyline
                coordinates={[currentLocation, customerLocation]}
                strokeWidth={4}
                strokeColor="#9E39BF"
                lineDashPattern={[5, 2]}
              />
            )}
          </MapView>
        )}
      </View>

      {/* Header */}
      <TouchableOpacity
        className="absolute top-12 left-4 bg-white p-2 rounded-full shadow-md"
        onPress={() => router.push('/(home)/(therapist)/therapist_home')}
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
          {/* <Text className="text-center text-lg font-medium mb-2">
            {estimatedTime ? `En Route to Customer - ${estimatedTime} min` : 'Waiting for location data...'}
          </Text> */}
          
          {/* Connection Status */}
          <View className="flex-row justify-center items-center mb-3">
            <View 
              style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: getConnectionStatusColor() }} 
            />
            <Text className="text-xs ml-2 text-gray-600">{getConnectionStatusText()}</Text>
          </View>

          {/* Customer Info */}
          <View className="flex-row items-center pb-4 border-b border-gray-200 mb-3">
            <View className="relative">
              <View className="w-12 h-12 rounded-full bg-[#4285F4] items-center justify-center">
                <Text className="text-white font-bold">
                  {typeof customerName === 'string' ? customerName.charAt(0).toUpperCase() : 'C'}
                </Text>
              </View>
              <View 
                style={{
                  position: 'absolute',
                  bottom: -2,
                  right: -2,
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: customerOnline ? '#4CAF50' : '#F44336',
                  borderWidth: 1,
                  borderColor: 'white'
                }}
              />
            </View>
            <View className="ml-3 flex-1">
              <View className="flex-row items-center">
                <Text className="font-medium">{customerName || 'Customer'}</Text>
                <Text className="text-xs text-gray-500 ml-2">
                  {customerOnline ? 'Online' : 'Offline'}
                </Text>
              </View>
              {bookingDetails && bookingDetails.destination && (
                <View className="flex-row items-center">
                  <Ionicons name="location-outline" size={14} color="#666" />
                  <Text className="text-gray-500 text-xs ml-1">
                    {bookingDetails.distance ? `${parseFloat(bookingDetails.distance).toFixed(1)}km away` : 'Location updating...'}
                  </Text>
                </View>
              )}
            </View>
            <View className="flex-row gap-2">
              <TouchableOpacity
                className="w-10 h-10 border border-primary rounded-full flex-row justify-center items-center"
                onPress={handleChat}
                disabled={!customerId || !therapistId}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={18} color="#9E39BF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Booking Info */}
          {bookingDetails && (
            <View className="bg-gray-50 p-3 rounded-lg mb-4">
              <Text className="text-sm font-medium mb-2">Booking Details</Text>
              <View className="flex-row justify-between mb-1">
                <Text className="text-xs text-gray-600">Booking ID:</Text>
                <Text className="text-xs font-medium">{bookingId}</Text>
              </View>
              {bookingDetails.services && (
                <View className="flex-row justify-between mb-1">
                  <Text className="text-xs text-gray-600">Services:</Text>
                  <Text className="text-xs font-medium">
                    {typeof bookingDetails.services === 'string' 
                      ? bookingDetails.services.replace(/[{}'']/g, '').replace(/:/g, ': ')
                      : JSON.stringify(bookingDetails.services).replace(/[{}"]*/g, '')}
                  </Text>
                </View>
              )}
              {bookingDetails.total && (
                <View className="flex-row justify-between mb-1">
                  <Text className="text-xs text-gray-600">Total:</Text>
                  <Text className="text-xs font-medium">THB {bookingDetails.total}</Text>
                </View>
              )}
              {bookingDetails.distance && (
                <View className="flex-row justify-between">
                  <Text className="text-xs text-gray-600">Distance:</Text>
                  <Text className="text-xs font-medium">{parseFloat(bookingDetails.distance).toFixed(2)} km</Text>
                </View>
              )}
            </View>
          )}

          {/* Current Location Info */}
          {/* {currentLocation && (
            <View className="bg-gray-50 p-3 rounded-lg mb-4">
              <View className="flex-row justify-between items-center mb-1">
                <Text className="text-sm font-medium">Your Location</Text>
                <View className="flex-row items-center">
                  <View 
                    style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: therapistOnline ? '#4CAF50' : '#F44336' }} 
                  />
                  <Text className="text-xs ml-1">{therapistOnline ? 'Sharing' : 'Not sharing'}</Text>
                </View>
              </View>
              <Text className="text-xs text-gray-600">
                Lat: {currentLocation.latitude.toFixed(6)}, 
                Lng: {currentLocation.longitude.toFixed(6)}
              </Text>
            </View>
          )} */}

          {/* Action Buttons */}
          <View className="flex-row justify-center gap-4">
            {!isSharing ? (
              <TouchableOpacity
                className="flex-1 h-12 bg-primary rounded-md flex-row justify-center items-center"
                onPress={startLocationSharing}
                disabled={connectionStatus === 'connecting' || isLoading}
              >
                {connectionStatus === 'connecting' || isLoading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <>
                    <Ionicons name="location" size={20} color="white" />
                    <Text className="text-white font-medium ml-2">Start Sharing Location</Text>
                  </>
                )}
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                className="flex-1 h-12 bg-red-500 rounded-md flex-row justify-center items-center"
                onPress={stopLocationSharing}
                disabled={isLoading}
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
              {bookingDetails && bookingDetails.services && (
                <Text className="text-xs text-gray-600 mt-1">
                  Services: {typeof bookingDetails.services === 'string' ? 
                    bookingDetails.services.replace(/[{}'']/g, '').replace(/:/g, ': ') : 
                    JSON.stringify(bookingDetails.services).replace(/[{}"]/g, '')}
                </Text>
              )}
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
  customerMarker: {
    backgroundColor: '#4CAF50',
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