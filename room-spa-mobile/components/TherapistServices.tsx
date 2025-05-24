import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getTherapistServices, updateTherapistServices } from '../services/therapistService';
import { useAuth } from '../context/authContext';

interface TherapistServicePricing {
  [key: string]: number;
}

interface TherapistServicesProps {
  initialServices?: TherapistServicePricing;
  onServicesUpdated?: (services: TherapistServicePricing) => void;
}

const serviceOptions = [
  { id: 'foot', label: 'Foot Massage' },
  { id: 'thai', label: 'Thai Massage' },
  { id: 'oil', label: 'Oil Massage' },
  { id: 'aroma', label: 'Aroma Therapy' },
  { id: '4hands', label: '4 Hands Oil' },
  { id: 'pedicure', label: 'Pedicure/Manicure' },
  { id: 'nails', label: 'Nails' },
  { id: 'hairfan', label: 'Hair Fan' },
];

const TherapistServices = ({ initialServices, onServicesUpdated }: TherapistServicesProps) => {
  const { userData, setUserData } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetchingServices, setFetchingServices] = useState(true);
  const [servicesPricing, setServicesPricing] = useState<TherapistServicePricing>(initialServices || {});
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

<<<<<<< HEAD
  // Fetch current services if initialServices is not provided
=======

>>>>>>> cb58f6e (latest)
  useEffect(() => {
    if (!initialServices) {
      fetchServices();
    } else {
      setSelectedServices(Object.keys(initialServices));
      setFetchingServices(false);
    }
  }, [initialServices]);

  const fetchServices = async () => {
    setFetchingServices(true);
    try {
      const response = await getTherapistServices();
      if (response.success && response.data?.services) {
        setServicesPricing(response.data.services);
        setSelectedServices(Object.keys(response.data.services));
      }
    } catch (error) {
      console.error("Failed to fetch services:", error);
      Alert.alert("Error", "Failed to load your services. Please try again.");
    } finally {
      setFetchingServices(false);
    }
  };

  const toggleService = (serviceId: string) => {
    setSelectedServices(prev => {
      if (prev.includes(serviceId)) {
<<<<<<< HEAD
        // Remove service
        const updatedServices = prev.filter(id => id !== serviceId);
        // Also remove from pricing
=======

        const updatedServices = prev.filter(id => id !== serviceId);

>>>>>>> cb58f6e (latest)
        const updatedPricing = { ...servicesPricing };
        delete updatedPricing[serviceId];
        setServicesPricing(updatedPricing);
        return updatedServices;
      } else {
<<<<<<< HEAD
        // Add service with default price of 0
=======

>>>>>>> cb58f6e (latest)
        const updatedPricing = { 
          ...servicesPricing, 
          [serviceId]: servicesPricing[serviceId] || 0 
        };
        setServicesPricing(updatedPricing);
        return [...prev, serviceId];
      }
    });
  };

  const handlePriceChange = (serviceId: string, price: string) => {
    const numericPrice = parseFloat(price) || 0;
    setServicesPricing(prev => ({
      ...prev,
      [serviceId]: numericPrice
    }));
  };

  const handleSaveServices = async () => {
    try {
      setLoading(true);
<<<<<<< HEAD
      // Filter out services that are not selected
=======

>>>>>>> cb58f6e (latest)
      const finalServices: TherapistServicePricing = {};
      selectedServices.forEach(serviceId => {
        finalServices[serviceId] = servicesPricing[serviceId] || 0;
      });

      const response = await updateTherapistServices(finalServices);
      
      if (response.success) {
<<<<<<< HEAD
        // Update local state if successful
=======

>>>>>>> cb58f6e (latest)
        if (onServicesUpdated) {
          onServicesUpdated(finalServices);
        }
        
<<<<<<< HEAD
        // Update context if needed
=======

>>>>>>> cb58f6e (latest)
        if (userData?.therapistData) {
          setUserData({
            ...userData,
            therapistData: {
              ...userData.therapistData,
              services: finalServices
            }
          });
        }
        
        Alert.alert("Success", "Your services have been updated successfully");
      } else {
        Alert.alert("Error", response.error || "Failed to update services");
      }
    } catch (error) {
      console.error("Error saving services:", error);
      Alert.alert("Error", error instanceof Error ? error.message : "An error occurred while saving your services");
    } finally {
      setLoading(false);
    }
  };

  if (fetchingServices) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#9E39BF" />
        <Text className="mt-2 text-gray-600">Loading services...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <Text className="font-bold text-xl mb-6">Services & Pricing</Text>
      
      <View className="mb-6">
        <Text className="text-gray-600 mb-4">Select the services you offer and set your prices:</Text>
        
        {serviceOptions.map((service) => (
          <View key={service.id} className="mb-4 border-b border-gray-100 pb-4">
            <View className="flex-row items-center justify-between mb-2">
              <TouchableOpacity
                onPress={() => toggleService(service.id)}
                className="flex-row items-center"
              >
                <View className={`w-6 h-6 border rounded mr-2 ${selectedServices.includes(service.id)
                  ? 'bg-primary'
                  : 'border-primary'
                } items-center justify-center`}>
                  {selectedServices.includes(service.id) && (
                    <Ionicons name="checkmark" size={18} color="#fff" />
                  )}
                </View>
                <Text className="text-base">{service.label}</Text>
              </TouchableOpacity>
              
              {selectedServices.includes(service.id) && (
                <View className="flex-row items-center">
                  <Text className="text-gray-500 mr-2">Price (THB):</Text>
                  <TextInput
                    value={servicesPricing[service.id]?.toString() || '0'}
                    onChangeText={(text) => handlePriceChange(service.id, text)}
                    keyboardType="numeric"
                    className="border border-gray-200 rounded-md p-2 w-20 text-right"
                  />
                </View>
              )}
            </View>
          </View>
        ))}
      </View>
      
      <TouchableOpacity
        onPress={handleSaveServices}
        disabled={loading}
        className="bg-primary w-full rounded-lg py-4 mt-4"
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white text-center text-lg font-medium">
            Save Services
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

export default TherapistServices;