import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, TextInput, StyleSheet, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { BookingRequest, sendBookingRequest } from '../../services/bookingService';

interface Service {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    duration: string;
}

// Available time slots
const timeSlots = [
    { label: '09:00 AM - 10:00 AM', start: '09:00', end: '10:00' },
    { label: '10:00 AM - 11:00 AM', start: '10:00', end: '11:00' },
    { label: '11:00 AM - 12:00 PM', start: '11:00', end: '12:00' },
    { label: '01:00 PM - 02:00 PM', start: '13:00', end: '14:00' },
    { label: '02:00 PM - 03:00 PM', start: '14:00', end: '15:00' },
    { label: '03:00 PM - 04:00 PM', start: '15:00', end: '16:00' },
    { label: '04:00 PM - 05:00 PM', start: '16:00', end: '17:00' },
    { label: '05:00 PM - 06:00 PM', start: '17:00', end: '18:00' }
];

export default function BookAppointment() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { id, name, services: servicesJson, distance, latitude, longitude, address } = params;

    const [selectedPayment, setSelectedPayment] = useState<string>('cash');
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [selectedTimeSlot, setSelectedTimeSlot] = useState<typeof timeSlots[0] | null>(null);
    const [services, setServices] = useState<Service[]>([]);
    const [totalAmount, setTotalAmount] = useState<number>(0);

    useEffect(() => {
        try {
            const parsedServices = JSON.parse(servicesJson as string);
            setServices(parsedServices);
            const total = parsedServices.reduce((sum: number, service: Service) => sum + service.price, 0);
            setTotalAmount(total);
        } catch (error) {
            console.error('Error parsing services:', error);
            Alert.alert('Error', 'Could not load service details');
            router.back();
        }
    }, [servicesJson]);

    const therapist = {
        id: parseInt(id as string),
        name: name as string,
        rating: 4.9,
        reviews: 31,
        image: require('../../assets/images/therapist/profile-img.png'),
        distance: parseFloat(distance as string),
        address: address as string,
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const handleDateChange = (days: number) => {
        const newDate = new Date(selectedDate);
        newDate.setDate(selectedDate.getDate() + days);
        setSelectedDate(newDate);
    };

    const handleConfirmBooking = async () => {
        if (!selectedTimeSlot) {
            Alert.alert('Error', 'Please select a time slot');
            return;
        }

        if (!services || services.length === 0) {
            Alert.alert('Error', 'No services selected');
            return;
        }

        try {
            const year = selectedDate.getFullYear();
            const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
            const day = String(selectedDate.getDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;

            const timeSlotFrom = `${dateStr}T${selectedTimeSlot.start}:00Z`;
            const timeSlotTo = `${dateStr}T${selectedTimeSlot.end}:00Z`;

            const bookingRequest: BookingRequest = {
                therapist_id: therapist.id,
                services: services.map(s => s.name),
                time_slot_from: timeSlotFrom,
                time_slot_to: timeSlotTo,
                latitude: parseFloat(latitude as string),
                longitude: parseFloat(longitude as string),
                address: therapist.address,
                distance: therapist.distance,
                payment_method: selectedPayment,
                total_amount: totalAmount
            };

            const response = await sendBookingRequest(bookingRequest);
            
            if (response.success && response.data) {
                router.push({
                    pathname: '/(home)/waiting_therapist',
                    params: {
                        bookingId: response.data.id.toString(),
                        therapistName: therapist.name
                    }
                });
            } else {
                Alert.alert('Booking Failed', response.error || 'Failed to send booking request');
            }
        } catch (error) {
            console.error('Error confirming booking:', error);
            Alert.alert('Error', 'An error occurred while confirming your booking');
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: 'white' }}>
            <StatusBar style="dark" />
            <ScrollView>
                <View style={{ padding: 16 }}>
                    {/* Date Selection */}
                    <View style={{ marginBottom: 24 }}>
                        <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8 }}>Select Date</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 8 }}>
                            <TouchableOpacity onPress={() => handleDateChange(-1)}>
                                <Ionicons name="chevron-back" size={24} color="#333" />
                            </TouchableOpacity>
                            <Text style={{ fontSize: 16 }}>{formatDate(selectedDate)}</Text>
                            <TouchableOpacity onPress={() => handleDateChange(1)}>
                                <Ionicons name="chevron-forward" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Time Slots */}
                    <View style={{ marginBottom: 24 }}>
                        <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8 }}>Select Time</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                            {timeSlots.map((slot, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={{
                                        padding: 12,
                                        borderRadius: 8,
                                        backgroundColor: selectedTimeSlot === slot ? '#8D45FA' : '#F5F5F5',
                                        minWidth: '45%',
                                        marginBottom: 8
                                    }}
                                    onPress={() => setSelectedTimeSlot(slot)}
                                >
                                    <Text style={{
                                        color: selectedTimeSlot === slot ? 'white' : '#333',
                                        textAlign: 'center'
                                    }}>
                                        {slot.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Services List */}
                    <View style={{ marginBottom: 24 }}>
                        <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8 }}>Selected Services</Text>
                        {services.map((service, index) => (
                            <View key={index} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 }}>
                                <Text>{service.name}</Text>
                                <Text style={{ fontWeight: '600' }}>{service.currency} {service.price}</Text>
                            </View>
                        ))}
                        <View style={{ marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#f0f0f0' }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text style={{ fontWeight: '500' }}>Total</Text>
                                <Text style={{ fontWeight: '700' }}>THB {totalAmount}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Payment Method */}
                    <View style={{ marginBottom: 24 }}>
                        <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8 }}>Payment Method</Text>
                        <TouchableOpacity
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                padding: 16,
                                borderWidth: 1,
                                borderColor: '#8D45FA',
                                borderRadius: 8,
                                marginBottom: 8
                            }}
                        >
                            <Ionicons name="cash-outline" size={24} color="#8D45FA" />
                            <Text style={{ marginLeft: 8, color: '#8D45FA', fontWeight: '500' }}>Cash Payment</Text>
                        </TouchableOpacity>
                        <Text style={{ fontSize: 14, color: '#666', marginTop: 8 }}>
                            Payment will be made in cash after the service is completed
                        </Text>
                    </View>
                </View>
            </ScrollView>

            <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: '#f0f0f0' }}>
                <TouchableOpacity
                    style={{
                        backgroundColor: '#8D45FA',
                        padding: 16,
                        borderRadius: 8,
                        alignItems: 'center'
                    }}
                    onPress={handleConfirmBooking}
                >
                    <Text style={{ color: 'white', fontWeight: '600' }}>Confirm Booking</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
