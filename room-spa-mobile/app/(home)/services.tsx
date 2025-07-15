import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface Service {
    id: string;
    name: string;
    description: string;
    price: number;
    selected: boolean;
}

export default function ServicesScreen() {
    const router = useRouter(); const [services, setServices] = useState<Service[]>([
        { id: 'thai', name: 'Thai', description: 'Traditional Thai massage', price: 800, selected: false },
        { id: 'foot', name: 'Foot', description: 'Reflexology foot massage', price: 500, selected: false },
        { id: 'oil', name: 'Oil', description: 'Aromatic oil massage', price: 900, selected: false },
        { id: 'aroma', name: 'Aroma', description: 'Therapeutic essential oils', price: 600, selected: false },
        { id: 'hair', name: 'Hair Fan', description: 'Scalp and hair treatment', price: 450, selected: false },
        { id: 'pedicure', name: 'Pedicure/Manicure', description: 'Hand and foot care', price: 700, selected: false },
        { id: 'nails', name: 'Nails', description: 'Nail styling and care', price: 550, selected: false },
        { id: '4_hands_oil', name: '4 Hands Oil', description: 'Massage by two therapists', price: 1200, selected: false },
    ]);

    const [totalPrice, setTotalPrice] = useState(0);
    const [allSelected, setAllSelected] = useState(false);
    useEffect(() => {

        const total = services
            .filter(service => service.selected)
            .reduce((sum, service) => sum + service.price, 0);
        setTotalPrice(total);


        const areAllSelected = services.every(service => service.selected);
        setAllSelected(areAllSelected);
    }, [services]);
    const toggleServiceSelection = (id: string) => {
        setServices(prevServices =>
            prevServices.map(service =>
                service.id === id ? { ...service, selected: !service.selected } : service
            )
        );
    };

    const selectAllServices = (select: boolean) => {
        setServices(prevServices =>
            prevServices.map(service => ({
                ...service,
                selected: select
            }))
        );
    };    const handleFindTherapist = () => {
        const selectedServices = services.filter(service => service.selected);
        if (selectedServices.length > 0) {            
            router.push({
                pathname: '/available_therapist',
                params: {
                    services: JSON.stringify(selectedServices),
                    total: totalPrice.toString(),
                    latitude: "9.1705599",
                    longitude: "77.8626013",
                    radius: "10000"
                }
            });
        }
    };
    return (
        <View className="flex-1 bg-white">
            <StatusBar style="dark" />

            <View className="pt-10 px-4 flex-row items-center justify-center">
                <TouchableOpacity
                    className="absolute top-8 left-4"
                    onPress={() => router.back()}
                >
                    <Ionicons name="menu-outline" size={24} color="#333" />
                </TouchableOpacity>
                <Text className="text-xl font-medium">Services</Text>
            </View>
            <ScrollView className="flex-1 px-4 pt-4">
                <TouchableOpacity
                    className={`flex-row items-center justify-between mb-4 p-4 rounded-xl ${allSelected
                            ? 'bg-purple-50 border border-purple-200'
                            : 'bg-white border border-gray-100'
                        }`}
                    onPress={() => selectAllServices(!allSelected)}
                >
                    <View className="flex-row items-center">
                        <TouchableOpacity
                            className={`w-6 h-6 ${allSelected ? 'bg-green-500' : 'border border-gray-300'} mr-3 items-center justify-center`}
                            onPress={() => selectAllServices(!allSelected)}
                        >
                            {allSelected && (
                                <Ionicons name="checkmark" size={14} color="white" />
                            )}
                        </TouchableOpacity>
                        <Text className="font-bold text-base">Select All Services</Text>
                    </View>
                </TouchableOpacity>

                {services.map((service) => (
                    <TouchableOpacity
                        key={service.id}
                        className={`flex-row items-center justify-between mb-3 p-4 rounded-xl ${service.selected
                                ? 'bg-green-50 border border-green-200'
                                : 'bg-white border border-gray-100'
                            }`}
                        onPress={() => toggleServiceSelection(service.id)}
                    >
                        <View className="flex-row items-center">
                            <TouchableOpacity
                                className={`w-6 h-6 ${service.selected ? 'bg-green-500' : 'border border-gray-300'} mr-3 items-center justify-center`}
                                onPress={() => toggleServiceSelection(service.id)}
                            >
                                {service.selected && (
                                    <Ionicons name="checkmark" size={14} color="white" />
                                )}
                            </TouchableOpacity>
                            <View className="flex-row items-center">                                
                                <View className="w-12 h-12 bg-purple-100 rounded-full items-center justify-center mr-3">
                                    <Ionicons
                                        name={service.id === 'thai' ? 'body-outline' :
                                            service.id === 'foot' ? 'footsteps-outline' :
                                                service.id === 'oil' ? 'water-outline' :
                                                    service.id === 'aroma' ? 'fitness-outline' :
                                                        service.id === 'hair' ? 'browsers-outline' :
                                                            service.id === 'pedicure' ? 'cut-outline' :
                                                            service.id === 'nails' ? 'color-wand-outline' :
                                                            service.id === '4_hands_oil' ? 'people-outline' :
                                                            'body-outline'}
                                        size={22}
                                        color="#9E39BF"
                                    />
                                </View>
                                <View>
                                    <Text className="font-bold text-base">{service.name}</Text>
                                    <Text className="text-gray-400 text-xs">{service.description}</Text>
                                </View>
                            </View>
                        </View>

                        <Text className="font-semibold">THB {service.price}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
            <View className="px-4 py-4">
                <View className="flex-row justify-between items-center mb-4">
                    <Text className="text-lg font-medium">Total:</Text>
                    <Text className="text-lg font-bold">THB {totalPrice}</Text>
                </View>
                <TouchableOpacity
                    className={`py-4 rounded-lg items-center ${totalPrice === 0
                            ? 'bg-gray-300'
                            : 'bg-primary'
                        }`}
                    onPress={handleFindTherapist}
                    disabled={totalPrice === 0}
                >
                    <Text className="text-white font-semibold text-base">Find Therapist</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
