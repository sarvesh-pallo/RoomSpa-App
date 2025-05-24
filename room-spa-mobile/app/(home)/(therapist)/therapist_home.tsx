import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../../context/authContext';
import { getTherapistProfile } from '../../../services/therapistService';
import { Ionicons } from '@expo/vector-icons';
import TherapistBottomTabBar from '../../../components/TherapistBottomTabBar';
import TherapistSidebarMenu from '../../../components/TherapistSidebarMenu';

interface TherapistProfile {
    user: {
        name: string;
        email: string;
        phone_number: string;
        country_code: string;
        number: string;
        gender: string;
        role: string;
    };
    status: {
        verification_status: boolean;
        consent: boolean;
    }; pictures: {
        profile_picture: string;
        more_pictures: string[];
        certificate: string | null;
        national_id: string | null;
    };
    address: {
        address: string;
        service_radius: string;
        latitude: string;
        longitude: string;
    };
    is_onboarding_required: boolean;
    rating?: number;
    completedBookings?: number;
}

const TherapistHome = () => {
    const params = useLocalSearchParams();
    const router = useRouter();
    const { userData } = useAuth();
    const [profile, setProfile] = useState<TherapistProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [liveRequests] = useState([
        {
            id: 1,
            name: 'Aditya',
            location: 'Lampang, Thailand',
            distance: '800m',
            services: [
                { name: 'Foot Massage', count: 1 },
                { name: 'Oil Massage', count: 2 }
            ],
            price: 220,
            timeLeft: '02:20'
        },

    ]); const fetchProfile = async () => {
        try {
            const response = await getTherapistProfile();
            if (response.success && response.data) {
                console.log('Therapist Profile Data:', JSON.stringify(response.data, null, 2));
                setProfile(response.data);
            } else {
                Alert.alert('Error', response.error || 'Failed to load profile');
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
            Alert.alert('Error', 'Failed to load profile data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();

        if (params.showCongrats === 'true') {
            Alert.alert(
                'Application Submitted!',
                'Your application is under review. We will notify you once it\'s approved.',
                [{ text: 'OK' }]
            );
        }
    }, [params.showCongrats]);    
    const onRefresh = async () => {
        setRefreshing(true);
        await fetchProfile();
        setRefreshing(false);
    };

    const toggleSidebar = () => {
        console.log('Toggle sidebar:', !isSidebarOpen);
        setIsSidebarOpen(!isSidebarOpen);
    };

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#9E39BF" />
            </View>
        );
    }

    return (
        <View className="flex-1 bg-white">            
        <View className="px-4 pt-12 pb-2 flex-row items-center justify-between">
                <TouchableOpacity 
                    onPress={toggleSidebar}
                    activeOpacity={0.7}
                >
                    <Ionicons name="menu" size={24} color="#333" />
                </TouchableOpacity>

                <Text className="text-xl font-medium">Room Spa</Text>

                <TouchableOpacity
                    className="w-10 h-10 bg-purple-50 rounded-lg items-center justify-center"
                    onPress={() => router.push('/(home)/notification')}
                >
                    <Ionicons name="notifications-outline" size={22} color="#333" />
                </TouchableOpacity>
            </View>

            <ScrollView
                className="flex-1"
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >

                <View className="px-4 pt-6 pb-4">
                    <View className="flex-row items-center bg-purple-50 border border-purple-200 rounded-2xl p-4 shadow-sm">                          
                    <Image
                        source={
                            profile?.pictures?.profile_picture
                                ? { uri: profile.pictures.profile_picture }
                                : userData?.profileImage
                                    ? { uri: userData.profileImage }
                                    : require('../../../assets/images/therapist/profile-img.png')
                        }
                        className="w-16 h-16 rounded-full border-2 border-primary"
                    />
                        <View className="ml-4 flex-1">
                            <Text className="text-lg font-bold mb-1">{profile?.user?.name || userData?.name}</Text>
                            <View className="flex-row items-center mb-1">
                                <Ionicons name="star" size={16} color="#FFD700" />
                                <Text className="ml-1 text-base font-medium text-gray-700">{profile?.rating?.toFixed(1) || '0.0'}
                                </Text>
                                <Text className="ml-2 text-xs text-gray-500">({profile?.completedBookings || 0} bookings)
                                </Text>
                            </View>
                            <View className="flex-row items-center">
                                <Text className="text-xs text-gray-500">{profile?.user?.email}</Text>
                            </View>
                        </View>
                        <View className={`px-3 py-1 rounded-full ${profile?.status?.verification_status ? 'bg-green-100' : 'bg-yellow-100'
                            }`}>
                            <Text className={`text-xs font-bold ${profile?.status?.verification_status ? 'text-green-700' : 'text-yellow-700'
                                }`}>
                                {profile?.status?.verification_status ? 'VERIFIED' : 'PENDING'}
                            </Text>
                        </View>
                    </View>
                </View>

                <View className="px-4 pt-4 pb-2 flex-row justify-between items-center">
                    <View>
                        <Text className="text-lg font-bold">Hi, {profile?.user?.name || userData?.name}!
                        </Text>
                        <Text className="text-gray-500">{profile?.address?.address}</Text>
                    </View>
                    <View className="flex-row items-center">
                        <View className="w-3 h-3 bg-green-500 rounded-full mr-2" />
                        <Text className="text-gray-600">Online</Text>
                    </View>
                </View>

                <Text className="px-4 mt-6 mb-4 text-lg font-semibold">Live Requests</Text>

                {liveRequests.map((request) => (
                    <View key={request.id} className="mx-4 mb-4 bg-white rounded-lg border border-gray-200 p-4">
                        <View className="flex-row items-center mb-3">
                            <Image
                                source={require('../../../assets/images/therapist/profile-img.png')}
                                className="w-10 h-10 rounded-full"
                            />
                            <View className="ml-3">
                                <Text className="font-semibold">{request.name}</Text>
                                <View className="flex-row items-center">
                                    <Text className="text-gray-500 text-sm">{request.location}</Text>
                                    <Text className="text-primary text-sm ml-2">{request.distance}</Text>
                                </View>
                            </View>
                        </View>

                        <Text className="text-gray-600 mb-2">Services</Text>
                        <View className="flex-row">
                            {request.services.map((service, index) => (
                                <View key={index} className="bg-gray-100 rounded-lg px-3 py-1 mr-2">
                                    <Text className="text-gray-700">{service.name} X {service.count}</Text>
                                </View>
                            ))}
                        </View>

                        <View className="flex-row justify-between items-center mt-4">
                            <Text className="text-lg font-bold text-primary">THB {request.price}</Text>
                            <View className="flex-row items-center">
                                <Text className="text-gray-500 mr-2">Accept in</Text>
                                <Text className="text-primary">{request.timeLeft}</Text>
                            </View>
                        </View>

                        <TouchableOpacity
                            className="bg-primary rounded-lg py-3 mt-4"
                            onPress={() => Alert.alert('Request Accepted', 'You have accepted this booking request.')}
                        >
                            <Text className="text-white text-center font-semibold">Accept Request</Text>
                        </TouchableOpacity>
                    </View>
                ))}
            </ScrollView>            
            <TherapistBottomTabBar />
            <TherapistSidebarMenu
                isVisible={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                profile={{
                    name: profile?.user?.name || userData?.name || '',
                    profilePicture: profile?.pictures?.profile_picture || userData?.profileImage
                                }}
            />
        </View>
    );
};

export default TherapistHome;