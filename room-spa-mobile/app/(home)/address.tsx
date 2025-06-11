import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, Modal, TextInput, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../components/BottomTabBar';
import { useAuth } from '../../context/authContext';
import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { apiRequestWithRefresh } from '../../services/apiClient';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('Address API_BASE_URL:', API_BASE_URL);

interface Address {
  id: string;
  name: string;
  address: string;
  latitude: string;
  longitude: string;
}

export default function AddressScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { authToken } = useAuth();
  const [fromSidebar, setFromSidebar] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newAddressType, setNewAddressType] = useState('');
  const [newAddressDetails, setNewAddressDetails] = useState('');
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (params.from === 'sidebar') {
      setFromSidebar(true);
    }
    fetchAddresses();
  }, []);
  const fetchAddresses = async () => {
    try {
      const response = await apiRequestWithRefresh(`${API_BASE_URL}/customer/address/`, 'GET');
      if (response.success && Array.isArray(response.data)) {
        setAddresses(response.data);
      } else {
        setAddresses([]);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
      Alert.alert('Error', 'Failed to fetch addresses');
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = async () => {
    if (!newAddressType.trim() || !newAddressDetails.trim()) return;

    setSubmitting(true);
    try {
      const response = await apiRequestWithRefresh(
        `${API_BASE_URL}/customer/address/`,
        'POST',
        {
          name: newAddressType,
          address: newAddressDetails,
          latitude: "0",
          longitude: "0"
        }
      );

      if (response.success) {
        fetchAddresses();
        setShowAddModal(false);
        setNewAddressType('');
        setNewAddressDetails('');
        Alert.alert('Success', 'Address added successfully');
      } else {
        Alert.alert('Error', response.error || 'Failed to add address');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add address');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditAddress = (address: Address) => {
    setSelectedAddress(address);
    setNewAddressType(address.name);
    setNewAddressDetails(address.address);
    setShowEditModal(true);
  };

  const handleUpdateAddress = async () => {
    if (!selectedAddress || !newAddressType.trim() || !newAddressDetails.trim()) return;

    setSubmitting(true);
    try {
      const response = await apiRequestWithRefresh(
        `${API_BASE_URL}/customer/address/${selectedAddress.id}/`,
        'PUT',
        {
          name: newAddressType,
          address: newAddressDetails,
          latitude: selectedAddress.latitude,
          longitude: selectedAddress.longitude
        }
      );

      if (response.success) {
        fetchAddresses();
        setShowEditModal(false);
        setSelectedAddress(null);
        setNewAddressType('');
        setNewAddressDetails('');
        Alert.alert('Success', 'Address updated successfully');
      } else {
        Alert.alert('Error', response.error || 'Failed to update address');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update address');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    Alert.alert(
      'Delete Address',
      'Are you sure you want to delete this address?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await apiRequestWithRefresh(
                `${API_BASE_URL}/customer/address/${id}/`,
                'DELETE'
              );

              if (response.success) {
                fetchAddresses();
                Alert.alert('Success', 'Address deleted successfully');
              } else {
                Alert.alert('Error', response.error || 'Failed to delete address');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete address');
            }
          }
        }
      ]
    );
  };

  const renderAddressItem = ({ item }: { item: Address }) => (
    <View className="bg-white rounded-lg p-4 mb-3 shadow-sm">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Ionicons name="location-outline" size={20} color="#9E39BF" />
          <Text className="ml-2 font-medium text-base">{item.name}</Text>
        </View>
        <View className="flex-row">
          <TouchableOpacity onPress={() => handleEditAddress(item)}>
            <Ionicons name="pencil" size={20} color="#9E39BF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDeleteAddress(item.id)} className="ml-4">
            <Ionicons name="trash" size={20} color="#9E39BF" />
          </TouchableOpacity>
        </View>
      </View>
      <Text className="text-sm text-gray-500 mt-1">{item.address}</Text>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-50">
      <StatusBar style="dark" />
      
      <View className="pt-12 px-4 pb-4 flex-row items-center bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-2">
          <Ionicons name="chevron-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-xl font-semibold">Address</Text>
      </View>
      
      {loading ? (
        <ActivityIndicator size="large" color="#9E39BF" className="flex-1 justify-center items-center" />
      ) : (
        <FlatList
          data={addresses}
          renderItem={renderAddressItem}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
        />
      )}
      
      <TouchableOpacity 
        className="bg-primary mx-4 mb-6 py-4 rounded-lg items-center"
        onPress={() => setShowAddModal(true)}
      >
        <Text className="text-white font-medium text-base">Add New Address</Text>
      </TouchableOpacity>
      
      <Modal
        visible={showAddModal}
        transparent={true}
        animationType="slide"
        statusBarTranslucent={true}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-lg font-semibold">Address Details</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View className="mb-4">
                <View className="border border-gray-300 rounded-lg p-3 flex-row items-center mb-4">
                  <Ionicons name="home-outline" size={20} color="#666" className="mr-2" />
                  <TextInput
                    placeholder="Name of Address (e.g., Home, Office)"
                    value={newAddressType}
                    onChangeText={setNewAddressType}
                    className="flex-1 text-base ml-2"
                  />
                </View>
                
                <View className="border border-gray-300 rounded-lg p-3">
                  <TextInput
                    placeholder="Address Details"
                    value={newAddressDetails}
                    onChangeText={setNewAddressDetails}
                    multiline
                    numberOfLines={3}
                    className="text-base"
                    textAlignVertical="top"
                  />
                </View>
              </View>
              
              <TouchableOpacity 
                className="bg-primary py-4 rounded-lg items-center mt-4 mb-6"
                onPress={handleAddAddress}
                disabled={!newAddressType.trim() || !newAddressDetails.trim() || submitting}
              >
                <Text className="text-white font-medium text-base">Add Address</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showEditModal}
        transparent={true}
        animationType="slide"
        statusBarTranslucent={true}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-lg font-semibold">Edit Address</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View className="mb-4">
                <View className="border border-gray-300 rounded-lg p-3 flex-row items-center mb-4">
                  <Ionicons name="home-outline" size={20} color="#666" className="mr-2" />
                  <TextInput
                    placeholder="Name of Address (e.g., Home, Office)"
                    value={newAddressType}
                    onChangeText={setNewAddressType}
                    className="flex-1 text-base ml-2"
                  />
                </View>
                
                <View className="border border-gray-300 rounded-lg p-3">
                  <TextInput
                    placeholder="Address Details"
                    value={newAddressDetails}
                    onChangeText={setNewAddressDetails}
                    multiline
                    numberOfLines={3}
                    className="text-base"
                    textAlignVertical="top"
                  />
                </View>
              </View>
              
              <TouchableOpacity 
                className="bg-primary py-4 rounded-lg items-center mt-4 mb-6"
                onPress={handleUpdateAddress}
                disabled={!newAddressType.trim() || !newAddressDetails.trim() || submitting}
              >
                <Text className="text-white font-medium text-base">Update Address</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
      
      {!fromSidebar && <BottomTabBar currentRoute="/(home)/address" />}
    </View>
  );
}
