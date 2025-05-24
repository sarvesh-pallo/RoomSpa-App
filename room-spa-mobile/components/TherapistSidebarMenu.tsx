import React from 'react';
import { View, Text, TouchableOpacity, Modal, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/authContext';

interface TherapistSidebarMenuProps {
    isVisible: boolean;
    onClose: () => void;
    profile?: {
        name: string;
        profilePicture?: string | null;
    };
}

const TherapistSidebarMenu = ({ isVisible, onClose, profile }: TherapistSidebarMenuProps) => {
    const router = useRouter();
    const { logout } = useAuth();
    const menuItems = [
        { icon: 'person-outline', label: 'Profile', route: '/(home)/(therapist)/profile' },
        { icon: 'time-outline', label: 'Recent Orders', route: '/(home)/(therapist)/recent_orders' },
        { icon: 'star-outline', label: 'Earnings', route: '/(home)/(therapist)/earnings' },
        { icon: 'notifications-outline', label: 'Notifications', route: '/(home)/(therapist)/notification' },
        { icon: 'chatbox-outline', label: 'Inbox', route: '/(home)/(therapist)/inbox' },
        { icon: 'help-circle-outline', label: 'Help & feedback', route: '/(home)/(therapist)/help' },
    ];    const handleNavigation = (route: string) => {
        onClose();
        router.push(route);
    };

    const handleLogout = async () => {
        await logout();
        onClose();
        router.replace("/(auth)/signup_selection");
    };

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={isVisible}
            onRequestClose={onClose}
        >
            <TouchableOpacity
                style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}
                onPress={onClose}
                activeOpacity={1}
            >
                <View className="w-3/4 h-full bg-white">
                    <View className="p-6 bg-purple-50">
                        <TouchableOpacity className="self-end" onPress={onClose}>
                            <Ionicons name="close" size={24} color="#333" />
                        </TouchableOpacity>
                        <View className="mt-4">
                            <View className="flex-row items-center">
                                <Image
                                    source={profile?.profilePicture ? { uri: profile.profilePicture } : require('../assets/images/therapist/profile-img.png')}
                                    className="w-16 h-16 rounded-full border-2 border-primary"
                                />
                            </View>
                            <Text className="text-lg font-bold mt-2">Welcome back,</Text>
                            <Text className="text-gray-600">{profile?.name || 'Therapist'}</Text>
                        </View>
                    </View>

                    <View className="flex-1 p-4">
                        {menuItems.map((item, index) => (
                            <TouchableOpacity
                                key={index}
                                className="flex-row items-center py-4"
                                onPress={() => handleNavigation(item.route)}
                            >
                                <Ionicons name={item.icon as any} size={24} color="#666" />
                                <Text className="ml-4 text-gray-700">{item.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>                    
                    <TouchableOpacity
                        className="flex-row items-center p-4 border-t border-gray-200"
                        onPress={handleLogout}
                    >
                        <Ionicons name="log-out-outline" size={24} color="#666" />
                        <Text className="ml-4 text-gray-700">Sign Out</Text>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </Modal>
    );
};

export default TherapistSidebarMenu;
