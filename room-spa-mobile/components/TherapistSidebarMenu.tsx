import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, Image, BackHandler, Dimensions } from 'react-native';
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
    const screenHeight = Dimensions.get('window').height;
    
    useEffect(() => {
        const backAction = () => {
            if (isVisible) {
                onClose();
                return true;
            }
            return false;
        };

        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            backAction
        );

        return () => backHandler.remove();
    }, [isVisible, onClose]);

    const menuItems = [
        { icon: 'person-outline', label: 'Profile', route: '/(home)/(therapist)/profile' },
        { icon: 'time-outline', label: 'Recent Orders', route: '/(home)/(therapist)/recent_orders' },
        { icon: 'star-outline', label: 'Earnings', route: '/(home)/(therapist)/earnings' },
        { icon: 'notifications-outline', label: 'Notifications', route: '/(home)/(therapist)/notification' },
        { icon: 'chatbox-outline', label: 'Inbox', route: '/(home)/(therapist)/inbox' },
        { icon: 'help-circle-outline', label: 'Help & feedback', route: '/(home)/(therapist)/help' },
    ];    

    const handleNavigation = (route: string) => {
        onClose();
        router.push(route);
    };

    const handleLogout = async () => {
        await logout();
        onClose();
        router.replace("/(auth)/signup_selection");
    };    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={isVisible}
            onRequestClose={onClose}
            statusBarTranslucent={true}
        >
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <TouchableOpacity 
                    style={{ position: 'absolute', right: 0, width: '25%', height: '100%' }}
                    onPress={onClose}
                    activeOpacity={1}
                />
                <View style={{ position: 'absolute', left: 0, top: 0, width: '75%', height: '100%', backgroundColor: 'white' }}>
                    <View className="p-6 bg-purple-50">
                        <TouchableOpacity className="self-end" onPress={onClose}>
                            <Ionicons name="close" size={24} color="#333" />
                        </TouchableOpacity>                   
                         <View className="mt-4">
                            <View className="flex-row items-center">
                                {profile?.profilePicture ? (
                                    <Image
                                        source={{ uri: profile.profilePicture }}
                                        className="w-16 h-16 rounded-full border-2 border-primary"
                                    />
                                ) : (
                                    <View className="w-16 h-16 rounded-full border-2 border-primary bg-primary items-center justify-center">
                                        <Text className="text-white text-2xl font-bold">
                                            {profile?.name ? profile.name.charAt(0).toUpperCase() : ''}
                                        </Text>
                                    </View>
                                )}
                            </View>
                            <Text className="text-lg font-bold mt-2">Welcome back,</Text>
                            <Text className="text-gray-600">{profile?.name}</Text>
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
                
                <TouchableOpacity 
                    style={{ position: 'absolute', right: 0, top: 0, width: '25%', height: '100%' }}
                    onPress={onClose}
                    activeOpacity={1}
                />
            </View>
        </Modal>
    );
};

export default TherapistSidebarMenu;
