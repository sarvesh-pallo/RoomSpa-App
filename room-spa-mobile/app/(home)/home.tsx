'use strict';

import React, { useEffect, useState, useRef } from 'react';
import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { View, Text, TextInput, TouchableOpacity, Modal, Image, ActivityIndicator, StatusBar as RNStatusBar, Platform, FlatList, ScrollView } from 'react-native';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('Home API_BASE_URL:', API_BASE_URL);
import * as Location from 'expo-location';
import { useAuth } from '../../context/authContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../components/BottomTabBar';
import SidebarMenu from '../../components/SidebarMenu';
import { searchTherapists, Therapist } from '../../services/therapistSearchService';
import { getCurrentLocation } from '../../services/locationService';
import { apiRequestWithRefresh } from '../../services/apiClient';
import { getCustomerAddresses, Address } from '../../services/addressService';

let MapView: any;
let Marker: any;
let Callout: any;
let PROVIDER_GOOGLE: any;

if (Platform.OS !== 'web') {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
  Callout = Maps.Callout;
  PROVIDER_GOOGLE = Maps.PROVIDER_GOOGLE;
}

interface LocationData {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

interface Service {
  id: string;
  label: string;
  selected?: boolean;
}

interface ServiceProvider extends Therapist {
  time?: string;
}

interface RecentPlace {
  id: string;
  name: string;
  address: string;
  distance: string;
}

interface SelectedAddress {
  name: string;
  address: string;
  latitude?: number;
  longitude?: number;
}

interface ServiceSelection {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  selected: boolean;
  duration: '60 Min' | '120 Min';
}

interface TimeSlot {
  id: string;
  time: string;
  selected: boolean;
}



export default function Home() {
  const { userData } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();
  const [showSidebar, setShowSidebar] = useState<boolean>(false);
  const [showCongratulationsModal, setShowCongratulationsModal] = useState<boolean>(!!params.showCongrats);
  const [serviceProviders, setServiceProviders] = useState<Therapist[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isLocationLoading, setIsLocationLoading] = useState<boolean>(false);
  const [selectedProvider, setSelectedProvider] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showInfoModal, setShowInfoModal] = useState<boolean>(false);
  const [activeProvider, setActiveProvider] = useState<Therapist | null>(null);
  const [location, setLocation] = useState<LocationData>({
    latitude: 13.7563, // Default to Bangkok
    longitude: 100.5018,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const mapRef = useRef<any>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);
  const [isSearchModalVisible, setIsSearchModalVisible] = useState<boolean>(false);  
  const [services, setServices] = useState<Service[]>([
    { id: 'foot', label: 'Foot' },
    { id: 'thai', label: 'Thai' },
    { id: 'oil', label: 'Oil' },
    { id: 'aroma', label: 'Aroma' },
    { id: '4_hands_oil', label: '4 hands oil' },
    { id: 'pedicure', label: 'Pedicure/manicure' },
    { id: 'nails', label: 'Nails' },
    { id: 'hairfan', label: 'Hair fan' }
  ]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [isServicesLoading, setIsServicesLoading] = useState<boolean>(false);
  const [searchResults, setSearchResults] = useState<Service[]>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [recentSearches] = useState<string[]>(['Thai Massage', 'Aromatherapy', 'Foot Massage']);
  const [popularSearches] = useState<string[]>(['Oil Massage', 'Thai Massage', 'Foot Massage', 'Aromatherapy']);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isAddressModalVisible, setIsAddressModalVisible] = useState<boolean>(false);
  const [isConfirmLocationModalVisible, setIsConfirmLocationModalVisible] = useState<boolean>(false);
  const [isTimeSlotModalVisible, setIsTimeSlotModalVisible] = useState<boolean>(false); const [showFindingTherapistScreen, setShowFindingTherapistScreen] = useState<boolean>(false);
  const [selectedAddress, setSelectedAddress] = useState<SelectedAddress>({
    name: 'Current location',
    address: 'Fetching location...'
  });
  const [fromTime, setFromTime] = useState<string>('12:00 PM');
  const [toTime, setToTime] = useState<string>('03:00 PM');
  const [showFromDropdown, setShowFromDropdown] = useState<boolean>(false);
  const [showToDropdown, setShowToDropdown] = useState<boolean>(false);
  const [availableTimeSlots, setAvailableTimeSlots] = useState<TimeSlot[]>([
    { id: '1', time: '09:00 AM', selected: false },
    { id: '2', time: '10:00 AM', selected: false },
    { id: '3', time: '11:00 AM', selected: false },
    { id: '4', time: '12:00 PM', selected: true },
    { id: '5', time: '01:00 PM', selected: false },
    { id: '6', time: '02:00 PM', selected: false },
    { id: '7', time: '03:00 PM', selected: false },
    { id: '8', time: '04:00 PM', selected: false },
    { id: '9', time: '05:00 PM', selected: false },
    { id: '10', time: '06:00 PM', selected: false },
  ]);
  const [selectedDate, setSelectedDate] = useState<string>('Today, 8 May');
  const [availableDates, setAvailableDates] = useState<string[]>([
    'Today, 8 May',
    'Tomorrow, 9 May',
    '10 May',
    '11 May',
    '12 May',
  ]);
  const [availableServices, setAvailableServices] = useState<ServiceSelection[]>([
    {
      id: '1',
      name: 'Foot',
      description: 'Foot Massage',
      price: 500,
      currency: 'THB',
      selected: true,
      duration: '60 Min'
    },
    {
      id: '2',
      name: 'Oil',
      description: 'Oil Massage',
      price: 1000,
      currency: 'THB',
      selected: true,
      duration: '60 Min'
    },
    {
      id: '3',
      name: 'Full Body',
      description: 'Oil Massage',
      price: 1000,
      currency: 'THB',
      selected: false,
      duration: '60 Min'
    }
  ]);
  const LOCATION_TIMEOUT = 10000; // 10 seconds timeout for location requests  const [isRetrying, setIsRetrying] = useState<boolean>(false);
  const [recentPlaces, setRecentPlaces] = useState<Address[]>([]);

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      const addresses = await getCustomerAddresses();
      setRecentPlaces(addresses);
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  useEffect(() => {
    if (userData?.role === 'therapist') {
      router.replace('/(home)/(therapist)/therapist_home');
      return;
    }

    initializeLocation();
  }, [userData]);

  const initializeLocation = async () => {
    try {
      setLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        setErrorMsg('Please enable location services to find nearby therapists');
        setLoading(false);
        return;
      }

      try {
        // Try to get current location, will automatically use cache if available
        const currentLocation = await getCurrentLocation();
        const newRegion = {
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        };
        setLocation(newRegion);

        await searchTherapists(currentLocation.coords.latitude, currentLocation.coords.longitude, [], 10000)
          .then((results) => setServiceProviders(results))
          .catch((error) => console.error('Error fetching therapists:', error));

        // Get address for display
        try {
          const reverseGeocode = await Location.reverseGeocodeAsync({
            latitude: currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude
          });

          if (reverseGeocode.length > 0) {
            const location = reverseGeocode[0];
            const addressParts = [
              location.name,
              location.street,
              location.district,
              location.city,
              location.region,
              location.postalCode,
              location.country
            ].filter(Boolean);

            const formattedAddress = addressParts.join(', ');
            setSelectedAddress({
              name: 'Current location',
              address: formattedAddress,
              latitude: currentLocation.coords.latitude,
              longitude: currentLocation.coords.longitude
            });
          }
        } catch (error) {
          console.error('Error getting address:', error);
        }
      } catch (error: unknown) {
        console.error('Error getting location:', error);
        const errorMessage = error instanceof Error && error.message === 'Location request timed out'
          ? 'Location services are responding slowly. Please try again.'
          : 'Unable to get your location. Please check your location settings.';
        
        setErrorMsg(errorMessage);
        
        // Use default Bangkok location as fallback
        setLocation({
          latitude: 13.7563,
          longitude: 100.5018,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
      }
    } finally {
      setLoading(false);
      setIsLocationLoading(false);
    }
  };
  useEffect(() => {
    if (params.showCongrats === 'true') {
      setShowCongratulationsModal(true);
    }
  }, [params]);

  useEffect(() => {
    if (!isTimeSlotModalVisible) {
      setShowFromDropdown(false);
      setShowToDropdown(false);
    }
  }, [isTimeSlotModalVisible]);

  const centerOnUser = () => {
    if (Platform.OS !== 'web' && mapRef.current) {
      mapRef.current?.animateToRegion(location, 1000);
    }
  };

  const handleMarkerPress = (provider: ServiceProvider) => {
    setActiveProvider(provider);
    setShowInfoModal(true);
  };

  const renderMapOrPlaceholder = () => {
    if (Platform.OS === 'web') {
      return (
        <View className="flex-1 justify-center items-center p-5 bg-gray-100">
          <Text className="text-lg text-gray-600 mb-2.5">Maps are not supported on web yet.</Text>
          <Text className="text-sm text-gray-500">
            Current Location: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
          </Text>
        </View>
      );
    }

    return (
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        showsUserLocation
        showsMyLocationButton={false}
        initialRegion={location}
      >
        {serviceProviders.map(provider => (
          <Marker
            key={provider.id}
            coordinate={{
              latitude: provider.address.coordinates.latitude,
              longitude: provider.address.coordinates.longitude,
            }}
            onPress={() => handleMarkerPress(provider)}
            image={require('../../assets/images/marker.png')}
          />
        ))}
      </MapView>
    );
  };  const searchTherapistsWithServices = async (latitude: number, longitude: number, selectedServices: string[]) => {
    try {
      setIsLocationLoading(true);
      const servicesParam = selectedServices.join(',');
      const results = await searchTherapists(latitude, longitude, selectedServices, 10000);
      setServiceProviders(results);
    } catch (error) {
      console.error('Error fetching therapists:', error);
      setServiceProviders([]);
    } finally {
      setIsLocationLoading(false);
    }
  };

  const toggleServiceSelection = (serviceId: string) => {
    setSelectedServices(prev => {
      if (prev.includes(serviceId)) {
        return prev.filter(id => id !== serviceId);
      }
      return [...prev, serviceId];
    });

    setServices(prev => prev.map(service => 
      service.id === serviceId 
        ? { ...service, selected: !service.selected } 
        : service
    ));

    setSearchResults(prev => prev.map(service =>
      service.id === serviceId
        ? { ...service, selected: !service.selected }
        : service
    ));
  };

  const handleSearch = () => {
    setHasSearched(true);
    if (!searchQuery.trim() && selectedServices.length === 0) {
      setSearchResults(services);
      return;
    }

    const query = searchQuery.toLowerCase().trim();
    const results = services.filter(service => {
      const matchesQuery = service.label.toLowerCase().includes(query);
      const matchesSelection = selectedServices.length === 0 || selectedServices.includes(service.id);
      return matchesQuery && matchesSelection;
    });
    setSearchResults(results);

    // Search for therapists if we have selected services and location
    if (selectedServices.length > 0 && selectedAddress.latitude && selectedAddress.longitude) {
      searchTherapistsWithServices(
        selectedAddress.latitude,
        selectedAddress.longitude,
        selectedServices
      );
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setHasSearched(false);
    setIsSearchFocused(false);
  };

  const handleSearchButtonPress = () => {
    setIsSearchModalVisible(true);
    setSearchResults(services);
    setHasSearched(false);
  };

  const handleSearchItemPress = (searchTerm: string) => {
    setSearchQuery(searchTerm);
    setHasSearched(true);    const query = searchTerm.toLowerCase().trim();
    const results = services.filter((service: Service) =>
      service.label.toLowerCase().includes(query)
    );

    setSearchResults(results);
  };
  const handleServicePress = (service: Service) => {
    setIsAddressModalVisible(true);
  }; 
  
  const [locationController, setLocationController] = useState<AbortController | null>(null);

  const handleSelectCurrentLocation = async () => {
    setIsLocationLoading(true);

    setSelectedAddress({
      name: 'Current location',
      address: 'Fetching your location...'
    });

    try {
      // Use our improved getCurrentLocation function
      const currentLocation = await getCurrentLocation(false);
      // Get address for the location
      const reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude
      });

      let formattedAddress = 'Unknown location';
      if (reverseGeocode.length > 0) {
        const location = reverseGeocode[0];
        const addressParts = [
          location.street,
          location.city,
          location.region,
          location.country
        ].filter(Boolean);
        formattedAddress = addressParts.join(', ');
      }

      setSelectedAddress({
        name: 'Current location',
        address: formattedAddress,
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude
      });

      setIsAddressModalVisible(false);
      setIsConfirmLocationModalVisible(true);
    } catch (error) {
      console.error('Error getting current location:', error);
      const errorMessage = error instanceof Error && error.message === 'Location request timed out'
        ? 'Location services are responding slowly. Please try again.'
        : 'Unable to get your location. Please check your location settings.';
        
      setSelectedAddress({
        name: 'Current location',
        address: errorMessage
      });

    } finally {
      setIsLocationLoading(false);
      setLocationController(null);
    }
  };

  const handleSelectRecentPlace = (place: Address) => {
    setSelectedAddress({
      name: place.name,
      address: place.address,
      latitude: parseFloat(place.latitude),
      longitude: parseFloat(place.longitude)
    });
    setIsAddressModalVisible(false);
    setIsConfirmLocationModalVisible(true);
  };
  const handleConfirmLocation = () => {
    setIsConfirmLocationModalVisible(false);
    setIsTimeSlotModalVisible(true);
  };const toggleAvailableService = (id: string) => {
    setShowFromDropdown(false);
    setShowToDropdown(false);

    setAvailableServices(prevServices =>
      prevServices.map(service =>
        service.id === id ? { ...service, selected: !service.selected } : service
      )
    );
  };
  const setServiceDuration = (id: string, duration: '60 Min' | '120 Min') => {

    setShowFromDropdown(false);
    setShowToDropdown(false);

    setAvailableServices(prevServices =>
      prevServices.map(service =>
        service.id === id ? { ...service, duration } : service
      )
    );
  };

  const calculateTotal = () => {
    return availableServices
      .filter(service => service.selected)
      .reduce((total, service) => total + service.price, 0);
  };  const handleConfirmDurationAndServices = () => {
    setIsTimeSlotModalVisible(false);
    
    if (selectedAddress.latitude && selectedAddress.longitude) {
      const selectedServicesData = services
        .filter(s => selectedServices.includes(s.id))
        .map(s => ({
          id: s.id,
          name: s.label,
          description: '',
          price: 0,
          currency: 'THB',
          duration: '60 Min'
        }));

      router.push({
        pathname: '/available_therapist',
        params: {
          latitude: selectedAddress.latitude.toString(),
          longitude: selectedAddress.longitude.toString(),
          services: JSON.stringify(selectedServicesData),
          radius: '10000',
          address: selectedAddress.address,
          locationName: selectedAddress.name
        }
      });
    } else {
      setIsAddressModalVisible(true);
    }
  };

  const handleTimeSlotSelect = (id: string) => {
    setAvailableTimeSlots(prevSlots =>
      prevSlots.map(slot => ({
        ...slot,
        selected: slot.id === id
      }))
    );

    const selectedSlot = availableTimeSlots.find(slot => slot.id === id);
    if (selectedSlot) {
      setFromTime(selectedSlot.time);


      const timeValue = selectedSlot.time.split(' ')[0];
      const [hours, minutes] = timeValue.split(':').map(Number);
      const period = selectedSlot.time.split(' ')[1];

      let endHour = hours + 3;
      let endPeriod = period;

      if (period === 'AM' && endHour >= 12) {
        endPeriod = 'PM';
        if (endHour > 12) endHour -= 12;
      } else if (period === 'PM' && endHour > 12) {
        endHour -= 12;
      }

      setToTime(`${endHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${endPeriod}`);
    }
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
  };

  const renderServiceItem = ({ item }: { item: Service }) => (
    <TouchableOpacity
      className="flex-row items-center py-4 border-b border-gray-100"
      onPress={() => toggleServiceSelection(item.id)}
    >
      <View className="h-6 w-6 mr-2 border border-gray-300 rounded items-center justify-center">
        {item.selected && <Ionicons name="checkmark" size={16} color="#9E39BF" />}
      </View>
      <View className="flex-1">
        <Text className="text-base font-medium">{item.label}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderServicesList = () => (
    <View className="flex-1 bg-white px-4 pt-4">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-lg font-bold">Our Services</Text>
      </View>
      <FlatList
        data={searchResults.length > 0 ? searchResults : services}
        keyExtractor={(item) => item.id}
        renderItem={renderServiceItem}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={() => (
          selectedServices.length > 0 ? (
            <View className="px-4 pb-6">
              <TouchableOpacity
                className="bg-primary rounded-lg py-4 mt-4"
                onPress={() => {                 
                   if (selectedAddress.latitude && selectedAddress.longitude) {
                    const selectedServicesData = services
                      .filter(s => selectedServices.includes(s.id))
                      .map(s => ({
                        id: s.id,
                        name: s.label,
                        description: '',
                        price: 0,
                        currency: 'THB',
                        duration: '60 Min'
                      }));
                    
                    const navigationParams = {
                      latitude: selectedAddress.latitude.toString(),
                      longitude: selectedAddress.longitude.toString(),
                      services: JSON.stringify(selectedServicesData),
                      radius: '10000'
                    };
                        router.push({
                      pathname: '/available_therapist',
                      params: navigationParams
                    });
                    
                    setSearchResults([]);
                    setHasSearched(false);
                    setServiceProviders([]);
                    setIsSearchModalVisible(false);
                  } else {
                    setIsSearchModalVisible(false);
                    setIsAddressModalVisible(true);
                  }
                }}
              >
                <Text className="text-white font-semibold text-center">
                  Search Therapists ({selectedServices.length} services selected)
                </Text>
              </TouchableOpacity>
            </View>
          ) : null
        )}
      />
    </View>
  );

  const renderNotFound = () => (
    <View className="flex-1 bg-white items-center justify-center px-8">
      <View className="items-center">
        <View className="p-1 rounded-lg mb-4">
          <Image
            source={require('../../assets/images/no-data-found.png')}
            className="w-64 h-64"
            resizeMode="contain"
          />
        </View>
        <Text className="text-xl font-bold mb-2">Not Found</Text>
        <Text className="text-gray-500 text-center mb-6">
          Sorry, the keyword you entered cannot be found, please check again or search with another keyword
        </Text>
      </View>
    </View>
  );

  const renderSearchModal = () => (
    <Modal
      visible={isSearchModalVisible}
      animationType="slide"
      transparent={false}
      onRequestClose={() => setIsSearchModalVisible(false)}
    >
      <View className="flex-1 bg-white pt-10">
        <View className="px-4 mb-4">
          <View className="flex-row items-center mb-4">
            <View className="flex-1 flex-row items-center border border-gray-300 rounded-lg px-3 py-3 bg-[#FCF4FF]">
              <Ionicons name="location" size={18} color="gray" />
              <TextInput
                placeholder="What services you want"
                className="flex-1 py-1 px-2 text-base"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
                onFocus={() => setIsSearchModalVisible(true)}
                onSubmitEditing={handleSearch}
              />
              {searchQuery ? (
                <TouchableOpacity onPress={clearSearch}>
                  <Ionicons name="close" size={18} color="gray" />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>          
          {hasSearched ? (
            <View className="mb-2 flex-row items-center justify-between">
              <Text className="text-base font-bold text-gray-800">
                Results for <Text className='text-primary font-bold'>"{searchQuery}" </Text>
              </Text>
              <Text className="font-bold text-primary"> {searchResults.length} found</Text>
            </View>
          ) : (
            <>
              <View className="mb-3">
                <Text className="text-lg font-bold mb-3">Our Services</Text>
                <FlatList
                  data={services}
                  keyExtractor={(item) => item.id}
                  renderItem={renderServiceItem}
                  scrollEnabled={true}
                  className="mb-4"
                />
              </View>
            </>
          )}
          

          {selectedServices.length > 0 && (
            <View className="px-4 pb-6">              
            <TouchableOpacity
                className="bg-primary rounded-lg py-4 mt-4"
                onPress={() => {
                  setIsSearchModalVisible(false);
                  setIsAddressModalVisible(true);
                }}
              >
                <Text className="text-white font-semibold text-center">
                  Search Therapists ({selectedServices.length} services selected)
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        {hasSearched && searchResults.length === 0 && renderNotFound()}
      </View>
    </Modal>
  );
  const cancelLocationFetching = () => {
    if (locationController) {
      locationController.abort();
      setLocationController(null);
      setIsLocationLoading(false);
    }
    setIsAddressModalVisible(false);
  };

  const renderAddressModal = () => (
    <Modal
      visible={isAddressModalVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={cancelLocationFetching}
    >
      <View className="flex-1 justify-end bg-black/30">
        <View className="bg-white rounded-t-3xl px-4 pt-4 pb-10">
          <View className="w-16 h-1 bg-gray-300 rounded-full self-center mb-4" />

          <TouchableOpacity
            className="absolute right-4 top-4"
            onPress={cancelLocationFetching}
          >
            <Ionicons name="close" size={24} color="#888" />
          </TouchableOpacity>

          <Text className="text-xl font-medium text-center mb-6">Select address</Text>

          <TouchableOpacity
            className="flex-row items-center p-4 border border-gray-200 rounded-xl mb-5"
            onPress={handleSelectCurrentLocation}
            disabled={isLocationLoading}
          >
            <View className="w-8 h-8 items-center justify-center">
              <Ionicons name="locate" size={24} color="#9E39BF" />
            </View>
            <Text className="flex-1 text-base font-medium ml-2">Current location</Text>
            {isLocationLoading ? (
              <ActivityIndicator size="small" color="#9E39BF" />
            ) : (
              <View className="w-8 h-8 items-center justify-center">
                <Ionicons name="add-circle" size={24} color="#9E39BF" />
              </View>
            )}
          </TouchableOpacity>

          <Text className="text-base text-gray-600 mb-3">Recent places</Text>         
           <ScrollView className="max-h-64">
            {recentPlaces.map((item) => (
              <TouchableOpacity
                key={item.id}
                className="flex-row py-3"
                onPress={() => handleSelectRecentPlace(item)}
                disabled={isLocationLoading}
              >
                <View className="w-8 h-8 items-center justify-center mt-1">
                  <Ionicons
                    name="location-outline"
                    size={24}
                    color={isLocationLoading ? "#ccc" : "#666"}
                  />
                </View>
                <View className="flex-1 ml-2">
                  <Text
                    className={`text-base font-medium ${isLocationLoading ? "text-gray-400" : ""}`}
                  >
                    {item.name}
                  </Text>
                  <Text
                    className={`text-sm ${isLocationLoading ? "text-gray-300" : "text-gray-500"}`}
                  >
                    {item.address}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity
            className="bg-primary rounded-xl py-4 items-center mt-4"
            onPress={handleConfirmLocation}
          >
            <Text className="text-white font-semibold">Confirm Location</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderConfirmLocationModal = () => {  const handleConfirm = () => {
      setIsConfirmLocationModalVisible(false);
      
      if (selectedAddress.latitude && selectedAddress.longitude) {
        const selectedServicesData = services
          .filter(s => selectedServices.includes(s.id))
          .map(s => ({
            id: s.id,
            name: s.label,
            description: '',
            price: 0,
            currency: 'THB',
            duration: '60 Min'
          }));        router.push({
          pathname: '/(home)/available_therapist',
          params: {
            address: selectedAddress.address,
            locationName: selectedAddress.name,
            latitude: selectedAddress.latitude.toString(),
            longitude: selectedAddress.longitude.toString(),
            services: JSON.stringify(selectedServicesData),
            radius: '10000'
          }
        });
      }
    };

    return (
      <Modal
        visible={isConfirmLocationModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsConfirmLocationModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/30">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="w-16 h-1 bg-gray-300 rounded-full self-center mb-4" />

            <View className="flex-row items-start mb-7">
              <View className="w-8 h-8 items-center justify-center mt-1">
                <Ionicons name="location" size={24} color="#F14336" />
              </View>
              <View className="flex-1 ml-2">
                <Text className="text-base font-medium">{selectedAddress.name}</Text>
                <Text className="text-sm text-gray-500">{selectedAddress.address}</Text>
              </View>
            </View>

            <TouchableOpacity
              className="bg-primary rounded-lg py-4 items-center"
              onPress={handleConfirm}
            >
              <Text className="text-white font-semibold">Confirm Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderInfoModal = () => {
    if (!activeProvider) {
      return null;
    }

    return (
      <Modal
        visible={showInfoModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowInfoModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-2xl p-4 shadow-lg">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-bold">Therapist Details</Text>
              <TouchableOpacity onPress={() => setShowInfoModal(false)}>
                <Ionicons name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>

            <View className="mb-4">
              <View className="flex-row items-center mb-4">
                <View className="w-12 h-12 bg-primary rounded-full items-center justify-center">
                  <Text className="text-white text-xl font-bold">{activeProvider?.name?.[0] ?? '?'}</Text>
                </View>
                <View className="ml-4 flex-1">
                  <Text className="text-lg font-bold">{activeProvider?.name ?? 'Unknown Provider'}</Text>
                  <View className="flex-row items-center mt-1">
                    <Ionicons name="location" size={14} color="#9E39BF" />
                    <Text className="ml-1 text-gray-500">{activeProvider?.distance?.toFixed(1) ?? '?'} km away</Text>
                  </View>
                </View>
              </View>

              <View className="border-t border-gray-200 pt-4 mb-4">
                <Text className="text-lg font-semibold mb-2">Available Services</Text>
                <View className="gap-2">
                  {Object.entries(activeProvider?.services ?? {}).map(([service, price]) => (
                    <View key={service} className="flex-row justify-between py-2 border-b border-gray-100">
                      <Text className="text-gray-700 capitalize">{service.replace(/_/g, ' ')}</Text>
                      <Text className="font-medium">THB {(price as number).toFixed(2)}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View className="border-t border-gray-200 pt-4">
                <Text className="text-lg font-semibold mb-2">Location</Text>
                <Text className="text-gray-600">
                  ({activeProvider?.address?.coordinates?.latitude ?? 0}, {activeProvider?.address?.coordinates?.longitude ?? 0})
                </Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const renderTimeSlotAndServicesModal = () => (
    <Modal
      visible={isTimeSlotModalVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setIsTimeSlotModalVisible(false)}
    >
      <View className="flex-1 bg-white">
        {(showFromDropdown || showToDropdown) && (
          <TouchableOpacity
            className="absolute inset-0 z-0"
            activeOpacity={0}
            onPress={() => {
              setShowFromDropdown(false);
              setShowToDropdown(false);
            }}
          />
        )}

        <View className="border-b border-gray-200">
          <View className="w-16 h-1 bg-gray-300 rounded-full self-center my-2" />

          <View className="flex-row items-center justify-between px-4 pb-4 pt-2">
            <Text className="text-xl font-medium text-center flex-1">Select Time Slot & Service</Text>
            <TouchableOpacity onPress={() => setIsTimeSlotModalVisible(false)}>
              <Ionicons name="close" size={24} color="#888" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView className="flex-1 px-4">
          <View className="py-4">
            <Text className="font-medium mb-3">Date :</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              {availableDates.map((date, index) => (
                <TouchableOpacity
                  key={index}
                  className={`px-4 py-2 border rounded-lg mr-3 ${selectedDate === date ? 'bg-purple-100 border-purple-500' : 'border-gray-300'}`}
                  onPress={() => handleDateSelect(date)}
                >
                  <Text className={`${selectedDate === date ? 'text-purple-700 font-medium' : 'text-gray-700'}`}>{date}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text className="font-medium mb-1">Time Slot :</Text>
            <View className="flex-row items-center">
              <Text className="mr-2">From</Text>
              <View className="flex-1 mr-2">
                <TouchableOpacity
                  className="flex-row items-center border border-gray-300 rounded-md px-3 py-2"
                  onPress={() => {
                    setShowFromDropdown(!showFromDropdown);
                    setShowToDropdown(false);
                  }}
                >
                  <Ionicons name="time-outline" size={20} color="#9E39BF" />
                  <Text className="ml-2">{fromTime}</Text>
                  <View className="flex-1" />
                  <Ionicons name={showFromDropdown ? "chevron-up" : "chevron-down"} size={16} color="#9E39BF" />
                </TouchableOpacity>

                {showFromDropdown && (
                  <View className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-md mt-1 z-10 shadow-md max-h-40">
                    <ScrollView>
                      {availableTimeSlots.map((slot) => (
                        <TouchableOpacity
                          key={slot.id}
                          className={`px-4 py-2.5 border-b border-gray-100 ${fromTime === slot.time ? 'bg-purple-50' : ''}`}
                          onPress={() => {
                            setFromTime(slot.time);
                            setShowFromDropdown(false);


                            const timeValue = slot.time.split(' ')[0];
                            const [hours, minutes] = timeValue.split(':').map(Number);
                            const period = slot.time.split(' ')[1];

                            let endHour = hours + 3;
                            let endPeriod = period;

                            if (period === 'AM' && endHour >= 12) {
                              endPeriod = 'PM';
                              if (endHour > 12) endHour -= 12;
                            } else if (period === 'PM' && endHour > 12) {
                              endHour -= 12;
                            }

                            setToTime(`${endHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${endPeriod}`);
                          }}
                        >
                          <Text className={fromTime === slot.time ? 'text-purple-700' : 'text-gray-800'}>{slot.time}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>

              <Text className="mr-2">To</Text>
              <View className="flex-1">
                <TouchableOpacity
                  className="flex-row items-center border border-gray-300 rounded-md px-3 py-2"
                  onPress={() => {
                    setShowToDropdown(!showToDropdown);
                    setShowFromDropdown(false);
                  }}
                >
                  <Ionicons name="time-outline" size={20} color="#9E39BF" />
                  <Text className="ml-2">{toTime}</Text>
                  <View className="flex-1" />
                  <Ionicons name={showToDropdown ? "chevron-up" : "chevron-down"} size={16} color="#9E39BF" />
                </TouchableOpacity>

                {showToDropdown && (
                  <View className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-md mt-1 z-10 shadow-md max-h-40">
                    <ScrollView>
                      {availableTimeSlots.map((slot) => (
                        <TouchableOpacity
                          key={slot.id}
                          className={`px-4 py-2.5 border-b border-gray-100 ${toTime === slot.time ? 'bg-purple-50' : ''}`}
                          onPress={() => {
                            setToTime(slot.time);
                            setShowToDropdown(false);
                          }}
                        >
                          <Text className={toTime === slot.time ? 'text-purple-700' : 'text-gray-800'}>{slot.time}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>
            </View>
          </View>

          <View className="pt-2 pb-4">
            <Text className="font-medium mb-4">Services</Text>

            {availableServices.map((service) => (
              <View key={service.id} className="mb-5">
                <View className="flex-row items-center mb-1 border border-gray-200 p-3 rounded-lg">
                  <TouchableOpacity
                    onPress={() => toggleAvailableService(service.id)}
                    className={`w-6 h-6 rounded ${service.selected ? "bg-[#9E39BF]" : "border border-gray-300"} items-center justify-center mr-3`}
                  >
                    {service.selected && <Ionicons name="checkmark" size={18} color="white" />}
                  </TouchableOpacity>

                  <View className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center">
                    {service.name === "Foot" ? (
                      <Ionicons name="footsteps-outline" size={20} color="#666" />
                    ) : service.name === "Oil" ? (
                      <Ionicons name="water-outline" size={20} color="#666" />
                    ) : (
                      <Ionicons name="body-outline" size={20} color="#666" />
                    )}
                  </View>

                  <View className="flex-1 ml-3">
                    <Text className="text-base font-medium">{service.name}</Text>
                    <Text className="text-sm text-gray-500">{service.description}</Text>
                  </View>

                  <Text className="font-medium text-primary">THB {service.price}</Text>
                </View>

                {service.selected && (
                  <View className="flex-row items-center pl-12">
                    <Text className="mr-2">Duration :</Text>
                    <TouchableOpacity
                      className={`px-4 py-1 mr-2 rounded-md ${service.duration === "60 Min" ? "bg-primary" : "border border-gray-300"}`}
                      onPress={() => setServiceDuration(service.id, "60 Min")}
                    >
                      <Text className={service.duration === "60 Min" ? "text-white" : "text-gray-800"}>
                        60 Min
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      className={`px-4 py-1 rounded-md ${service.duration === "120 Min" ? "bg-primary" : "border border-gray-300"}`}
                      onPress={() => setServiceDuration(service.id, "120 Min")}
                    >
                      <Text className={service.duration === "120 Min" ? "text-white" : "text-gray-800"}>
                        120 Min
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </View>
        </ScrollView>

        <View className="px-4 py-4 border-t border-gray-200">
          <View className="flex-row justify-between mb-3">
            <Text className="text-lg font-bold">Total :</Text>
            <Text className="text-lg font-bold text-primary">THB {calculateTotal()}</Text>
          </View>
          <TouchableOpacity
            className="bg-primary rounded-lg py-4 items-center"
            onPress={handleConfirmDurationAndServices}
          >
            <Text className="text-white font-semibold">Confirm Duration & Services</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderFindingTherapistScreen = () => (
    <Modal
      visible={showFindingTherapistScreen}
      transparent={false}
      animationType="fade"
    >
      <View className="flex-1 bg-white">
        {/* Back button */}
        <TouchableOpacity
          className="absolute top-12 left-6 z-10"
          onPress={() => setShowFindingTherapistScreen(false)}
        >
          <View className="flex-row items-center">
            <Ionicons name="chevron-back" size={24} color="#000" />
            <Text className="text-base ml-1">Back</Text>
          </View>
        </TouchableOpacity>

        {/* Animation container */}
        <View className="flex-1 justify-center items-center">
          {/* Animation circle */}
          <View className="mb-10 w-60 h-60 justify-center items-center border-2 border-blue-500 rounded-lg p-4">
            <View className="relative w-full h-full">
              {/* Red circle */}
              <View className="absolute inset-0 border-4 border-red-500 rounded-full" />

              {/* Triangle indicator */}
              <View className="absolute bottom-0 right-0 w-20 h-20" style={{ transform: [{ rotate: '45deg' }] }}>
                <View className="w-full h-full bg-red-500 opacity-70" style={{ borderTopLeftRadius: 50 }} />
                <View className="absolute top-0 left-0 w-3 h-3 rounded-full bg-blue-900" />
              </View>
            </View>
          </View>

          {/* Text */}
          <Text className="text-2xl font-bold text-center">
            Finding Therapist Around You...
          </Text>
        </View>
      </View>
    </Modal>
  );

  const handleCloseCongratulationsModal = () => {
    setShowCongratulationsModal(false);
    if (params.showCongrats) {
      router.setParams({ showCongrats: undefined });
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };
  const fetchTherapists = async (lat: number, lng: number) => {
    try {
      setIsLocationLoading(true);
      const results = await searchTherapists(lat, lng, [], 10000);
      setServiceProviders(results);
    } catch (error) {
      console.error('Error fetching therapists:', error);
      setServiceProviders([]);
    } finally {
      setIsLocationLoading(false);
    }
  };

  return (
    <View className="flex-1" style={{ marginTop: RNStatusBar.currentHeight || 0 }}>
      <StatusBar style="dark" />      
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#9E39BF" />
          <Text className="mt-4 text-gray-600 text-base">Loading map and location data...</Text>
        </View>
      ) : errorMsg ? (
        <View className="flex-1">
          <View className="absolute top-0 left-0 right-0 flex-row justify-between py-2 px-4 z-10">
            <TouchableOpacity
              className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm"
              onPress={toggleSidebar}
            >
              <Ionicons name="menu" size={22} color="#333" />
            </TouchableOpacity>
          </View>

          <View className="flex-1 justify-center items-center px-4">
            <View className="w-16 h-16 bg-red-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="alert-circle" size={32} color="#EF4444" />
            </View>
            <Text className="text-lg font-semibold text-center mb-2">Location Services Disabled</Text>
            <Text className="text-gray-500 text-center mb-6">{errorMsg}</Text>
            <TouchableOpacity
              className="bg-primary px-6 py-3 rounded-lg"
              onPress={() => {
                setErrorMsg(null);
                setLoading(true);
                Location.requestForegroundPermissionsAsync().then(({ status }) => {
                  if (status === 'granted') {
                    Location.getCurrentPositionAsync({
                      accuracy: Location.Accuracy.Balanced
                    }).then(location => {
                      const newRegion = {
                        latitude: location.coords.latitude,
                        longitude: location.coords.longitude,
                        latitudeDelta: 0.0922,
                        longitudeDelta: 0.0421,
                      };
                      setLocation(newRegion);
                      fetchTherapists(location.coords.latitude, location.coords.longitude);
                    }).catch(err => {
                      setErrorMsg('Unable to get your location. Please check your device settings.');
                    }).finally(() => {
                      setLoading(false);
                    });
                  } else {
                    setErrorMsg('Location permission is required to find nearby therapists');
                    setLoading(false);
                  }
                });
              }}
            >
              <Text className="text-white font-semibold">Retry</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View className="flex-1">
          <View className="absolute top-0 left-0 right-0 flex-row justify-between py-2 px-4 z-10">
            <TouchableOpacity
              className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm"
              onPress={toggleSidebar}
            >
              <Ionicons name="menu" size={22} color="#333" />
            </TouchableOpacity>
            <View className="flex-row">
              <TouchableOpacity
                className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm mr-3"
                onPress={handleSearchButtonPress}
              >
                <Ionicons name="search" size={22} color="#333" />
              </TouchableOpacity>
              <TouchableOpacity
                className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm"
                onPress={() => router.push('/(home)/notification')}
              >
                <Ionicons name="notifications" size={22} color="#333" />
              </TouchableOpacity>
            </View>
          </View>

          {!isSearchFocused ? (
            <>
              {renderMapOrPlaceholder()}
              <TouchableOpacity
                className="absolute bottom-[200px] right-5 bg-white p-3 rounded-full shadow-md"
                onPress={centerOnUser}
              >
                <Ionicons name="locate" size={24} color="black" />
              </TouchableOpacity>
            </>
          ) : (
            <View className="flex-1 bg-white pt-16">
              {hasSearched && (
                <View className="px-4 pb-2">
                  <Text className="text-base text-primary">
                    Results for "{searchQuery}"
                    <Text className="text-gray-400"> {searchResults.length} found</Text>
                  </Text>
                </View>
              )}
              {hasSearched ? (
                searchResults.length > 0 ? renderServicesList() : renderNotFound()
              ) : (
                <View className="flex-1 justify-center items-center">
                  <Text className="text-gray-400">Search for services</Text>
                </View>
              )}
            </View>
          )}

          {!isSearchFocused && (
            <View className="absolute bottom-20 left-4 right-4">
              <View className="bg-white rounded-lg p-3 shadow-sm border border-primary">
                <View className="flex-row items-center border border-primary rounded-lg px-2">
                  <Ionicons name="search" size={18} color="gray" />
                  <TextInput
                    placeholder="What services you want"
                    className="flex-1 py-2 px-2 text-base"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onFocus={() => setIsSearchModalVisible(true)}
                    onBlur={() => !searchQuery && setIsSearchFocused(false)}
                  />
                  {searchQuery ? (
                    <TouchableOpacity onPress={clearSearch}>
                      <Ionicons name="close" size={18} color="gray" />
                    </TouchableOpacity>
                  ) : null}
                </View>
                <TouchableOpacity
                  className="bg-primary rounded-lg py-3 mt-2 items-center"
                  onPress={handleSearch}
                >
                  <Text className="text-white font-semibold">Search</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {renderSearchModal()}
          {renderAddressModal()}
          {renderConfirmLocationModal()}
          {renderTimeSlotAndServicesModal()}
          {renderFindingTherapistScreen()}
          {renderInfoModal()}
        </View>
      )}

      <BottomTabBar />

      <SidebarMenu
        isVisible={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <Modal
        visible={showCongratulationsModal}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCloseCongratulationsModal}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white rounded-2xl w-[85%] p-6">
            <TouchableOpacity
              onPress={handleCloseCongratulationsModal}
              className="absolute top-3 right-3 z-10"
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={24} color="#888" />
            </TouchableOpacity>
            <View className="items-center pt-4">
              <View className="w-24 h-24 bg-green-100 rounded-full items-center justify-center mb-6">
                <View className="w-16 h-16 items-center justify-center">
                  <Ionicons name="checkmark" size={48} color="#4CAF50" />
                </View>
              </View>
              <Text className="text-2xl font-bold mb-2">Congratulations</Text>
              <Text className="text-gray-500 text-center text-base">
                Your account is ready to use. You will be redirected to the Home Page in a few seconds.
              </Text>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showInfoModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowInfoModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-2xl p-4 shadow-lg">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-bold">Therapist Details</Text>
              <TouchableOpacity onPress={() => setShowInfoModal(false)}>
                <Ionicons name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>

            <View className="mb-4">
              <View className="flex-row items-center mb-4">
                <View className="w-12 h-12 bg-primary rounded-full items-center justify-center">
                  <Text className="text-white text-xl font-bold">{activeProvider?.name?.[0] ?? '?'}</Text>
                </View>
                <View className="ml-4 flex-1">
                  <Text className="text-lg font-bold">{activeProvider?.name ?? 'Unknown Provider'}</Text>
                  <View className="flex-row items-center mt-1">
                    <Ionicons name="location" size={14} color="#9E39BF" />
                    <Text className="ml-1 text-gray-500">{activeProvider?.distance?.toFixed(1) ?? '?'} km away</Text>
                  </View>
                </View>
              </View>

              <View className="border-t border-gray-200 pt-4 mb-4">
                <Text className="text-lg font-semibold mb-2">Available Services</Text>
                <View className="gap-2">
                  {Object.entries(activeProvider?.services ?? {}).map(([service, price]) => (
                    <View key={service} className="flex-row justify-between py-2 border-b border-gray-100">
                      <Text className="text-gray-700 capitalize">{service.replace(/_/g, ' ')}</Text>
                      <Text className="font-medium">THB {(price as number).toFixed(2)}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View className="border-t border-gray-200 pt-4">
                <Text className="text-lg font-semibold mb-2">Location</Text>
                <Text className="text-gray-600">
                  ({activeProvider?.address?.coordinates?.latitude ?? 0}, {activeProvider?.address?.coordinates?.longitude ?? 0})
                </Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
