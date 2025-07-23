import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, TextInput, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { BookingRequest, sendBookingRequest } from '../../services/bookingService';
import { DatePickerModal, TimePickerModal } from 'react-native-paper-dates';
import { getCurrentLocation } from '../../services/locationService';

interface Service {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    duration: string;
}

export default function BookAppointment() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { id, name, services: servicesJson, distance, latitude, longitude, address, locationName, bookingId } = params;

    const [selectedPayment, setSelectedPayment] = useState<string>('cash');
    const [promoCode, setPromoCode] = useState<string>('');
    const [selectedDate, setSelectedDate] = useState<Date | undefined>();
    const [selectedTime, setSelectedTime] = useState<{ hours: number; minutes: number } | undefined>();
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
    const [selectedAddress, setSelectedAddress] = useState<{
        name: string;
        address: string;
    }>({
        name: locationName as string || 'Current location',
        address: address as string || ''
    });
    const [services, setServices] = useState<Service[]>([]);
    const [totalAmount, setTotalAmount] = useState<number>(0);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const calculateTotal = () => {
        const subtotal = services.reduce((sum, service) => sum + service.price, 0);
        const vat = subtotal * 0.05;
        const promoDiscount = promoCode ? 5 : 0;
        return {
            subtotal,
            vat,
            promoDiscount,
            total: subtotal + vat - promoDiscount
        };
    };

    useEffect(() => {
        try {
            const parsedServices = JSON.parse(servicesJson as string);
            setServices(parsedServices);
            const total = parsedServices.reduce((sum: number, service: Service) => sum + service.price, 0);
            setTotalAmount(total);
        } catch (error) {
            console.error('Error parsing services:', error);
        }
    }, [servicesJson]);

    useEffect(() => {
        const fetchLocation = async () => {
            try {
                const location = await getCurrentLocation();
                setUserLocation({
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude
                });
            } catch (error) {
                Alert.alert('Location Error', 'Unable to get your current location');
            }
        };

        fetchLocation();
    }, []);

    useEffect(() => {
        if (latitude && longitude) {
            setUserLocation({
                latitude: parseFloat(latitude as string),
                longitude: parseFloat(longitude as string)
            });
        }

        if (!address) {
            Alert.alert('Error', 'No service location selected');
            router.back();
        }
    }, [latitude, longitude, address]);

    const therapist = {
        id: parseInt(id as string),
        name: name as string,
        rating: 4.9,
        reviews: 31,
        image: require('../../assets/images/therapist/profile-img.png'),
        distance: parseFloat(distance as string),
        address: address as string,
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
            image: require('../../assets/images/payment/cash.png'),
        }
    ]; 
    const handleBack = () => {
        router.back();
    };

    const handleSelectPayment = (id: string) => {
        setSelectedPayment(id);
    };

    const handleCopyPromoCode = () => {
        // TODO: Implement promo code copy functionality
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

    const onDismissDatePicker = () => {
        setShowDatePicker(false);
    };

    const onConfirmDate = (params: { date?: Date }) => {
        if (params.date) {
            setSelectedDate(params.date);
            setShowDatePicker(false);

            setShowTimePicker(true);
        }
    };

    const onDismissTimePicker = () => {
        setShowTimePicker(false);
    };

    const onConfirmTime = (params: { hours: number; minutes: number }) => {
        setSelectedTime(params);
        setShowTimePicker(false);
    };

    const handleBooking = async () => {
        if (!selectedPayment) {
            setErrorMessage('Please select a payment method');
            return;
        }
        if (!selectedTime) {
            setErrorMessage('Please select an appointment time');
            return;
        }

        setIsLoading(true);
        setErrorMessage(null);

        try {
            if (bookingId) {
                router.replace({
                    pathname: '/(home)/booking_success',
                    params: {
                        therapistName: therapist.name,
                        bookingId: bookingId
                    }
                });
                return;
            }

            const latitudeRaw = typeof latitude === 'string' ? parseFloat(latitude) : parseFloat(latitude[0]);
            const longitudeRaw = typeof longitude === 'string' ? parseFloat(longitude) : parseFloat(longitude[0]);
            const latitudeNum = parseFloat(latitudeRaw.toFixed(6));
            const longitudeNum = parseFloat(longitudeRaw.toFixed(6));

            const bookingDate = new Date(selectedDate!);
            bookingDate.setHours(selectedTime!.hours);
            bookingDate.setMinutes(selectedTime!.minutes);
            const endDate = new Date(bookingDate);
            endDate.setHours(endDate.getHours() + 1);

            let distanceValue = parseFloat(parseFloat(distance as string).toFixed(2));

            if (distanceValue > 999) {
                Alert.alert(
                    "Distance Warning",
                    "The distance to this therapist exceeds the maximum allowed distance (999 km). The distance will be capped at 999 km.",
                    [{ text: "OK" }]
                );
                distanceValue = 999.0;
            }

            const bookingRequest: BookingRequest = {
                id: Number(id),
                services: {
                    "oil": 72.01,
                    "aroma": 83.36,
                    "nails": 32.16
                },
                timeslot_from: bookingDate.toISOString(),
                timeslot_to: endDate.toISOString(),
                latitude: latitudeNum,
                longitude: longitudeNum,
                distance: distanceValue
            };
            const response = await sendBookingRequest(bookingRequest);
            
            if (response && response.success) {
                router.replace({
                    pathname: '/(home)/booking_success',
                    params: {
                        therapistName: therapist.name,
                        bookingId: response.data?.id?.toString() || Date.now().toString()
                    }
                });
            } else {
                if (response && response.error && typeof response.error === 'string') {
                    try {
                        if (response.error.includes('{')) {
                            const errorMatch = response.error.match(/\{.*\}/);
                            if (errorMatch) {
                                const errorJson = JSON.parse(errorMatch[0]);

                                if (errorJson.distance) {
                                    setErrorMessage(`Distance error: ${errorJson.distance[0]}`);
                                } else {
                                    const firstErrorKey = Object.keys(errorJson)[0];
                                    if (firstErrorKey) {
                                        const errorValue = errorJson[firstErrorKey];
                                        setErrorMessage(`${firstErrorKey}: ${Array.isArray(errorValue) ? errorValue[0] : errorValue}`);
                                    } else {
                                        setErrorMessage(`Validation error: ${JSON.stringify(errorJson)}`);
                                    }
                                }
                            } else {
                                setErrorMessage(`Booking failed: ${response.error}`);
                            }
                        } else {
                            setErrorMessage(`Booking failed: ${response.error}`);
                        }
                    } catch (e) {
                        setErrorMessage(`Booking failed: ${response.error}`);
                    }
                } else {
                    setErrorMessage('Booking failed. Please try again.');
                }
            }
        } catch (error) {
            setErrorMessage('Failed to create booking. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const totals = calculateTotal();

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
                    <TouchableOpacity
                        className="flex-row items-center mb-4"
                        onPress={() => router.push('/(home)/home')}
                    >
                        <Ionicons name="location" size={20} color="#E44333" />
                        <View className="ml-2 flex-1">
                            <Text className="font-bold">Service Location</Text>
                            <Text className="text-gray-500 text-xs" numberOfLines={2}>
                                {selectedAddress.name}: {selectedAddress.address}
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#9E39BF" />
                    </TouchableOpacity>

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


                    <View className="mt-4 p-4 bg-white rounded-lg">
                        <Text className="text-lg font-semibold mb-3">Select Date & Time</Text>

                        <TouchableOpacity
                            onPress={() => setShowDatePicker(true)}
                            className="flex-row items-center p-3 border border-gray-200 rounded-lg mb-3"
                        >
                            <Ionicons name="calendar-outline" size={24} color="#9E39BF" />
                            <Text className="ml-3 text-base">
                                {selectedDate ? selectedDate.toLocaleDateString() : 'Select Date'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => selectedDate && setShowTimePicker(true)}
                            className={`flex-row items-center p-3 border border-gray-200 rounded-lg ${!selectedDate ? 'opacity-50' : ''}`}
                            disabled={!selectedDate}
                        >
                            <Ionicons name="time-outline" size={24} color="#9E39BF" />
                            <Text className="ml-3 text-base">
                                {selectedTime
                                    ? `${selectedTime.hours.toString().padStart(2, '0')}:${selectedTime.minutes.toString().padStart(2, '0')}`
                                    : 'Select Time'
                                }
                            </Text>
                        </TouchableOpacity>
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
                        {services.map((service, index) => (
                            <View key={index} className="flex-row justify-between mb-1">
                                <View className="flex-row">
                                    <Text className="text-gray-500">{service.name}</Text>
                                    <Text className="text-xs text-gray-500">{' /per hour'}</Text>
                                </View>
                                <Text>{service.currency} {service.price}</Text>
                            </View>
                        ))}

                        <View className="flex-row justify-between mb-1">
                            <View className="flex-row">
                                <Text className="text-gray-500">Vat </Text>
                                <Text className="text-xs text-gray-500">(5%)</Text>
                            </View>
                            <Text>THB {totals.vat.toFixed(2)}</Text>
                        </View>
                        {promoCode && (
                            <View className="flex-row justify-between">
                                <Text className="text-gray-500">Promo Code</Text>
                                <Text className="text-red-500">-THB {totals.promoDiscount}</Text>
                            </View>
                        )}

                        <View className="h-[1px] bg-gray-200 my-2" />

                        <View className="flex-row justify-between">
                            <Text className="font-medium">Total</Text>
                            <Text className="font-bold">THB {totals.total.toFixed(2)}</Text>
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


            {errorMessage && (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
            )}


            <TouchableOpacity

                className='bg-primary rounded-md items-center p-4'
                onPress={handleBooking}
                disabled={isLoading}
            >
                {isLoading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.confirmButtonText}>Confirm Booking</Text>
                )}
            </TouchableOpacity>


            <DatePickerModal
                locale="en"
                mode="single"
                visible={showDatePicker}
                onDismiss={onDismissDatePicker}
                date={selectedDate}
                onConfirm={onConfirmDate}
                validRange={{
                    startDate: new Date(),
                    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                }}
            />


            <TimePickerModal
                visible={showTimePicker}
                onDismiss={onDismissTimePicker}
                onConfirm={onConfirmTime}
                hours={selectedTime?.hours || 9}
                minutes={selectedTime?.minutes || 0}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    errorContainer: {
        padding: 10,
        marginVertical: 10,
        backgroundColor: '#ffebee',
        borderRadius: 5,
    },
    errorText: {
        color: '#d32f2f',
        textAlign: 'center',
    },
    confirmButton: {
        backgroundColor: '#4CAF50',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginVertical: 20,
    },
    disabledButton: {
        opacity: 0.7,
    },
    confirmButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
