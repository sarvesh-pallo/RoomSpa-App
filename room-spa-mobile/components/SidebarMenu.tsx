import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ScrollView, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/authContext';

interface SidebarMenuProps {
    isVisible: boolean;
    onClose: () => void;
}

const SidebarMenu: React.FC<SidebarMenuProps> = ({ isVisible, onClose }) => {
    const router = useRouter();
    const { userData, logout } = useAuth();
    const screenWidth = Dimensions.get('window').width;
    const sidebarWidth = screenWidth * 0.8; 
    
    const slideAnim = useRef(new Animated.Value(-sidebarWidth)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    
    const menuItems = [
        { id: 'edit-profile', label: 'Edit Profile', icon: 'person-outline' },
        { id: 'address', label: 'Address', icon: 'location-outline' },
        { id: 'history', label: 'History', icon: 'time-outline' },
        { id: 'chat', label: 'Chat Support', icon: 'chatbubble-outline' },
        { id: 'complain', label: 'Complain', icon: 'alert-circle-outline' },
        { id: 'referral', label: 'Referral', icon: 'share-social-outline' },
        { id: 'about-us', label: 'About Us', icon: 'information-circle-outline' },
        { id: 'settings', label: 'Settings', icon: 'settings-outline' },
        { id: 'help-support', label: 'Help and Support', icon: 'help-circle-outline' },
        { id: 'logout', label: 'Logout', icon: 'log-out-outline' },
    ];
    
    useEffect(() => {
        if (isVisible) {

            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                })
            ]).start();
        } else {

            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: -sidebarWidth,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                })
            ]).start();
        }
    }, [isVisible]);    const handleMenuItemPress = async (id: string) => {
        if (id === 'logout') {
            await handleLogout();
            return;
        }
        
        if (id === 'history') {
            router.push({
                pathname: '/(home)/history',
                params: { from: 'sidebar' }
            });
        }
        
        if (id === 'referral') {
            router.push({
                pathname: '/(home)/referral',
                params: { from: 'sidebar' }
            });
        }

        if (id === 'edit-profile') {
            router.push({
                pathname: '/(home)/update_profile',
                params: { from: 'sidebar' }
            });
        }
        
        if (id === 'about-us') {
            router.push({
                pathname: '/(home)/about_us',
                params: { from: 'sidebar' }
            });
        }
        
        if (id === 'chat') {
            router.push({
                pathname: '/(home)/chat',
                params: { from: 'sidebar' }
            });
        }
        
        if (id === 'complain') {
            router.push({
                pathname: '/(home)/complain',
                params: { from: 'sidebar' }
            });
        }
        
        if (id === 'address') {
            router.push({
                pathname: '/(home)/address',
                params: { from: 'sidebar' }
            });
        }

        onClose();
    };

    const handleLogout = async () => {
        try {
            await logout();
            router.replace('/(auth)/signup_selection');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };
    

    const handleClose = () => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: -sidebarWidth,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            })
        ]).start(() => {
            onClose();
        });
    };

    if (!isVisible) return null;

    return (
        <View className="absolute top-0 left-0 bottom-0 right-0 z-50" pointerEvents="box-none">

            <Animated.View 
                className="absolute top-0 left-0 right-0 bottom-0 bg-black/60"
                style={{ opacity: fadeAnim }}
                pointerEvents={isVisible ? "auto" : "none"}
            >
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={handleClose}
                    className="w-full h-full"
                />
            </Animated.View>
            
            <View className="flex-row h-full" pointerEvents="box-none">

                <Animated.View 
                    className="bg-white h-full rounded-tr-[40px] rounded-br-[40px] shadow-xl overflow-hidden"
                    style={[
                        { width: sidebarWidth },
                        { transform: [{ translateX: slideAnim }] }
                    ]}
                >

                    <View className="pt-12 px-4 pb-2 flex-row items-center">
                        <TouchableOpacity onPress={handleClose} className="p-1">
                            <Ionicons name="chevron-back" size={24} color="#000" />
                        </TouchableOpacity>
                        <Text className="ml-2 text-base">Back</Text>
                    </View>


                    <View className="px-4 pt-4 pb-6 flex-row items-center">
                        <View className="relative">
                            <View className="w-16 h-16 rounded-full overflow-hidden bg-purple-100" style={{ borderWidth: 2, borderColor: '#9E39BF' }}>
                                <Image
                                    source={userData?.profileImage ? { uri: userData.profileImage } : require('../assets/images/auth/therapist.png')}
                                    className="w-full h-full"
                                />
                            </View>
                            <View className="absolute bottom-0 right-0 bg-purple-500 rounded-full w-5 h-5 items-center justify-center">
                                <Text className="text-white text-xs font-bold">3</Text>
                            </View>
                        </View>
                        <View className="ml-3">
                            <Text className="text-lg font-semibold text-gray-800">
                                {userData?.name || 'Nate Samson'}
                            </Text>
                            <Text className="text-xs text-gray-500">
                                {userData?.email || 'nate@email.com'}
                            </Text>
                        </View>
                    </View>


                    <ScrollView className="flex-1" contentContainerStyle={{paddingBottom: 100}}>
                        {menuItems.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                className="flex-row items-center px-6 py-4 border-b border-gray-100"
                                onPress={() => handleMenuItemPress(item.id)}
                            >
                                <Ionicons
                                    name={item.icon as any}
                                    size={20}
                                    color="#333"
                                    style={{ width: 24 }}
                                />
                                <Text className="ml-3 text-base text-gray-800">
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </Animated.View>
            </View>
        </View>
    );
};

export default SidebarMenu;