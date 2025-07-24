import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function BookingSuccess() {    const router = useRouter();
    const params = useLocalSearchParams();
    const { therapistName = "Shofie Sen", bookingId } = params;
    

    React.useEffect(() => {
        const timer = setTimeout(() => {
            router.replace({
                pathname: '/(home)/(therapist)/tracking',
                params: {
                    bookingId: bookingId,
                    customerId: params.customerId || '',
                    customerName: params.customerName || 'Customer'
                }
            });
        }, 3000);

        return () => clearTimeout(timer);
    }, []);

    const handleBack = () => {
        router.replace('/home');
    };

    return (
        <View className="flex-1 bg-white">
            <StatusBar style="dark" />

            <View className="pt-12 pb-4 px-4">
                <TouchableOpacity
                    className="flex-row items-center"
                    onPress={handleBack}
                >                    
                <Ionicons name="chevron-back" size={24} color="black" />
                    <Text className="text-lg ml-1">Back</Text>
                </TouchableOpacity>
            </View>
            
            <View className="flex-1 justify-center items-center px-6">
                <View className="items-center">
                    
                        <Image
                            source={require('../../../assets/images/payment/tick.png')}
                            className="w-28 h-28"
                            resizeMode="contain"
                        />                      
                    <Text className="text-2xl font-bold my-2 text-center">
                        Thank you
                    </Text>
                    <Text className="text-gray-500 text-center text-base">
                        Your booking has been placed and sent to
                        {"\n"}{therapistName}
                    </Text>
                </View>
            </View>
        </View>
    );
}
