import React, { useEffect, useState, useRef } from 'react';
<<<<<<< HEAD
import { View, Text, TextInput, TouchableOpacity, Modal, Image, ActivityIndicator, StatusBar as RNStatusBar, Platform, StyleSheet, FlatList, ScrollView } from 'react-native';
import { useAuth } from '../../context/authContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
=======
import { View, Text, TextInput, TouchableOpacity, Modal, Image, ActivityIndicator, StatusBar as RNStatusBar, Platform, FlatList, ScrollView } from 'react-native';
import { useAuth } from '../../context/authContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import BottomTabBar from '../../components/BottomTabBar';
import SidebarMenu from '../../components/SidebarMenu';
>>>>>>> cb58f6e (latest)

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

interface ServiceProvider {
  id: string;
  name: string;
  profession: string;
  distance: string;
  time: string;
  rating: number;
  image: any;
  latitude: number;
  longitude: number;
}

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  location?: string;
  currency: string;
}

<<<<<<< HEAD
=======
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

>>>>>>> cb58f6e (latest)
const massageServices: Service[] = [
  {
    id: '1',
    name: 'Oil Massage',
    description: 'Oil Massage',
    price: 500,
    currency: 'THB',
    location: '1901 Thornridge Cir. Shiloh, Hawaii 81063'
  },
  {
    id: '2',
    name: 'Thai Massage',
    description: 'Thai Massage',
    price: 500,
    currency: 'THB',
    location: '1901 Thornridge Cir. Shiloh, Hawaii 81063'
  },
  {
    id: '3',
    name: 'Hand Massage',
    description: 'Hand Massage',
    price: 500,
    currency: 'THB',
    location: '4140 Parker Rd. Allentown, New Mexico 31134'
  },
  {
    id: '4',
    name: 'Head Massage',
    description: 'Head Massage',
    price: 500,
    currency: 'THB',
    location: '4140 Parker Rd. Allentown, New Mexico 31134'
  },
  {
    id: '5',
    name: 'Foot Massage',
    description: 'Foot Massage',
    price: 450,
    currency: 'THB',
    location: '2715 Ash Dr. San Jose, South Dakota 83475'
  },
  {
    id: '6',
    name: 'Aromatherapy Massage',
    description: 'Aromatherapy Massage',
    price: 600,
    currency: 'THB',
    location: '2118 Thornridge Cir. Syracuse, Connecticut 35624'
  },
  {
    id: '7',
    name: 'Hot Stone Massage',
    description: 'Hot Stone Massage therapy with premium stones',
    price: 750,
    currency: 'THB',
    location: '3891 Ranchview Dr. Richardson, California 62639'
  },
  {
    id: '8',
    name: 'Deep Tissue Massage',
    description: 'Deep tissue massage for muscle relief',
    price: 650,
    currency: 'THB',
    location: '4517 Washington Ave. Manchester, Kentucky 39495'
  }
];

const mockServiceProviders = [
  {
    id: '1',
    name: 'Shofie Sen',
    profession: 'Massage expert',
    distance: '800m',
    time: '5mins away',
    rating: 4.9,
    image: require('../../assets/images/auth/therapist.png'),
    latitude: 30.7333,
<<<<<<< HEAD
    longitude: 76.7794, // Chandigarh
=======
    longitude: 76.7794,
>>>>>>> cb58f6e (latest)
  },
  {
    id: '2',
    name: 'Ranjit Singh',
    profession: 'Physical therapist',
    distance: '1.2km',
    time: '10mins away',
    rating: 4.7,
    image: require('../../assets/images/auth/therapist.png'),
    latitude: 31.6340,
<<<<<<< HEAD
    longitude: 74.8723, // Amritsar
=======
    longitude: 74.8723,
>>>>>>> cb58f6e (latest)
  },
  {
    id: '3',
    name: 'Priya Sharma',
    profession: 'Yoga instructor',
    distance: '500m',
    time: '3mins away',
    rating: 4.8,
    image: require('../../assets/images/auth/therapist.png'),
    latitude: 30.9010,
<<<<<<< HEAD
    longitude: 75.8573, // Ludhiana
=======
    longitude: 75.8573,
>>>>>>> cb58f6e (latest)
  },
  {
    id: '4',
    name: 'Amit Kapoor',
    profession: 'Ayurvedic massage',
    distance: '700m',
    time: '4mins away',
    rating: 4.6,
    image: require('../../assets/images/auth/therapist.png'),
    latitude: 30.3398,
<<<<<<< HEAD
    longitude: 76.3869, // Patiala
=======
    longitude: 76.3869,
>>>>>>> cb58f6e (latest)
  },
  {
    id: '5',
    name: 'Neha Gupta',
    profession: 'Aromatherapy',
    distance: '900m',
    time: '6mins away',
    rating: 4.9,
    image: require('../../assets/images/auth/therapist.png'),
    latitude: 31.3260,
<<<<<<< HEAD
    longitude: 75.5762, // Jalandhar
=======
    longitude: 75.5762,
>>>>>>> cb58f6e (latest)
  },
  {
    id: '6',
    name: 'Vikram Mehta',
    profession: 'Sports massage',
    distance: '1.5km',
    time: '12mins away',
    rating: 4.5,
    image: require('../../assets/images/auth/therapist.png'),
<<<<<<< HEAD
    latitude: 30.2110, 
    longitude: 74.9455, // Bathinda
=======
    latitude: 30.2110,
    longitude: 74.9455,
>>>>>>> cb58f6e (latest)
  },
  {
    id: '7',
    name: 'Simran Kaur',
    profession: 'Hot stone therapy',
    distance: '600m',
    time: '4mins away',
    rating: 4.8,
    image: require('../../assets/images/auth/therapist.png'),
    latitude: 31.1471,
<<<<<<< HEAD
    longitude: 75.3412, // Hoshiarpur
  },
];

export default function Home() {
  const { userData } = useAuth();
  const router = useRouter();
=======
    longitude: 75.3412,
  },
];

const recentPlaces: RecentPlace[] = [
  {
    id: '1',
    name: 'Office',
    address: '2972 Westheimer Rd. Santa Ana, Illinois 85486',
    distance: '2.7km'
  },
  {
    id: '2',
    name: 'Coffee shop',
    address: '1901 Thornridge Cir. Shiloh, Hawaii 81063',
    distance: '1.1km'
  },
  {
    id: '3',
    name: 'Shopping center',
    address: '4140 Parker Rd. Allentown, New Mexico 31134',
    distance: '4.9km'
  },
  {
    id: '4',
    name: 'Shopping mall',
    address: '4140 Parker Rd. Allentown, New Mexico 31134',
    distance: '4.0km'
  }
];

export default function Home() {
  const { userData } = useAuth(); const router = useRouter();
>>>>>>> cb58f6e (latest)
  const params = useLocalSearchParams();
  const [showCongratulationsModal, setShowCongratulationsModal] = useState<boolean>(!!params.showCongrats);
  const [serviceProviders] = useState<ServiceProvider[]>(mockServiceProviders);
  const [loading, setLoading] = useState<boolean>(true);
<<<<<<< HEAD
=======
  const [isLocationLoading, setIsLocationLoading] = useState<boolean>(false);
>>>>>>> cb58f6e (latest)
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showInfoModal, setShowInfoModal] = useState<boolean>(false);
  const [activeProvider, setActiveProvider] = useState<ServiceProvider | null>(null);
  const [location, setLocation] = useState<LocationData>({
<<<<<<< HEAD
    latitude: 30.7333, // Default to Chandigarh, Punjab
=======
    latitude: 30.7333,
>>>>>>> cb58f6e (latest)
    longitude: 76.7794,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const mapRef = useRef<any>(null);
<<<<<<< HEAD
  
=======

>>>>>>> cb58f6e (latest)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);
  const [isSearchModalVisible, setIsSearchModalVisible] = useState<boolean>(false);
  const [searchResults, setSearchResults] = useState<Service[]>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [recentSearches] = useState<string[]>(['Thai Massage', 'Aromatherapy', 'Foot Massage']);
  const [popularSearches] = useState<string[]>(['Oil Massage', 'Thai Massage', 'Foot Massage', 'Aromatherapy']);
<<<<<<< HEAD


  useEffect(() => {
    if (userData?.role === 'therapist') {
      router.replace('/(home)/therapist_home');
      return;
    }
  }, [userData]);

  useEffect(() => {
=======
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

  useEffect(() => {
    if (userData?.role === 'therapist') {
      router.replace('/(home)/(therapist)/therapist_home');
      return;
    }
  }, [userData]); useEffect(() => {
>>>>>>> cb58f6e (latest)
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

<<<<<<< HEAD
      let currentLocation = await Location.getCurrentPositionAsync({});
      const newRegion = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      };
      setLocation(newRegion);

      Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 1000,
          distanceInterval: 10,
        },
        (newLocation) => {
          const region = {
            latitude: newLocation.coords.latitude,
            longitude: newLocation.coords.longitude,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          };
          setLocation(region);
        }
      );

      setTimeout(() => {
        setLoading(false);
      }, 1000);
=======
      try {
        setIsLocationLoading(true);

        let currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced
        });

        const newRegion = {
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        };
        setLocation(newRegion);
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
          console.error('Error getting address from coordinates:', error);
        }

        Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 1000,
            distanceInterval: 10,
          },
          (newLocation) => {
            const region = {
              latitude: newLocation.coords.latitude,
              longitude: newLocation.coords.longitude,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            };
            setLocation(region);
          }
        );

        setTimeout(() => {
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error getting current location:', error);
        setSelectedAddress({
          name: 'Current location',
          address: 'Unable to determine current location'
        });
        setLoading(false);
      } finally {

        setIsLocationLoading(false);
      }
>>>>>>> cb58f6e (latest)
    })();
  }, []);

  useEffect(() => {
    if (params.showCongrats === 'true') {
      setShowCongratulationsModal(true);
    }
  }, [params]);

<<<<<<< HEAD
=======
  useEffect(() => {
    if (!isTimeSlotModalVisible) {
      setShowFromDropdown(false);
      setShowToDropdown(false);
    }
  }, [isTimeSlotModalVisible]);

>>>>>>> cb58f6e (latest)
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
<<<<<<< HEAD
    
    return (
      <MapView
        ref={mapRef}
        style={{flex: 1}}
=======

    return (
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
>>>>>>> cb58f6e (latest)
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        showsUserLocation
        showsMyLocationButton={false}
        initialRegion={location}
      >
        {serviceProviders.map(provider => (
          <Marker
            key={provider.id}
            coordinate={{
              latitude: provider.latitude,
              longitude: provider.longitude,
            }}
            onPress={() => handleMarkerPress(provider)}
            image={require('../../assets/images/marker.png')}
          >
<<<<<<< HEAD
          </Marker>          
=======
          </Marker>
>>>>>>> cb58f6e (latest)
        ))}
      </MapView>
    );
  };

  const handleSearch = () => {
    setHasSearched(true);
<<<<<<< HEAD
    
=======

>>>>>>> cb58f6e (latest)
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
<<<<<<< HEAD
    
    const query = searchQuery.toLowerCase().trim();
    const results = massageServices.filter(service => 
      service.name.toLowerCase().includes(query) || 
      service.description.toLowerCase().includes(query)
    );
    
    setSearchResults(results);
  };
  
=======

    const query = searchQuery.toLowerCase().trim();
    const results = massageServices.filter(service =>
      service.name.toLowerCase().includes(query) ||
      service.description.toLowerCase().includes(query)
    );

    setSearchResults(results);
  };

>>>>>>> cb58f6e (latest)
  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setHasSearched(false);
    setIsSearchFocused(false);
  };

  const handleSearchButtonPress = () => {
    setIsSearchModalVisible(true);
<<<<<<< HEAD
    setSearchResults(massageServices); 
=======
    setSearchResults(massageServices);
>>>>>>> cb58f6e (latest)
    setHasSearched(false);
  };

  const handleSearchItemPress = (searchTerm: string) => {
    setSearchQuery(searchTerm);
    setHasSearched(true);
<<<<<<< HEAD
    
    const query = searchTerm.toLowerCase().trim();
    const results = massageServices.filter(service => 
      service.name.toLowerCase().includes(query) || 
      service.description.toLowerCase().includes(query)
    );
    
    setSearchResults(results);
  };
  
  const renderServiceItem = ({ item }: { item: Service }) => (
    <View className="flex-row items-center py-4 border-b border-gray-100">
=======

    const query = searchTerm.toLowerCase().trim();
    const results = massageServices.filter(service =>
      service.name.toLowerCase().includes(query) ||
      service.description.toLowerCase().includes(query)
    );

    setSearchResults(results);
  };

  const handleServicePress = (service: Service) => {
    setIsAddressModalVisible(true);
  }; const [locationController, setLocationController] = useState<AbortController | null>(null);

  const handleSelectCurrentLocation = async () => {
    setIsLocationLoading(true);

    setSelectedAddress({
      name: 'Current location',
      address: 'Fetching your location...'
    });

    const controller = new AbortController();
    setLocationController(controller);

    try {
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
        mayShowUserSettingsDialog: true
      });

      const reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude
      });

      let formattedAddress = 'Unknown location';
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
      setSelectedAddress({
        name: 'Current location',
        address: 'Unable to determine current location'
      });
      setIsAddressModalVisible(false);
      setIsConfirmLocationModalVisible(true);
    } finally {
      setIsLocationLoading(false);
      setLocationController(null);
    }
  };

  const handleSelectRecentPlace = (place: RecentPlace) => {
    setSelectedAddress({
      name: place.name,
      address: place.address
    });
    setIsAddressModalVisible(false);
    setIsConfirmLocationModalVisible(true);
  };

  const handleConfirmLocation = () => {
    setIsConfirmLocationModalVisible(false);
    setIsTimeSlotModalVisible(true);
  };
  const toggleServiceSelection = (id: string) => {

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
  }; const handleConfirmDurationAndServices = () => {

    setIsTimeSlotModalVisible(false);


    setIsSearchModalVisible(false);


    router.push('/(home)/finding_therapist');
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
      onPress={() => handleServicePress(item)}
    >
>>>>>>> cb58f6e (latest)
      <View className="h-6 w-6 mr-2">
        <Ionicons name="time-outline" size={20} color="#333" />
      </View>
      <View className="flex-1">
        <Text className="text-base font-medium">{item.name}</Text>
        {item.location ? (
          <Text className="text-xs text-gray-500">{item.location}</Text>
        ) : null}
      </View>
      <Text className="text-base font-medium">
        {item.currency} {item.price}
      </Text>
<<<<<<< HEAD
    </View>
  );
  
=======
    </TouchableOpacity>
  );

>>>>>>> cb58f6e (latest)
  const renderServicesList = () => (
    <View className="flex-1 bg-white px-4 pt-4">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-lg font-bold">Our Services</Text>
      </View>
      <FlatList
        data={searchResults}
        keyExtractor={(item) => item.id}
        renderItem={renderServiceItem}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
<<<<<<< HEAD
  
  const renderNotFound = () => (
    <View className="flex-1 bg-white items-center justify-center px-8">
      <View className="items-center">
        <Image 
          source={require('../../assets/images/no-data-found.png')} 
          className="w-60 h-60 mb-4" 
          resizeMode="contain"
        />
=======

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
>>>>>>> cb58f6e (latest)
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
<<<<<<< HEAD
            <TouchableOpacity onPress={() => setIsSearchModalVisible(false)} className="pr-3">
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
            <View className="flex-1 flex-row items-center border border-gray-300 rounded-lg px-3 py-2 bg-gray-50">
              <Ionicons name="search" size={18} color="gray" />
=======
            <View className="flex-1 flex-row items-center border border-gray-300 rounded-lg px-3 py-3 bg-[#FCF4FF]">
              <Ionicons name="location" size={18} color="gray" />
>>>>>>> cb58f6e (latest)
              <TextInput
                placeholder="What services you want"
                className="flex-1 py-1 px-2 text-base"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
<<<<<<< HEAD
=======
                onFocus={() => setIsSearchModalVisible(true)}
                onSubmitEditing={handleSearch}
>>>>>>> cb58f6e (latest)
              />
              {searchQuery ? (
                <TouchableOpacity onPress={clearSearch}>
                  <Ionicons name="close" size={18} color="gray" />
                </TouchableOpacity>
              ) : null}
            </View>
<<<<<<< HEAD
            <TouchableOpacity 
              className="bg-primary rounded-lg py-2 px-4 ml-2"
              onPress={handleSearch}
            >
              <Text className="text-white font-semibold">Search</Text>
            </TouchableOpacity>
          </View>
          
          {hasSearched ? (
            <View className="mb-2">
              <Text className="text-base text-primary">
                Results for "{searchQuery}" 
                <Text className="text-gray-400"> {searchResults.length} found</Text>
              </Text>
            </View>
          ) : (
            <>
              <View className="mb-6">
                <Text className="text-lg font-bold mb-3">Recent Searches</Text>
                <View className="flex-row flex-wrap">
                  {recentSearches.map((item, index) => (
                    <TouchableOpacity 
                      key={index} 
                      className="bg-gray-100 rounded-full py-2 px-4 mr-2 mb-2"
                      onPress={() => handleSearchItemPress(item)}
                    >
                      <Text className="text-gray-800">{item}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              <View className="mb-6">
                <Text className="text-lg font-bold mb-3">Popular Searches</Text>
                <View className="flex-row flex-wrap">
                  {popularSearches.map((item, index) => (
                    <TouchableOpacity 
                      key={index} 
                      className="bg-gray-100 rounded-full py-2 px-4 mr-2 mb-2"
                      onPress={() => handleSearchItemPress(item)}
                    >
                      <Text className="text-gray-800">{item}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              <View className="mb-3">
                <Text className="text-lg font-bold mb-3">Suggested for You</Text>
=======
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
>>>>>>> cb58f6e (latest)
                <FlatList
                  data={massageServices.slice(0, 4)}
                  keyExtractor={(item) => item.id}
                  renderItem={renderServiceItem}
                  scrollEnabled={false}
                />
              </View>
            </>
          )}
        </View>
<<<<<<< HEAD
        
=======

>>>>>>> cb58f6e (latest)
        {hasSearched && (
          searchResults.length > 0 ? renderServicesList() : renderNotFound()
        )}
      </View>
    </Modal>
  );
<<<<<<< HEAD
=======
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

          <FlatList
            data={recentPlaces}
            keyExtractor={item => item.id}
            scrollEnabled={true}
            renderItem={({ item }) => (
              <TouchableOpacity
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
                <Text
                  className={`text-sm self-center ${isLocationLoading ? "text-gray-300" : "text-gray-500"}`}
                >
                  {item.distance}
                </Text>
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View className="border-b border-gray-100" />}
          />
        </View>
      </View>
    </Modal>
  );

  const renderConfirmLocationModal = () => (
    <Modal
      visible={isConfirmLocationModalVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setIsConfirmLocationModalVisible(false)}
    >
      <View className="flex-1 justify-end bg-black/30">
        <View className="bg-white rounded-t-3xl px-4 pt-4 pb-7">
          <View className="w-16 h-1 bg-gray-300 rounded-full self-center mb-4" />

          <TouchableOpacity
            className="absolute right-4 top-4"
            onPress={() => setIsConfirmLocationModalVisible(false)}
          >
            <Ionicons name="close" size={24} color="#888" />
          </TouchableOpacity>

          <Text className="text-xl font-medium text-center mb-6">Select address</Text>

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
            className="bg-primary rounded-xl py-4 items-center"
            onPress={handleConfirmLocation}
          >
            <Text className="text-white font-semibold">Confirm Location</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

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
                          <Text className={fromTime === slot.time ? 'text-purple-700' : 'text-gray-800'}>{slot.time}</Text>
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
                          <Text className={toTime === slot.time ? 'text-purple-700' : 'text-gray-800'}>{slot.time}</Text>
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
                    onPress={() => toggleServiceSelection(service.id)}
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
>>>>>>> cb58f6e (latest)

  return (
    <View className="flex-1" style={{ marginTop: RNStatusBar.currentHeight || 0 }}>
      <StatusBar style="dark" />
<<<<<<< HEAD
      
=======

>>>>>>> cb58f6e (latest)
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#9E39BF" />
          <Text className="mt-4 text-gray-600 text-base">Loading map and location data...</Text>
        </View>
      ) : (
        <View className="flex-1">
          <View className="absolute top-0 left-0 right-0 flex-row justify-between py-2 px-4 z-10">
<<<<<<< HEAD
            <TouchableOpacity className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm">
              <Ionicons name="menu" size={22} color="#333" />
            </TouchableOpacity>
            <View className="flex-row">
              <TouchableOpacity 
=======
            <TouchableOpacity
              className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm"
              onPress={toggleSidebar}
            >
              <Ionicons name="menu" size={22} color="#333" />
            </TouchableOpacity>
            <View className="flex-row">
              <TouchableOpacity
>>>>>>> cb58f6e (latest)
                className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm mr-3"
                onPress={handleSearchButtonPress}
              >
                <Ionicons name="search" size={22} color="#333" />
<<<<<<< HEAD
              </TouchableOpacity>
              <TouchableOpacity className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm">
=======
              </TouchableOpacity>              
              <TouchableOpacity
                className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm"
                onPress={() => router.push('/(home)/notification')}
              >
>>>>>>> cb58f6e (latest)
                <Ionicons name="notifications" size={22} color="#333" />
              </TouchableOpacity>
            </View>
          </View>

          {!isSearchFocused ? (
            <>
              {renderMapOrPlaceholder()}
<<<<<<< HEAD
              <TouchableOpacity 
=======
              <TouchableOpacity
>>>>>>> cb58f6e (latest)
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
<<<<<<< HEAD
                    Results for "{searchQuery}" 
=======
                    Results for "{searchQuery}"
>>>>>>> cb58f6e (latest)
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
<<<<<<< HEAD
                    onFocus={() => setIsSearchFocused(true)}
=======
                    onFocus={() => setIsSearchModalVisible(true)}
>>>>>>> cb58f6e (latest)
                    onBlur={() => !searchQuery && setIsSearchFocused(false)}
                  />
                  {searchQuery ? (
                    <TouchableOpacity onPress={clearSearch}>
                      <Ionicons name="close" size={18} color="gray" />
                    </TouchableOpacity>
                  ) : null}
                </View>
<<<<<<< HEAD
                <TouchableOpacity 
=======
                <TouchableOpacity
>>>>>>> cb58f6e (latest)
                  className="bg-primary rounded-lg py-3 mt-2 items-center"
                  onPress={handleSearch}
                >
                  <Text className="text-white font-semibold">Search</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
<<<<<<< HEAD
          
          {renderSearchModal()}
        </View>
      )}

      <View className="flex-row justify-around items-center bg-white py-3 border-t border-gray-200">
        <TouchableOpacity className="items-center">
          <Ionicons name="home" size={24} color="#9E39BF" />
          <Text className="text-xs mt-1 text-primary">Home</Text>
        </TouchableOpacity>
        
        <TouchableOpacity className="items-center">
          <Ionicons name="heart-outline" size={24} color="gray" />
          <Text className="text-xs mt-1 text-gray-500">Services</Text>
        </TouchableOpacity>
        
        <TouchableOpacity className="items-center -mt-16">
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
        
        <TouchableOpacity className="items-center">
          <Ionicons name="pricetags-outline" size={24} color="gray" />
          <Text className="text-xs mt-1 text-gray-500">Offer</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          className="items-center"
          onPress={() => router.push('/(home)/profile')}
        >
          <Ionicons name="person-outline" size={24} color="gray" />
          <Text className="text-xs mt-1 text-gray-500">Profile</Text>
        </TouchableOpacity>
      </View>
=======

          {renderSearchModal()}
          {renderAddressModal()}
          {renderConfirmLocationModal()}
          {renderTimeSlotAndServicesModal()}
          {renderFindingTherapistScreen()}
        </View>
      )}

      <BottomTabBar />

      <SidebarMenu
        isVisible={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
>>>>>>> cb58f6e (latest)

      <Modal
        visible={showCongratulationsModal}
        transparent={true}
        animationType="fade"
<<<<<<< HEAD
        onRequestClose={() => setShowCongratulationsModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white rounded-2xl w-[85%] p-6">
            <TouchableOpacity 
              onPress={() => setShowCongratulationsModal(false)}
=======
        onRequestClose={handleCloseCongratulationsModal}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white rounded-2xl w-[85%] p-6">
            <TouchableOpacity
              onPress={handleCloseCongratulationsModal}
>>>>>>> cb58f6e (latest)
              className="absolute top-3 right-3 z-10"
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={24} color="#888" />
            </TouchableOpacity>
<<<<<<< HEAD
            
=======

>>>>>>> cb58f6e (latest)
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

            {activeProvider && (
              <View className="mb-4">
                <View className="flex-row items-center mb-4">
<<<<<<< HEAD
                  <Image 
                    source={activeProvider.image} 
                    className="w-20 h-20 rounded-lg" 
=======
                  <Image
                    source={activeProvider.image}
                    className="w-20 h-20 rounded-lg"
>>>>>>> cb58f6e (latest)
                  />
                  <View className="ml-4 flex-1">
                    <Text className="text-lg font-bold">{activeProvider.name}</Text>
                    <Text className="text-gray-600">{activeProvider.profession}</Text>
                    <View className="flex-row items-center mt-1">
                      <Ionicons name="star" size={16} color="#FFCC00" />
                      <Text className="ml-1 font-medium">{activeProvider.rating}</Text>
                      <View className="flex-row items-center ml-4">
                        <Ionicons name="location" size={14} color="#9E39BF" />
                        <Text className="ml-1 text-gray-500">{activeProvider.distance} • {activeProvider.time}</Text>
                      </View>
                    </View>
                  </View>
                </View>

                <View className="border-t border-gray-200 pt-4 mb-4">
                  <Text className="text-lg font-semibold mb-2">About</Text>
                  <Text className="text-gray-600 mb-4">
                    Experienced {activeProvider.profession.toLowerCase()} with over 5 years of professional experience. Specialized in various techniques to provide relaxation and therapeutic benefits.
                  </Text>
                </View>

                <View className="flex-row justify-between mb-4">
                  <TouchableOpacity className="flex-row items-center justify-center bg-gray-100 rounded-lg py-3 px-5">
                    <Ionicons name="chatbubble-outline" size={20} color="#9E39BF" />
                    <Text className="ml-2 font-medium">Chat</Text>
                  </TouchableOpacity>
                  <TouchableOpacity className="flex-row items-center justify-center bg-gray-100 rounded-lg py-3 px-5">
                    <Ionicons name="call-outline" size={20} color="#9E39BF" />
                    <Text className="ml-2 font-medium">Call</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity className="bg-primary rounded-lg py-4 items-center">
                  <Text className="text-white font-bold">Book Now</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}
