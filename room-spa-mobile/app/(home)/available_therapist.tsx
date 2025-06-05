import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Therapist, searchTherapists } from '../../services/therapistSearchService';


interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  duration: string;
}

interface TherapistUI extends Therapist {
  time?: string;
  rating?: number;
  profession?: string;
}

const AvailableTherapistScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [therapists, setTherapists] = useState<TherapistUI[]>([]);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [selectedTherapist, setSelectedTherapist] = useState<TherapistUI | null>(null);
  const [showTherapistModal, setShowTherapistModal] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [anyoneSelected, setAnyoneSelected] = useState<boolean>(false);
  const [selectedTherapists, setSelectedTherapists] = useState<Record<string, boolean>>({});
  const mounted = useRef(true);
  const searchParamsRef = useRef({
    latitude: '',
    longitude: '',
    services: '',
    radius: ''
  });


  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);


  useEffect(() => {
    const fetchTherapists = async () => {
      try {

        const latitude = parseFloat(params.latitude as string || '13.7563');
        const longitude = parseFloat(params.longitude as string || '100.5018');
        const radius = parseInt(params.radius as string || '10000');
        const servicesData: Service[] = JSON.parse(params.services as string || '[]');


        const currentParams = {
          latitude: params.latitude as string,
          longitude: params.longitude as string,
          services: params.services as string,
          radius: params.radius as string
        };

        if (
          JSON.stringify(currentParams) === JSON.stringify(searchParamsRef.current) &&
          therapists.length > 0
        ) {
          return;
        }


        searchParamsRef.current = currentParams;

        if (!mounted.current) return;
        setIsLoading(true);
        setSearchError(null);


        const serviceIds = servicesData.map(s => s.id);
        

        const results = await searchTherapists(latitude, longitude, serviceIds, radius);

        if (!mounted.current) return;

        if (Array.isArray(results) && results.length > 0) {
          const enhancedTherapists: TherapistUI[] = results.map(therapist => ({
            ...therapist,
            time: `${Math.round(Math.min(therapist.distance * 5, 120))}mins away`,
            rating: 4.5 + Math.random() * 0.5,
            profession: Object.keys(therapist.services)
              .map(s => s.split('_')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' '))
              .join(', ')
          }));
          
          if (!mounted.current) return;
          
          setTherapists(enhancedTherapists);
          setSelectedServices(servicesData);
        } else {
          setTherapists([]);
        }
      } catch (error) {
        if (!mounted.current) return;
        console.error('Error fetching therapists:', error);
        setSearchError(error instanceof Error ? error.message : 'Failed to fetch therapists');
        setTherapists([]);
      } finally {
        if (mounted.current) {
          setIsLoading(false);
        }
      }
    };

    fetchTherapists();
  }, [params.latitude, params.longitude, params.services, params.radius]);
  const handleBookNow = (therapist: TherapistUI) => {
    if (!mounted.current) return;
    
    router.push({
      pathname: '/(home)/book_appointment',
      params: {
        id: therapist.id.toString(),
        name: therapist.name,
        services: params.services as string,
        distance: therapist.distance.toString(),
        latitude: params.latitude as string,  // Use original service location
        longitude: params.longitude as string,  // Use original service location
        address: params.address as string,  // Pass the service address
        locationName: params.locationName as string  // Pass the location name
      }
    });
  };

  const handleTherapistSelection = (therapistId: string) => {
    setSelectedTherapists(prev => ({
      ...prev,
      [therapistId]: !prev[therapistId]
    }));
  };

  const handleAnyoneSelection = () => {
    setAnyoneSelected(prev => !prev);

    if (!anyoneSelected) {
      setSelectedTherapists({});
    }
  };

  const renderTherapistItem = ({ item }: { item: TherapistUI }) => (
    <View className="mb-4 bg-white rounded-2xl p-4 mx-4 shadow-sm">
      <View className="flex-row items-center">
        <Image 
          source={require('../../assets/images/auth/therapist.png')}
          className="w-16 h-16 rounded-full"
        />
        <View className="flex-1 ml-4">
          <Text className="text-lg font-semibold text-gray-800">{item.name}</Text>
          <Text className="text-sm text-gray-500">Oil Massage expert</Text>
          <Text className="text-sm text-gray-400">{item.distance}m ({item.time})</Text>
        </View>
        <TouchableOpacity 
          className="p-2"
          onPress={() => handleTherapistSelection(item.id.toString())}
          disabled={anyoneSelected}
        >
          <View className={`w-6 h-6 border-2 ${anyoneSelected ? 'border-gray-300' : 'border-[#9E39BF]'} rounded-md justify-center items-center`}>
            {selectedTherapists[item.id.toString()] && !anyoneSelected && (
              <View className="w-4 h-4 bg-[#9E39BF] rounded" />
            )}
          </View>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        className="bg-[#9E39BF] mt-4 p-3 rounded-lg"
        onPress={() => handleBookNow(item)}
      >
        <Text className="text-white font-bold text-base text-center">Book Therapist</Text>
      </TouchableOpacity>
    </View>
  );

  const renderLoadingState = () => (
    <View className="flex-1 justify-center items-center bg-[#FCF4FF]">
      <Image
        source={require('../../assets/images/auth/therapist.png')}
        className="w-32 h-32 mb-6"
        resizeMode="contain"
      />
      <Text className="text-xl font-bold text-gray-800 mb-3">Finding Therapists...</Text>
      <Text className="text-base text-gray-600 text-center mb-6 px-8">
        Please wait while we search for available therapists in your area
      </Text>
      <ActivityIndicator size="large" color="#9E39BF" />
    </View>
  );

  const renderErrorState = () => (
    <View className="flex-1 justify-center items-center bg-white px-6">
      <Image
        source={require('../../assets/images/no-data-found.png')}
        className="w-48 h-48 mb-6"
        resizeMode="contain"
      />
      <Text className="text-xl font-bold text-gray-800 mb-2">Oops!</Text>
      <Text className="text-base text-gray-600 text-center mb-6">
        {searchError || 'Something went wrong while searching for therapists'}
      </Text>
      <TouchableOpacity
        className="bg-primary rounded-lg py-4 px-8"
        onPress={() => router.back()}
      >
        <Text className="text-white font-semibold">Go Back</Text>
      </TouchableOpacity>
    </View>
  );
  return (
    <SafeAreaView className="flex-1 bg-[#F8F9FA]">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      
      <View className="flex-1">
        <View className="flex-row items-center px-4 py-3 mt-8 bg-white">
          <TouchableOpacity onPress={() => router.back()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text className="text-lg ml-2 font-medium">{therapists.length} Therapists found</Text>
        </View>

        {isLoading ? (
          renderLoadingState()
        ) : searchError ? (
          renderErrorState()
        ) : therapists.length > 0 ? (
          <FlatList
            data={therapists}
            renderItem={renderTherapistItem}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={() => (
              <TouchableOpacity 
                className="flex-row items-center px-6 py-3"
                onPress={handleAnyoneSelection}
              >
                <View className={`w-6 h-6 border-2 ${anyoneSelected ? 'border-[#9E39BF]' : 'border-gray-300'} rounded-md justify-center items-center`}>
                  {anyoneSelected && <View className="w-4 h-4 bg-[#9E39BF] rounded" />}
                </View>
                <Text className="text-lg ml-3 text-gray-800">Anyone</Text>
              </TouchableOpacity>
            )}
          />
        ) : (
          <View className="flex-1 justify-center items-center p-4">
            <Image
              source={require('../../assets/images/no-data-found.png')}
              className="w-48 h-48 mb-6"
              resizeMode="contain"
            />
            <Text className="text-xl font-bold text-gray-800 mb-2">No Therapists Found</Text>
            <Text className="text-base text-gray-600 text-center mb-6">
              We couldn't find any therapists available for your selected services and time.
            </Text>
            <TouchableOpacity
              className="bg-primary rounded-lg py-3 px-6"
              onPress={() => router.back()}
            >
              <Text className="text-white font-semibold">Try Different Services</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default AvailableTherapistScreen;