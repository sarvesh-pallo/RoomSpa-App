import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface NotificationItem {
    id: string;
    type: 'payment' | 'discount' | 'credit' | 'wallet';
    title: string;
    description: string;
    date: string;
}

export default function NotificationScreen() {
    const router = useRouter();


    const notificationData: { [key: string]: NotificationItem[] } = {
        'Today': [
            {
                id: '1',
                type: 'payment',
                title: 'Payment Successfully!',
                description: 'Lorem ipsum dolor sit amet consectetur. Ultrici es tincidunt eleifend vitae',
                date: 'Today'
            },
            {
                id: '2',
                type: 'discount',
                title: '30% Special Discount!',
                description: 'Lorem ipsum dolor sit amet consectetur. Ultrici es tincidunt eleifend vitae',
                date: 'Today'
            }
        ],
        'Yesterday': [
            {
                id: '3',
                type: 'payment',
                title: 'Payment Successfully!',
                description: 'Lorem ipsum dolor sit amet consectetur. Ultrici es tincidunt eleifend vitae',
                date: 'Yesterday'
            },
            {
                id: '4',
                type: 'credit',
                title: 'Credit Card added!',
                description: 'Lorem ipsum dolor sit amet consectetur. Ultrici es tincidunt eleifend vitae',
                date: 'Yesterday'
            },
            {
                id: '5',
                type: 'wallet',
                title: 'Added Money wallet Successfully!',
                description: 'Lorem ipsum dolor sit amet consectetur. Ultrici es tincidunt eleifend vitae',
                date: 'Yesterday'
            },
            {
                id: '6',
                type: 'discount',
                title: '5% Special Discount!',
                description: 'Lorem ipsum dolor sit amet consectetur. Ultrici es tincidunt eleifend vitae',
                date: 'Yesterday'
            }
        ],
        'May, 27 2023': [
            {
                id: '7',
                type: 'payment',
                title: 'Payment Successfully!',
                description: 'Lorem ipsum dolor sit amet consectetur. Ultrici es tincidunt eleifend vitae',
                date: 'May, 27 2023'
            }
        ]
    };

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'payment':
                return (
                    <View className="w-12 h-12 rounded-full bg-black items-center justify-center">
                        <Ionicons name="card-outline" size={24} color="#FFF" />
                    </View>
                );
            case 'discount':
                return (
                    <View className="w-12 h-12 rounded-full bg-black items-center justify-center">
                        <Ionicons name="pricetag-outline" size={24} color="#FFF" />
                    </View>
                );
            case 'credit':
                return (
                    <View className="w-12 h-12 rounded-full bg-black items-center justify-center">
                        <Ionicons name="card-outline" size={24} color="#FFF" />
                    </View>
                );
            case 'wallet':
                return (
                    <View className="w-12 h-12 rounded-full bg-black items-center justify-center">
                        <Ionicons name="wallet-outline" size={24} color="#FFF" />
                    </View>
                );
            default:
                return (
                    <View className="w-12 h-12 rounded-full bg-black items-center justify-center">
                        <Ionicons name="notifications-outline" size={24} color="#FFF" />
                    </View>
                );
        }
    };

    return (
        <View className="flex-1 bg-white">
            <StatusBar style="dark" />
            <View className="pt-12 px-4 pb-4 flex-row items-center">
                <TouchableOpacity onPress={() => router.back()} className="mr-2">
                    <Ionicons name="chevron-back" size={24} color="black" />
                </TouchableOpacity>
                <Text className="text-xl font-medium">Notification</Text>
            </View>

            <ScrollView className="flex-1 pt-2">
                {Object.entries(notificationData).map(([date, notifications]) => (
                    <View key={date}>
                        <Text className="px-4 py-3 text-lg font-medium text-gray-800">{date}</Text>

                        {notifications.map((notification) => (
                            <View
                                key={notification.id}
                                className="flex-row px-4 py-3 border-b border-gray-100"
                            >
                                {getNotificationIcon(notification.type)}

                                <View className="ml-3 flex-1">
                                    <Text className="font-bold text-base mb-1">{notification.title}</Text>
                                    <Text className="text-gray-500 text-sm">{notification.description}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                ))}


                <View className="h-20" />
            </ScrollView>
        </View>
    );
}
