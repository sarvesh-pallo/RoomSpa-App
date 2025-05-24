import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, Modal, Pressable } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface OfferItem {
    id: string;
    title: string;
    description: string;
    color: string;
    bgColor: string;
    promoCode?: string;
}

export default function OfferScreen() {
    const router = useRouter();
    const [modalVisible, setModalVisible] = useState(false); const [selectedOffer, setSelectedOffer] = useState<OfferItem | null>(null);

    const handleOpenOfferDetail = (offer: OfferItem) => {
        setSelectedOffer(offer);
        setModalVisible(true);
    };

    const handleCloseModal = () => {
        setModalVisible(false);
    };

    const offers: OfferItem[] = [
        {
            id: '1',
            title: 'Discount 15% off',
            description: 'Special Promo valid for Black Friday',
            color: '#F64E60',
            bgColor: '#FFE2E5',
            promoCode: 'DISC35'
        }, {
            id: '2',
            title: 'Special 5% off',
            description: 'Special Weekend deal promo',
            color: '#0BB783',
            bgColor: '#E4FFF4',
            promoCode: 'WKND5'
        },
        {
            id: '3',
            title: 'Cashback 15%',
            description: 'Special Promo valid for today',
            color: '#3699FF',
            bgColor: '#E1F0FF',
            promoCode: 'CASH15'
        },
        {
            id: '4',
            title: 'Special 15% off',
            description: 'Special Promo valid for Black Friday',
            color: '#F64E60',
            bgColor: '#FFE2E5',
            promoCode: 'SPCL15'
        },
        {
            id: '5',
            title: 'Discount 15% off',
            description: 'Special Promo valid for Black Friday',
            color: '#8950FC',
            bgColor: '#EEE5FF',
            promoCode: 'DISC15'
        },
        {
            id: '6',
            title: 'Discount 15% off',
            description: 'Special Promo valid for Black Friday',
            color: '#0BB783',
            bgColor: '#E4FFF4',
            promoCode: 'DISC15'
        },
        {
            id: '7',
            title: 'Discount 15% off',
            description: 'Special Promo valid for Black Friday',
            color: '#0BB783',
            bgColor: '#E4FFF4',
            promoCode: 'DISC15'
        },
        {
            id: '8',
            title: 'Discount 15% off',
            description: 'Special Promo valid for Black Friday',
            color: '#0BB783',
            bgColor: '#E4FFF4',
            promoCode: 'DISC15'
        },
        {
            id: '9',
            title: 'Discount 15% off',
            description: 'Special Promo valid for Black Friday',
            color: '#0BB783',
            bgColor: '#E4FFF4',
            promoCode: 'DISC15'
        },
    ];

    return (
        <View className="flex-1 bg-white">
            <StatusBar style="dark" />

            <View className="pt-20 px-4 flex-row items-center justify-center">
                <TouchableOpacity
                    className="absolute left-4 top-12"
                    onPress={() => router.back()}
                >
                    <Ionicons name="menu-outline" size={24} color="#333" />
                </TouchableOpacity>
                <Text className="text-xl font-medium">Special Offer</Text>
            </View>
            <ScrollView className="flex-1 px-4 pt-6">
                {offers.map((offer) => (
                    <TouchableOpacity
                        key={offer.id}
                        className="mb-4 border border-gray-100 rounded-xl p-4 flex-row items-center"
                        onPress={() => handleOpenOfferDetail(offer)}
                        activeOpacity={0.7}
                    >
                        <View
                            style={{ backgroundColor: offer.bgColor }}
                            className="w-12 h-12 rounded-lg items-center justify-center mr-3"
                        >
                            <Ionicons
                                name="pricetag"
                                size={24}
                                color={offer.color}
                            />
                        </View>
                        <View className="flex-1">
                            <Text className="font-bold text-gray-800 text-base">{offer.title}</Text>
                            <Text className="text-gray-400 text-xs">{offer.description}</Text>
                        </View>
                    </TouchableOpacity>
                ))}
            </ScrollView>


            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={handleCloseModal}
            >                
            <View className="flex-1 bg-black/50 justify-center items-center">
                    <View className="w-full h-[85%] bg-white rounded-t-3xl p-6 absolute bottom-0">
                        <View className="w-full items-center mb-4">
                            <View className="w-10 h-1 bg-gray-300 rounded-full"></View>
                        </View>

                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-xl font-semibold">Special Offer</Text>
                            <TouchableOpacity onPress={handleCloseModal}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                        {selectedOffer && (
                            <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
                                <View className="items-center mt-4">
                                    <View
                                        style={{ backgroundColor: selectedOffer.bgColor }}
                                        className="w-24 h-24 rounded-xl items-center justify-center mb-6"
                                    >
                                        <Ionicons
                                            name="pricetag"
                                            size={42}
                                            color={selectedOffer.color}
                                        />
                                    </View>

                                    <Text className="text-2xl font-bold mb-2">{selectedOffer.title}</Text>
                                    <Text className="text-gray-500 mb-6">{selectedOffer.description}</Text>


                                    <View className="bg-purple-100 rounded-lg flex-row items-center px-4 py-3 mb-6">
                                        <Text className="text-primary font-bold">{selectedOffer.promoCode}</Text>
                                        <TouchableOpacity className="ml-2">
                                            <Ionicons name="copy-outline" size={18} color="#8950FC" />
                                        </TouchableOpacity>
                                    </View>


                                    <View className="w-full">
                                        <Text className="text-base font-semibold mb-4">Terms and Conditions

                                        </Text>
                                        <View className="mb-2 flex-row">
                                            <Text className="text-gray-500 mr-2">•</Text>
                                            <Text className="text-gray-500 flex-1">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</Text>
                                        </View>
                                        <View className="mb-2 flex-row">
                                            <Text className="text-gray-500 mr-2">•</Text>
                                            <Text className="text-gray-500 flex-1">Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</Text>
                                        </View>
                                        <View className="mb-2 flex-row">
                                            <Text className="text-gray-500 mr-2">•</Text>
                                            <Text className="text-gray-500 flex-1">Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.</Text>
                                        </View>
                                    </View>                                
                                    </View>                                
                                    <TouchableOpacity
                                        className="bg-primary py-4 rounded-lg items-center mt-6 mb-20"
                                        onPress={handleCloseModal}
                                    >
                                    <Text className="text-white font-semibold text-lg">Use Promo</Text>                                
                                    </TouchableOpacity>
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
}
