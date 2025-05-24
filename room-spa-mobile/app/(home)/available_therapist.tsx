import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';


const MaxSelectionWarning = ({ show }: { show: boolean }) => {
  if (!show) return null;
  return <Text className="text-sm text-red-500">Max. 7 can be selected</Text>;
};

interface Therapist {
  id: string;
  name: string;
  expertise: string;
  distance: string;
  time: string;
  image: any;
  selected: boolean;
}

export default function AvailableTherapist() {
  const router = useRouter();
  const [therapists, setTherapists] = useState<Therapist[]>([
    {
      id: '1',
      name: 'Shofie Sen',
      expertise: 'Oil Massage expert',
      distance: '800m',
      time: '5mins away',
      image: require('../../assets/images/therapist/profile-img.png'),
      selected: false
    },
    {
      id: '2',
      name: 'Ranjit Singh',
      expertise: 'Physical therapist',
      distance: '1.2km',
      time: '10mins away',
      image: require('../../assets/images/therapist/profile-img.png'),
      selected: false
    },
    {
      id: '3',
      name: 'Priya Sharma',
      expertise: 'Yoga instructor',
      distance: '500m',
      time: '3mins away',
      image: require('../../assets/images/therapist/profile-img.png'),
      selected: false
    },
    {
      id: '4',
      name: 'Amit Kapoor',
      expertise: 'Ayurvedic massage',
      distance: '700m',
      time: '4mins away',
      image: require('../../assets/images/therapist/profile-img.png'),
      selected: false
    },
    {
      id: '5',
      name: 'Amit Kapoor',
      expertise: 'Ayurvedic massage',
      distance: '700m',
      time: '4mins away',
      image: require('../../assets/images/therapist/profile-img.png'),
      selected: false
    },
    {
      id: '6',
      name: 'Amit Kapoor',
      expertise: 'Ayurvedic massage',
      distance: '700m',
      time: '4mins away',
      image: require('../../assets/images/therapist/profile-img.png'),
      selected: false
    },
    {
      id: '7',
      name: 'Amit Kapoor',
      expertise: 'Ayurvedic massage',
      distance: '700m',
      time: '4mins away',
      image: require('../../assets/images/therapist/profile-img.png'),
      selected: false
    },
    {
      id: '8',
      name: 'Priya Sharma',
      expertise: 'Yoga instructor',
      distance: '500m',
      time: '3mins away',
      image: require('../../assets/images/therapist/profile-img.png'),
      selected: false
    },
  ]);
  const [isAnyoneSelected, setIsAnyoneSelected] = useState(false);
  const [selectedCount, setSelectedCount] = useState(0);

  useEffect(() => {

    const count = therapists.filter(therapist => therapist.selected).length;
    setSelectedCount(count);
  }, [therapists]);

  const handleBack = () => {
    router.back();
  };

  const toggleTherapistSelection = (id: string) => {
    setTherapists(prevTherapists => {

      const therapist = prevTherapists.find(t => t.id === id);
      const isCurrentlySelected = therapist?.selected || false;
      

      if (!isCurrentlySelected && selectedCount >= 7) {
        return prevTherapists;
      }
      
      return prevTherapists.map(therapist => ({
        ...therapist,
        selected: therapist.id === id ? !therapist.selected : therapist.selected
      }));
    });
  };
  const toggleAnyoneSelection = () => {
    setIsAnyoneSelected(!isAnyoneSelected);
    if (!isAnyoneSelected) {

      setTherapists(prevTherapists =>
        prevTherapists.map(therapist => ({
          ...therapist,
          selected: false
        }))
      );
    }
  };
  const handleBookTherapist = (id: string) => {
    router.push(`/therapist_details?id=${id}`);
  };
    const renderTherapistItem = ({ item }: { item: Therapist }) => {
    const disableSelection = selectedCount >= 7 && !item.selected;
    
    return (
      <View className="mb-4 border border-primary rounded-xl p-4 shadow-sm bg-[#FDF6FF]">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => handleBookTherapist(item.id)}>
            <Image 
              source={item.image} 
              className="w-20 h-20 rounded-lg" 
            />
          </TouchableOpacity>
          <View className="flex-1 ml-3 gap-1">
            <TouchableOpacity onPress={() => handleBookTherapist(item.id)}>
              <Text className="text-base font-bold text-black">{item.name}</Text>
            </TouchableOpacity>
            <Text className="text-sm text-gray-400">{item.expertise}</Text>
            <Text className="text-sm text-black">{item.distance} ({item.time})</Text>
          </View>
          <TouchableOpacity 
            onPress={() => toggleTherapistSelection(item.id)}
            disabled={disableSelection}
            style={{ opacity: disableSelection ? 0.5 : 1 }}
            className="w-6 h-6 border border-primary rounded items-center justify-center bg-white"
          >
            {item.selected && (
              <Ionicons name="checkmark" size={18} color="#9E39BF" />
            )}
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          className="mt-3 font-bold border border-primary rounded-lg py-3 items-center"
          onPress={() => handleBookTherapist(item.id)}
        >
          <Text className="text-primary font-medium">Book Therapist</Text>
        </TouchableOpacity>
      </View>
    );
  };
  
  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      
      <View className="px-4 pt-12 pb-4 border-b border-gray-200">
        <TouchableOpacity
          className="flex-row items-center" 
          onPress={handleBack}
        >
          <Ionicons name="chevron-back" size={24} color="#9E39BF" />
          <Text className="text-lg ml-1">Back</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView className="flex-1 px-4">
        <View className="mt-4">
          <Text className="text-2xl font-bold text-black">Available Therapist</Text>
          <Text className="text-gray-500 mt-1">{therapists.length} Therapists found</Text>
        </View>
        
        <View className="mt-4 mb-7 flex-row justify-between items-center">
          <TouchableOpacity 
            className="flex-row items-center" 
            onPress={toggleAnyoneSelection}
          >
            <View className="w-6 h-6 border border-primary rounded mr-2 items-center justify-center">
              {isAnyoneSelected && (
                <Ionicons name="checkmark" size={18} color="#9E39BF" />
              )}
            </View>
            <Text className="text-base text-black font-bold">Anyone</Text>
          </TouchableOpacity>
          <MaxSelectionWarning show={selectedCount === 7} />
        </View>
        
        <FlatList
          data={therapists}
          keyExtractor={(item) => item.id}
          renderItem={renderTherapistItem}
          scrollEnabled={false}
          ListEmptyComponent={
            <Text className="text-center py-5 text-purple-500">
              No therapists available
            </Text>
          }
        />
      </ScrollView>
    </View>
  );
}
