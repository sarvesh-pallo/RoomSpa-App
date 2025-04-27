import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, Image, ActivityIndicator, StatusBar as RNStatusBar, Platform, StyleSheet, FlatList, ScrollView } from 'react-native';
import { useAuth } from '../../context/authContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';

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
    longitude: 76.7794, // Chandigarh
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
    longitude: 74.8723, // Amritsar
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
    longitude: 75.8573, // Ludhiana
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
    longitude: 76.3869, // Patiala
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
    longitude: 75.5762, // Jalandhar
  },
  {
    id: '6',
    name: 'Vikram Mehta',
    profession: 'Sports massage',
    distance: '1.5km',
    time: '12mins away',
    rating: 4.5,
    image: require('../../assets/images/auth/therapist.png'),
    latitude: 30.2110, 
    longitude: 74.9455, // Bathinda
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
    longitude: 75.3412, // Hoshiarpur
  },
];

export default function Home() {
  const { userData } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();
  const [showCongratulationsModal, setShowCongratulationsModal] = useState<boolean>(!!params.showCongrats);
  const [serviceProviders] = useState<ServiceProvider[]>(mockServiceProviders);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showInfoModal, setShowInfoModal] = useState<boolean>(false);
  const [activeProvider, setActiveProvider] = useState<ServiceProvider | null>(null);
  const [location, setLocation] = useState<LocationData>({
    latitude: 30.7333, // Default to Chandigarh, Punjab
    longitude: 76.7794,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const mapRef = useRef<any>(null);
  
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);
  const [isSearchModalVisible, setIsSearchModalVisible] = useState<boolean>(false);
  const [searchResults, setSearchResults] = useState<Service[]>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [recentSearches] = useState<string[]>(['Thai Massage', 'Aromatherapy', 'Foot Massage']);
  const [popularSearches] = useState<string[]>(['Oil Massage', 'Thai Massage', 'Foot Massage', 'Aromatherapy']);


  useEffect(() => {
    if (userData?.role === 'therapist') {
      router.replace('/(home)/therapist_home');
      return;
    }
  }, [userData]);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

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
    })();
  }, []);

  useEffect(() => {
    if (params.showCongrats === 'true') {
      setShowCongratulationsModal(true);
    }
  }, [params]);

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
        style={{flex: 1}}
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
          </Marker>          
        ))}
      </MapView>
    );
  };

  const handleSearch = () => {
    setHasSearched(true);
    
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    
    const query = searchQuery.toLowerCase().trim();
    const results = massageServices.filter(service => 
      service.name.toLowerCase().includes(query) || 
      service.description.toLowerCase().includes(query)
    );
    
    setSearchResults(results);
  };
  
  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setHasSearched(false);
    setIsSearchFocused(false);
  };

  const handleSearchButtonPress = () => {
    setIsSearchModalVisible(true);
    setSearchResults(massageServices); 
    setHasSearched(false);
  };

  const handleSearchItemPress = (searchTerm: string) => {
    setSearchQuery(searchTerm);
    setHasSearched(true);
    
    const query = searchTerm.toLowerCase().trim();
    const results = massageServices.filter(service => 
      service.name.toLowerCase().includes(query) || 
      service.description.toLowerCase().includes(query)
    );
    
    setSearchResults(results);
  };
  
  const renderServiceItem = ({ item }: { item: Service }) => (
    <View className="flex-row items-center py-4 border-b border-gray-100">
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
    </View>
  );
  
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
  
  const renderNotFound = () => (
    <View className="flex-1 bg-white items-center justify-center px-8">
      <View className="items-center">
        <Image 
          source={require('../../assets/images/no-data-found.png')} 
          className="w-60 h-60 mb-4" 
          resizeMode="contain"
        />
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
            <TouchableOpacity onPress={() => setIsSearchModalVisible(false)} className="pr-3">
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
            <View className="flex-1 flex-row items-center border border-gray-300 rounded-lg px-3 py-2 bg-gray-50">
              <Ionicons name="search" size={18} color="gray" />
              <TextInput
                placeholder="What services you want"
                className="flex-1 py-1 px-2 text-base"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
              {searchQuery ? (
                <TouchableOpacity onPress={clearSearch}>
                  <Ionicons name="close" size={18} color="gray" />
                </TouchableOpacity>
              ) : null}
            </View>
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
        
        {hasSearched && (
          searchResults.length > 0 ? renderServicesList() : renderNotFound()
        )}
      </View>
    </Modal>
  );

  return (
    <View className="flex-1" style={{ marginTop: RNStatusBar.currentHeight || 0 }}>
      <StatusBar style="dark" />
      
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#9E39BF" />
          <Text className="mt-4 text-gray-600 text-base">Loading map and location data...</Text>
        </View>
      ) : (
        <View className="flex-1">
          <View className="absolute top-0 left-0 right-0 flex-row justify-between py-2 px-4 z-10">
            <TouchableOpacity className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm">
              <Ionicons name="menu" size={22} color="#333" />
            </TouchableOpacity>
            <View className="flex-row">
              <TouchableOpacity 
                className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm mr-3"
                onPress={handleSearchButtonPress}
              >
                <Ionicons name="search" size={22} color="#333" />
              </TouchableOpacity>
              <TouchableOpacity className="w-10 h-10 bg-primary-2 rounded-lg items-center justify-center shadow-sm">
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
                    onFocus={() => setIsSearchFocused(true)}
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

      <Modal
        visible={showCongratulationsModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCongratulationsModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white rounded-2xl w-[85%] p-6">
            <TouchableOpacity 
              onPress={() => setShowCongratulationsModal(false)}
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

            {activeProvider && (
              <View className="mb-4">
                <View className="flex-row items-center mb-4">
                  <Image 
                    source={activeProvider.image} 
                    className="w-20 h-20 rounded-lg" 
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
