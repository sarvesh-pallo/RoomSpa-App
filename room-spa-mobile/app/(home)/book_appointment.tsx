import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, TextInput, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function BookAppointment() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { id } = params;

    const [selectedPayment, setSelectedPayment] = useState<string>('visa');
    const [promoCode, setPromoCode] = useState<string>('');

    const therapist = {
        id: id as string,
        name: 'Shofie Sen',
        rating: 4.9,
        reviews: 31,
        image: require('../../assets/images/therapist/profile-img.png'),
    };
    const paymentMethods = [
        {
            id: 'visa',
            type: 'VISA',
            image: require('../../assets/images/payment/Visa.png'),
            lastDigits: '8970',
            expiry: '12/26'
        },
        {
            id: 'mastercard',
            type: 'Mastercard',
            image: require('../../assets/images/payment/mastercard.png'),
            lastDigits: '8970',
            expiry: '12/25'
        },
        {
            id: 'wallet',
            type: 'My Wallet',
            image: require('../../assets/images/payment/wallet.png'),
            balance: '3,500'
        },
        {
            id: 'cash',
            type: 'Cash',
            image: require('../../assets/images/payment/cash.png'),        }
    ];
    
    const handleBack = () => {
        router.back();
    };    const handleConfirmBooking = () => {
        
        
        router.push(`/booking_success?therapistName=${therapist.name}`);
    };

    const handleSelectPayment = (id: string) => {
        setSelectedPayment(id);
    };

    const handleCopyPromoCode = () => {

    };
    const renderPaymentMethod = (method: any) => {
        const isSelected = selectedPayment === method.id;

        return (
            <TouchableOpacity
                key={method.id}
                className={`flex-row items-center justify-between p-4 mb-3 rounded-xl border ${isSelected ? 'border-primary bg-purple-50' : 'border-gray-200'}`}
                onPress={() => handleSelectPayment(method.id)}
            >
                <View className="flex-row items-center">
                    <View className="w-10 h-10 bg-gray-100 rounded-md items-center justify-center">
                         <Image
                            source={method.image}
                            className="w-8 h-8 rounded-md"
                        />
                    </View>
                    <View className="ml-3">
                        <Text className="font-medium">{method.type}</Text>
                        {method.lastDigits && (
                            <Text className="text-gray-500 text-xs">**** **** **** {method.lastDigits}</Text>
                        )}
                        {method.expiry && (
                            <Text className="text-gray-500 text-xs">Expires: {method.expiry}</Text>
                        )}
                        {method.balance && (
                            <Text className="text-gray-500 text-xs">{method.balance}</Text>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View className="flex-1 bg-white">
            <StatusBar style="dark" />

            <View className="pt-12 pb-4 px-4 flex-row items-center border-b border-gray-100">
                <TouchableOpacity
                    className="flex-row items-center"
                    onPress={handleBack}
                >
                    <Ionicons name="chevron-back" size={24} color="#9E39BF" />
                    <Text className="text-lg ml-1">Back</Text>
                </TouchableOpacity>
                <Text className="text-xl font-semibold ml-4">Book an Appointment</Text>
            </View>

            <ScrollView className="flex-1 px-4">
                <View className="py-4">
                    <View className="flex-row items-center mb-4">
                        <Ionicons name="location" size={20} color="#E44333" />
                        <View className="ml-2">
                            <Text className="font-bold">Current location</Text>
                            <Text className="text-gray-500 text-xs">2972 Westheimer Rd. Santa Ana, Illinois 85486</Text>
                        </View>
                    </View>

                    <View className="bg-purple-50 border border-primary p-4 rounded-xl mb-4 flex-row justify-between items-center">
                        <View>
                            <Text className="font-medium">{therapist.name}</Text>
                            <View className="flex-row items-center">
                                <Ionicons name="star" size={14} color="#FFD700" />
                                <Text className="text-gray-500 text-xs ml-1">{therapist.rating} ({therapist.reviews} reviews)</Text>
                            </View>
                        </View>
                        <Image
                            source={therapist.image}
                            className="w-14 h-14 rounded-md"
                        />
                    </View>

                    <View className="flex-row justify-between mb-4">
                        <View className="flex-1 mr-2">
                            <TextInput
                                className="border border-gray-200 rounded-lg p-4 text-gray-400"
                                placeholder="Date"
                                editable={true}
                                placeholderTextColor="#9CA3AF"
                            />
                        </View>
                        <View className="flex-1 ml-2">
                            <TextInput
                                className="border border-gray-200 rounded-lg p-4 text-gray-400"
                                placeholder="Time"
                                editable={true} placeholderTextColor="#9CA3AF"
                            />
                        </View>
                    </View>

                    <View className="mb-4 relative">
                        <TextInput
                            className="border border-gray-200 rounded-lg p-4 text-gray-400 pr-12"
                            placeholder="Enter Promo Code"
                            value={promoCode}
                            onChangeText={setPromoCode}
                            placeholderTextColor="#9CA3AF"
                        />
                        <TouchableOpacity
                            className="absolute right-3 top-4"
                            onPress={handleCopyPromoCode}
                        >
                            <Ionicons name="copy-outline" size={20} color="#9E39BF" />
                        </TouchableOpacity>
                    </View>

                    <View className="mb-6">
                        <Text className="font-bold mb-3">Charge</Text>
                        <View className="flex-row justify-between mb-1">
                            <View className="flex-row">
                                <Text className="text-gray-500">Oil Massage</Text>
                                <Text className="text-xs text-gray-500">/per hours</Text>
                            </View>
                            <Text>THB 200</Text>
                        </View>

                        <View className="flex-row justify-between mb-1">
                            <View className="flex-row">
                                <Text className="text-gray-500">Vat </Text>
                                <Text className="text-xs text-gray-500">(5%)</Text>
                            </View>
                            <Text>THB 20</Text>
                        </View>
                        <View className="flex-row justify-between">
                            <Text className="text-gray-500">Promo Code</Text>
                            <Text className="text-red-500">-THB 5</Text>
                        </View>

                        <View className="h-[1px] bg-gray-200 my-2" />

                        <View className="flex-row justify-between">
                            <Text className="font-medium">Total</Text>
                            <Text className="font-bold">THB 215</Text>
                        </View>
                    </View>

                    <View className="mb-6">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="font-medium">Select payment method</Text>
                            <TouchableOpacity>
                                <Text className="text-primary">View All</Text>
                            </TouchableOpacity>
                        </View>

                        {paymentMethods.map(method => renderPaymentMethod(method))}
                    </View>
                </View>
            </ScrollView>

            <View className="p-4 border-t border-gray-100">
                <TouchableOpacity
                    className="bg-primary p-4 rounded-lg items-center"
                    onPress={handleConfirmBooking}
                >
                    <Text className="text-white font-bold">Confirm Booking</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
