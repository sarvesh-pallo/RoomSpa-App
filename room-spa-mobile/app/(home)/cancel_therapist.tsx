import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, Modal, Image, Alert, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { cancelBooking } from '../../services/bookingService';

export default function CancelTherapist() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { bookingId } = params;

    const [selectedReason, setSelectedReason] = useState<string | null>('waiting');
    const [otherReason, setOtherReason] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    
    const cancelReasons = [
        { id: 'waiting', label: 'Waiting for long time' },
        { id: 'contact', label: 'Unable to contact Therapist' },
        { id: 'destination', label: 'Therapist denied to go to destination' },
        { id: 'work', label: 'Therapist denied to do the work' },
        { id: 'address', label: 'Wrong address shown' },
        { id: 'price', label: 'The price is not reasonable' },
    ];

    const handleBack = () => {
        router.back();
    };    const handleReasonSelect = (reasonId: string) => {
        setSelectedReason(reasonId);
    };
    
    const handleSubmit = async () => {
        if (!bookingId) {
            Alert.alert('Error', 'Booking ID is missing. Please try again.');
            return;
        }

        setIsLoading(true);
          try {
            const reasonText = otherReason || 
                cancelReasons.find(reason => reason.id === selectedReason)?.label || 
                'No reason provided';
            
            const response = await cancelBooking(Number(bookingId), reasonText);
            
            if (response.success) {
                setShowModal(true);
            } else {
                Alert.alert('Error', response.error || 'Failed to cancel booking. Please try again.');
            }
        } catch (error) {
            console.error('Error cancelling booking:', error);
            Alert.alert('Error', 'An error occurred while cancelling the booking. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleBackToHome = () => {

        router.replace('/home');
    };

    return (
        <View className="flex-1 bg-white">
            <StatusBar style="dark" />            
            <View className="pt-12 pb-4 px-4 flex-row items-center">
                <TouchableOpacity
                    className="mr-4"
                    onPress={handleBack}
                >
                    <Ionicons name="chevron-back" size={24} color="black" />
                </TouchableOpacity>
                <Text className="text-xl font-medium">Cancel Therapist</Text>
            </View>

            <View className="px-4 pt-2 pb-4">
                <Text className="text-gray-500 mb-4">Please select the reason of cancellation.</Text>
                  {cancelReasons.map((reason) => (
                    <TouchableOpacity 
                        key={reason.id}
                        className={`border rounded-lg mb-4 p-4 flex-row items-center ${selectedReason === reason.id ? 'border-[#43A048]' : 'border-gray-200'}`}
                        onPress={() => handleReasonSelect(reason.id)}
                    >
                        <View className={`w-6 h-6 rounded mr-3 items-center justify-center ${selectedReason === reason.id ? 'bg-[#43A048]' : 'border border-gray-400'}`}>
                            {selectedReason === reason.id && (
                                <Ionicons name="checkmark" size={16} color="white" />
                            )}
                        </View>
                        <Text className="text-gray-800">{reason.label}</Text>
                    </TouchableOpacity>
                ))}
                  <View className="border border-gray-200 rounded-lg mb-4">
                    <TextInput
                        className="p-4 text-gray-700"
                        placeholder="Other"
                        value={otherReason}
                        onChangeText={setOtherReason}
                        multiline={true}
                        numberOfLines={4}
                        style={{ textAlignVertical: 'top', minHeight: 100 }}
                        placeholderTextColor="#9CA3AF"
                    />
                </View>                <TouchableOpacity
                    className={`bg-primary py-4 rounded-lg items-center mt-4 ${isLoading ? 'opacity-70' : ''}`}
                    onPress={handleSubmit}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <Text className="text-white font-semibold">Submit</Text>
                    )}
                </TouchableOpacity>
                </View>
            

            <Modal
                visible={showModal}
                transparent={true}
                animationType="fade"
            >
                <View className="flex-1 bg-black/50 justify-center items-center px-6">
                    <View className="bg-white w-full rounded-2xl p-6 items-center">

                        <TouchableOpacity 
                            className="absolute right-4 top-4" 
                            onPress={() => setShowModal(false)}
                        >
                            <Ionicons name="close" size={24} color="#333" />
                        </TouchableOpacity>
                        

                        <Image 
                            source={require('../../assets/images/payment/sad-emoji.png')} 
                            className="w-24 h-24 mb-4"
                        />
                        
                        <Text className="text-2xl font-semibold text-center mb-2">
                            We're so sad about your cancellation
                        </Text>
                        <Text className="text-gray-500 text-center mb-6">
                            We will continue to improve our service & satisfy you on the next therapist.
                        </Text>
                        
                        <TouchableOpacity
                            className="bg-primary w-full py-4 rounded-lg items-center"
                            onPress={handleBackToHome}
                        >
                            <Text className="text-white font-medium">Back Home</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}
