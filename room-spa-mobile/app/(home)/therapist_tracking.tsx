import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Therapist } from '../../services/therapistSearchService';
import { getBookingStatus, getPendingRequestById, createBooking, BookingCreationRequest } from '../../services/bookingService';
import { getUserProfile } from '../../services/authService';
import { getAuthToken } from '../../services/storageService';
import * as Location from 'expo-location';
import { LocationWebSocketService, LocationData } from '../../services/locationWebSocketService';

const { width, height } = Dimensions.get('window');

export default function TherapistTracking() {  
  const router = useRouter();
  const params = useLocalSearchParams();
  const { therapistName, bookingId } = params;
  
  // State for booking and user information
  const [remainingTime, setEstimatedTime] = useState<string>('');
  const [therapist, setTherapist] = useState<Therapist | null>(null);
  const [customerId, setCustomerId] = useState<string>('');
  const [therapistId, setTherapistId] = useState<string>('');
  const [bookingDetails, setBookingDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  // Location tracking states
  const [therapistLocation, setTherapistLocation] = useState<LocationData | null>(null);
  const [userLocation, setUserLocation] = useState<LocationData | null>(null);
  const [locationPermission, setLocationPermission] = useState<boolean>(false);
  const [isSharing, setIsSharing] = useState<boolean>(false);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [therapistOnline, setTherapistOnline] = useState<boolean>(false);
  const [customerOnline, setCustomerOnline] = useState<boolean>(false);
  
  // Refs for WebSocket and location subscription
  const wsServiceRef = useRef<LocationWebSocketService | null>(null);
  const locationSubscriptionRef = useRef<Location.LocationSubscription | null>(null);

  // Effect to request location permissions and initialize tracking
  useEffect(() => {
    const initializeTracking = async () => {
      setIsLoading(true);
      await requestLocationPermission();
      await fetchBookingAndCustomerDetails();
      setIsLoading(false);
    };
    
    initializeTracking();
    
    return () => {
      cleanup();
    };
  }, [bookingId]);
  
  // Start location sharing when permission is granted
  useEffect(() => {
    if (locationPermission && !isSharing && customerId && therapistId) {
      startLocationSharing();
    }
  }, [locationPermission, customerId, therapistId]);

  // Request location permission
  const requestLocationPermission = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Location permission is required to track the therapist location.',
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
  
  // Initialize WebSocket for location tracking
  const initializeWebSocket = async () => {
    if (!customerId || !therapistId) {
      Alert.alert('Error', 'Customer ID and Therapist ID are required for location tracking');
      return;
    }

    try {
      const token = await getAuthToken();
      if (!token) {
        Alert.alert('Error', 'Authentication required for location tracking');
        return;
      }
      
      setConnectionStatus('connecting');
      
      // Add debug logging to see the exact values being passed
      console.log('📍 DEBUG - Initializing WebSocket with:', {
        customerId: customerId,
        therapistIdType: typeof therapistId,
        customerId_type: typeof customerId,
        therapistId: therapistId
      });
      
      // Ensure both IDs are strings
      const safeCustomerId = String(customerId);
      const safeTherapistId = String(therapistId);
      
      wsServiceRef.current = new LocationWebSocketService({
        customerId: safeCustomerId,
        therapistId: safeTherapistId,
        onConnect: () => {
          console.log('🔗 WebSocket connected');
          setConnectionStatus('connected');
          setCustomerOnline(true);
        },
        onDisconnect: (code) => {
          console.log('WebSocket disconnected with code:', code);
          setConnectionStatus('disconnected');
          setTherapistOnline(false);
          
          if (isSharing) {
            Alert.alert(
              'Connection Lost', 
              'Location tracking has been interrupted. Please check your internet connection.',
              [{ text: 'OK' }]
            );
          }
        },
        onError: (error) => {
          console.error('WebSocket error:', error);
          setConnectionStatus('disconnected');
          Alert.alert('Connection Error', 'Failed to connect to location service');
        },
        onLocationUpdate: (locationData) => {
          if (locationData.latitude && locationData.longitude) {
            setTherapistLocation(locationData);
            setTherapistOnline(true);
          }
        }
      });

      await wsServiceRef.current.connect();
    } catch (error) {
      console.error('Error initializing WebSocket:', error);
      setConnectionStatus('disconnected');
      Alert.alert('Error', 'Failed to initialize location tracking service');
    }
  };
  
  // Start location sharing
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
          
          setUserLocation(locationData);
          setCustomerOnline(true);
          
          // Send location via WebSocket if we're the customer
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
  
  // Clean up resources
  const cleanup = () => {
    if (locationSubscriptionRef.current) {
      locationSubscriptionRef.current.remove();
      locationSubscriptionRef.current = null;
    }
    
    if (wsServiceRef.current) {
      wsServiceRef.current.disconnect();
      wsServiceRef.current = null;
    }
    
    setIsSharing(false);
    setConnectionStatus('disconnected');
  };

  const fetchBookingAndCustomerDetails = async () => {
    try {
      setIsLoading(true);
      
      // Fetch customer ID from profile
      const token = await getAuthToken();
      if (!token) {
        Alert.alert('Authentication Error', 'Please log in to continue');
        router.replace('/');
        return;
      }
      
      const profileResponse = await getUserProfile(token);
      if (!profileResponse.success || !profileResponse.data) {
        Alert.alert('Profile Error', 'Failed to load your profile information');
        return;
      }
      
      const fetchedCustomerId = profileResponse.data.id || profileResponse.data.user_id || profileResponse.data.phone;
      if (!fetchedCustomerId) {
        Alert.alert('Profile Error', 'Could not determine your customer ID');
        return;
      }
      
      setCustomerId(fetchedCustomerId);

      // Check if we have a booking ID
      if (!bookingId) {
        Alert.alert('Booking Error', 'No booking ID provided');
        router.replace('/(home)');
        return;
      }
      
      const actualBookingId = Array.isArray(bookingId) ? bookingId[0] : bookingId;
      
      // Step 1: Check if this is a pending request ID and get its status
      const pendingResponse = await getPendingRequestById(actualBookingId);
      if (pendingResponse.success && pendingResponse.data) {
        // If the pending request is accepted, create a booking
        if (pendingResponse.data.status === 'accepted') {
          // Step 2: Create booking with the pending request data
          const bookingData: BookingCreationRequest = {
            customer: pendingResponse.data.customer_id,
            therapist: pendingResponse.data.therapist_id,
            status: 'active',
            time_slot_from: pendingResponse.data.timeslot_from,
            time_slot_to: pendingResponse.data.timeslot_to,
            distance: pendingResponse.data.distance
          };
          
          const createResponse = await createBooking(bookingData);
          
          if (createResponse.success && createResponse.data && createResponse.data.length > 0) {
            // Step 3: Use the first booking from the response array
            const booking = createResponse.data[0];
            
            // Set therapist ID from the booking
            setTherapistId(booking.therapist.toString());
            
            // Update the booking ID to the new one
            const createdBookingId = booking.id;
            setNewBookingId(createdBookingId);
            setBookingDetails(booking);
            
            // Calculate estimated time based on distance
            if (booking.distance) {
              const distanceInKm = parseFloat(booking.distance);
              const averageSpeedKmPerMinute = 0.5; // 30 km/h in km/minute
              const estimatedMinutes = Math.round(distanceInKm / averageSpeedKmPerMinute);
              const hours = Math.floor(estimatedMinutes / 60);
              const minutes = estimatedMinutes % 60;
              setEstimatedTime(`${hours > 0 ? `${hours}:` : ''}${minutes.toString().padStart(2, '0')}`);
            }
            
            // Update therapist location if available
            if (booking.source) {
              setTherapistLocation({
                latitude: booking.source.latitude,
                longitude: booking.source.longitude
              });
              setTherapistOnline(true);
            }
            
            // Update user location if available
            if (booking.destination) {
              setUserLocation({
                latitude: booking.destination.latitude,
                longitude: booking.destination.longitude
              });
              setCustomerOnline(true);
            }
            
            setIsLoading(false);
            return; // Successfully processed
          } else {
            Alert.alert('Booking Error', createResponse.error || 'Failed to create booking');
          }
        } else {
          Alert.alert('Pending Request', `This request is not yet accepted. Status: ${pendingResponse.data.status}`);
          setTherapistId(pendingResponse.data.therapist_id);
          setIsLoading(false);
          return;
        }
      }
      
      // If not a pending request or couldn't create booking, try to fetch as a regular booking
      const bookingResponse = await getBookingStatus(actualBookingId);
      if (bookingResponse.success && bookingResponse.data) {
        setBookingDetails(bookingResponse.data);
        
        // Set the actual therapist ID from booking data
        if (bookingResponse.data.therapist) {
          setTherapistId(bookingResponse.data.therapist.toString());
          setNewBookingId(bookingResponse.data.id.toString());
          
          // Calculate estimated time based on distance
          if (bookingResponse.data.distance) {
            const distanceInKm = parseFloat(bookingResponse.data.distance);
            const averageSpeedKmPerMinute = 0.5; // 30 km/h in km/minute
            const estimatedMinutes = Math.round(distanceInKm / averageSpeedKmPerMinute);
            const hours = Math.floor(estimatedMinutes / 60);
            const minutes = estimatedMinutes % 60;
            setEstimatedTime(`${hours > 0 ? `${hours}:` : ''}${minutes.toString().padStart(2, '0')}`);
          }
          
          // Update therapist location if available
          if (bookingResponse.data.source) {
            setTherapistLocation({
              latitude: bookingResponse.data.source.latitude,
              longitude: bookingResponse.data.source.longitude
            });
            setTherapistOnline(true);
          }
          
          // Update user location if available
          if (bookingResponse.data.destination) {
            setUserLocation({
              latitude: bookingResponse.data.destination.latitude,
              longitude: bookingResponse.data.destination.longitude
            });
            setCustomerOnline(true);
          }
        } else {
          Alert.alert('Booking Error', 'No therapist information found in this booking');
        }
      } else {
        Alert.alert('Booking Error', bookingResponse.error || 'Failed to fetch booking details');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load booking information. Please try again.');
      console.error('Error fetching booking/customer details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Get connection status color
  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return '#4CAF50';
      case 'connecting': return '#FF9800';
      case 'disconnected': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  // Get connection status text
  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Connected';
      case 'connecting': return 'Connecting...';
      case 'disconnected': return 'Disconnected';
      default: return 'Unknown';
    }
  };

  const handleCancel = () => {
    router.replace({
      pathname: '/cancel_therapist',
      params: { bookingId }
    });
  };

  // Track the new booking ID when created
  const [newBookingId, setNewBookingId] = useState<string | null>(null);

  const handleChat = () => {
    // Use the new booking ID if available, otherwise use the original bookingId
    const chatBookingId = newBookingId || bookingId;
    
    // Check if we have valid IDs before navigating
    if (!customerId || !therapistId) {
      Alert.alert('Error', 'Missing customer or therapist information. Please try again.');
      return;
    }
    
    // Navigate to chat with proper parameters
    router.push({
      pathname: '/(home)/chat',
      params: {
        booking_id: chatBookingId,
        therapist_name: therapistName,
        customer_id: customerId,
        therapist_id: therapistId,
        conversation_id: undefined // Will be created if doesn't exist
      }
    });
    
    console.log('🔄 Navigating to chat with:');
    console.log('- booking_id:', chatBookingId);
    console.log('- customer_id:', customerId);
    console.log('- therapist_id:', therapistId);
    console.log('- therapist_name:', therapistName);
  };


  // Removed custom marker icons in favor of default colored markers

  // Calculate map region based on available locations
  const getMapRegion = () => {
    // First priority: Use booking data source and destination if available
    if (bookingDetails?.source && bookingDetails?.destination) {
      return {
        latitude: (bookingDetails.source.latitude + bookingDetails.destination.latitude) / 2,
        longitude: (bookingDetails.source.longitude + bookingDetails.destination.longitude) / 2,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02
      };
    }
    
    // Second priority: Use real-time location data if available
    if (therapistLocation && userLocation) {
      // If both locations are available, center the map between them
      return {
        latitude: (therapistLocation.latitude + userLocation.latitude) / 2,
        longitude: (therapistLocation.longitude + userLocation.longitude) / 2,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02
      };
    } else if (therapistLocation) {
      // If only therapist location is available
      return {
        latitude: therapistLocation.latitude,
        longitude: therapistLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01
      };
    } else if (userLocation) {
      // If only user location is available
      return {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01
      };
    }
    
    // No location data available
    return null;
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#9E39BF" />
        <Text className="mt-4 text-gray-600">Loading booking details...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <StatusBar style="dark" />

      <View style={styles.mapContainer}>
        {getMapRegion() ? (
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={getMapRegion() as any}
          >
            {/* First priority: Show markers from booking data */}
            {bookingDetails?.source && (
              <Marker 
                coordinate={bookingDetails.source}
                pinColor="#9E39BF" // Purple for therapist
                title="Therapist"
                description="Therapist location"
              />
            )}
            
            {bookingDetails?.destination && (
              <Marker 
                coordinate={bookingDetails.destination}
                pinColor="#4285F4" // Blue for customer
                title="Customer"
                description="Customer location"
              />
            )}
            
            {/* Second priority: Show markers from real-time location */}
            {!bookingDetails?.source && therapistLocation && (
              <Marker 
                coordinate={therapistLocation}
                pinColor="#9E39BF" // Purple for therapist
                title="Therapist"
                description="Therapist location"
              />
            )}
            
            {!bookingDetails?.destination && userLocation && (
              <Marker 
                coordinate={userLocation}
                pinColor="#4285F4" // Blue for customer
                title="Customer"
                description="Customer location"
              />
            )}
            
            {/* Draw route line between points */}
            {bookingDetails?.source && bookingDetails?.destination && (
              <Polyline
                coordinates={[bookingDetails.source, bookingDetails.destination]}
                strokeWidth={4}
                strokeColor="#9E39BF"
              />
            )}
            
            {!bookingDetails?.source && !bookingDetails?.destination && therapistLocation && userLocation && (
              <Polyline
                coordinates={[therapistLocation, userLocation]}
                strokeWidth={4}
                strokeColor="#9E39BF"
              />
            )}
          </MapView>
        ) : (
          <View style={[styles.map, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' }]}>
            <Ionicons name="location-outline" size={48} color="#9E9E9E" />
            <Text className="mt-4 text-gray-600 text-center px-4">
              No location data available. Please make sure location sharing is enabled.
            </Text>
          </View>
        )}
      </View>

      <TouchableOpacity
        className="absolute top-12 left-4 bg-white p-2 rounded-full shadow-md"
        onPress={() => router.back()}
      >
        <Ionicons name="chevron-back" size={24} color="#333" />
      </TouchableOpacity>

      {/* Connection Status */}
      <View className="absolute top-12 right-4 bg-white px-3 py-2 rounded-full shadow-md flex-row items-center">
        <View 
          style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: getConnectionStatusColor() }} 
        />
        <Text className="text-xs ml-2">{getConnectionStatusText()}</Text>
      </View>

      <View className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-lg">
        <View className="w-16 h-1 bg-gray-300 rounded-full self-center my-3" />

        <View className="px-4 pb-6">
          {/* <Text className="text-center text-lg font-medium mb-4">
            {remainingTime ? `Your Therapist is coming in ${remainingTime}` : 'Waiting for therapist location...'}
          </Text> */}

          <View className="flex-row items-center pb-4 border-b border-gray-200">
            <View className="relative">
              <Image
                source={require('../../assets/images/therapist/profile-img.png')}
                className="w-12 h-12 rounded-lg"
              />
              <View 
                style={{
                  position: 'absolute',
                  bottom: -2,
                  right: -2,
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: therapistOnline ? '#4CAF50' : '#F44336',
                  borderWidth: 1,
                  borderColor: 'white'
                }}
              />
            </View>
            <View className="ml-3 flex-1">
              <View className="flex-row items-center">
                <Text className="font-medium">{therapistName || 'Therapist'}</Text>
                <Text className="text-xs text-gray-500 ml-2">
                  {therapistOnline ? 'Online' : 'Offline'}
                </Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="location-outline" size={14} color="#666" />
                <Text className="text-gray-500 text-xs ml-1">
                  {therapistLocation ? 'Location available' : 'Location unavailable'}
                </Text>
              </View>
              {bookingDetails && (
                <View className="flex-row items-center">
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <Text className="text-gray-500 text-xs ml-1">4.9 (31 reviews)</Text>
                </View>
              )}
            </View>
          </View>

          <View className="my-3">
            <View className='flex-row justify-between items-center'>
              <Text className="text-gray-700 mb-2">Payment method</Text>
              <Text className="font-bold text-lg">
                {bookingDetails?.total ? `THB ${parseFloat(bookingDetails.total).toFixed(2)}` : 'Amount pending'}
              </Text>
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

          {/* Location sharing status */}
          <View className="bg-gray-50 p-3 rounded-lg mb-3">
            <View className="flex-row justify-between items-center mb-2">
              <View>
                <Text className="text-sm font-medium">Location Sharing</Text>
                <Text className="text-xs text-gray-600">
                  {isSharing 
                    ? 'Your location is being shared in real-time'
                    : 'Start sharing your location with the therapist'
                  }
                </Text>
              </View>
              <View 
                style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: getConnectionStatusColor() }} 
              />
            </View>
            
            {!isSharing ? (
              <TouchableOpacity
                className="h-10 bg-primary rounded-md flex-row justify-center items-center"
                onPress={startLocationSharing}
                disabled={connectionStatus === 'connecting'}
              >
                {connectionStatus === 'connecting' ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <>
                    <Ionicons name="location" size={18} color="white" />
                    <Text className="text-white font-medium ml-2">Start Sharing</Text>
                  </>
                )}
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                className="h-10 bg-red-500 rounded-md flex-row justify-center items-center"
                onPress={cleanup}
              >
                <Ionicons name="stop" size={18} color="white" />
                <Text className="text-white font-medium ml-2">Stop Sharing</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {/* Connection Status */}
          <View className="bg-gray-50 p-3 rounded-lg mb-3">
            <Text className="text-sm font-medium mb-2">Connection Status</Text>
            
            <View className="flex-row justify-between mb-1">
              <View className="flex-row items-center">
                <View 
                  style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: customerOnline ? '#4CAF50' : '#F44336' }} 
                />
                <Text className="text-xs text-gray-600 ml-2">You</Text>
              </View>
              <Text className="text-xs">{customerOnline ? 'Online' : 'Offline'}</Text>
            </View>
            
            <View className="flex-row justify-between">
              <View className="flex-row items-center">
                <View 
                  style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: therapistOnline ? '#4CAF50' : '#F44336' }} 
                />
                <Text className="text-xs text-gray-600 ml-2">Therapist</Text>
              </View>
              <Text className="text-xs">{therapistOnline ? 'Online' : 'Offline'}</Text>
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
