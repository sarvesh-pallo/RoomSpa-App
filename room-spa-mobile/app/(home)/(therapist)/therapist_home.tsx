import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../../context/authContext';
import { getTherapistProfile } from '../../../services/therapistService';
import { getPendingRequests, respondToBookingRequest, BookingResponseRequest } from '../../../services/bookingService';
import { Ionicons } from '@expo/vector-icons';
import TherapistBottomTabBar from '../../../components/TherapistBottomTabBar';
import TherapistSidebarMenu from '../../../components/TherapistSidebarMenu';

interface PendingRequest {
    id: string;
    customer_id: string;
    therapist_id: string;
    status: string;
    customer_name: string;
    services: string;
    timeslot_from: string;
    timeslot_to: string;
    latitude: string;
    longitude: string;
    distance: string;
    created_at: string;
}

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


    const [pendingRequests, setPendingRequests] = useState<any[]>([]);
    const [loadingRequests, setLoadingRequests] = useState(false);

    const fetchPendingRequests = async () => {
        setLoadingRequests(true);
        try {
            const response = await getPendingRequests();
            if (response.success && response.data) {
                setPendingRequests(response.data);
            } else {
                console.error('Failed to fetch pending requests:', response.error);
            }
        } catch (error) {
            console.error('Error fetching pending requests:', error);
        } finally {
            setLoadingRequests(false);
        }
    }; const fetchProfile = async () => {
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
    }; useEffect(() => {
        fetchProfile();
        fetchPendingRequests();

        if (params.showCongrats === 'true') {
            Alert.alert(
                'Application Submitted!',
                'Your application is under review. We will notify you once it\'s approved.',
                [{ text: 'OK' }]
            );
        }


        const interval = setInterval(fetchPendingRequests, 30000);

        return () => clearInterval(interval);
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
                        {profile?.pictures?.profile_picture ? (
                            <Image
                                source={{ uri: profile.pictures.profile_picture }}
                                className="w-16 h-16 rounded-full border-2 border-primary"
                            />
                        ) : (
                            <View className="w-16 h-16 rounded-full border-2 border-primary bg-primary items-center justify-center">
                                <Text className="text-white text-2xl font-bold">
                                    {profile?.user?.name ? profile.user.name.charAt(0).toUpperCase() : ''}
                                </Text>
                            </View>
                        )}
                        <View className="ml-4 flex-1">
                            <Text className="text-lg font-bold mb-1">{profile?.user?.name}</Text>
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

                {loadingRequests ? (
                    <View className="p-4">
                        <ActivityIndicator color="#9E39BF" />
                    </View>
                ) : pendingRequests.length === 0 ? (
                    <View className="p-4 items-center">
                        <Text className="text-gray-500">No pending requests</Text>
                    </View>
                ) : (
                    pendingRequests.map((request: PendingRequest) => {
                        const services: Record<string, number> = JSON.parse(request.services.replace(/'/g, '"'));
                        const totalAmount: number = Object.values(services).reduce((sum, price) => sum + (typeof price === 'number' ? price : 0), 0);

                        return (
                            <View key={request.id} className="mx-4 mb-4 bg-white rounded-lg border border-gray-200 p-4">
                                <View className="flex-row items-center mb-3">
                                    <View className="w-10 h-10 rounded-full bg-primary items-center justify-center">
                                        <Text className="text-white font-bold">
                                            {request.customer_name.charAt(0)}
                                        </Text>
                                    </View>
                                    <View className="ml-3">
                                        <Text className="font-semibold">{request.customer_name}</Text>
                                        <View className="flex-row items-center">
                                            <Text className="text-gray-500 text-sm">
                                                {new Date(request.timeslot_from).toLocaleString()}
                                            </Text>
                                            <Text className="text-primary text-sm ml-2">
                                                {parseFloat(request.distance).toFixed(1)}km
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                <Text className="text-gray-600 mb-2">Services</Text>
                                <View className="flex-row flex-wrap">
                                    {Object.entries(services).map(([name, price], index) => (
                                        <View key={index} className="bg-gray-100 rounded-lg px-3 py-1 mr-2 mb-2">
                                            <Text className="text-gray-700">{name} - ฿{price}</Text>
                                        </View>
                                    ))}
                                </View>

                                <View className="flex-row justify-between items-center mt-4">
                                    <Text className="text-lg font-bold text-primary">THB {totalAmount.toFixed(2)}</Text>
                                    <View className="flex-row items-center">
                                        <Text className="text-gray-500 mr-2">Created</Text>
                                        <Text className="text-primary">
                                            {new Date(request.created_at).toLocaleTimeString()}
                                        </Text>
                                    </View>
                                </View>
                                <View className="flex-row justify-between gap-2 mt-4">
                                    <TouchableOpacity
                                        className="flex-1 bg-red-500 rounded-lg py-3"
                                        onPress={() => Alert.alert('Reject Request',
                                            'Are you sure you want to reject this booking request?',
                                            [
                                                { text: 'Cancel', style: 'cancel' },
                                                {
                                                    text: 'Reject',
                                                    style: 'destructive',
                                                    onPress: async () => {
                                                        setLoadingRequests(true);                                                        try {                                                            console.log('Customer ID:', request.customer_id);
                                                            const response = await respondToBookingRequest({
                                                                customer_id: parseInt(request.customer_id, 10),
                                                                action: 'reject',
                                                                timeslot_from: request.timeslot_from,
                                                                timeslot_to: request.timeslot_to,
                                                                services: JSON.parse(request.services.replace(/'/g, '"')),
                                                                latitude: parseFloat(request.latitude),
                                                                longitude: parseFloat(request.longitude),
                                                                distance: parseFloat(request.distance)
                                                            });
                                                            if (response.success) {
                                                                Alert.alert('Success', 'Booking request rejected');
                                                                await fetchPendingRequests();
                                                            } else {
                                                                Alert.alert('Error', 'Failed to reject the booking request');
                                                            }
                                                        } catch (error) {
                                                            console.error('Error rejecting request:', error);
                                                            Alert.alert('Error', 'Failed to reject the booking request');
                                                        } finally {
                                                            setLoadingRequests(false);
                                                        }
                                                    }
                                                }
                                            ]
                                        )}
                                    >
                                        <Text className="text-white text-center font-semibold">Reject Request</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        className="flex-1 bg-primary rounded-lg py-3"
                                        onPress={() => Alert.alert('Accept Request',
                                            'Are you sure you want to accept this booking request?',
                                            [
                                                { text: 'Cancel', style: 'cancel' },
                                                {
                                                    text: 'Accept',
                                                    onPress: async () => {
                                                        setLoadingRequests(true);                                                        try {                                                            console.log('Customer ID:', request.customer_id);
                                                            const response = await respondToBookingRequest({
                                                                customer_id: parseInt(request.customer_id, 10),
                                                                action: 'accept',
                                                                timeslot_from: request.timeslot_from,
                                                                timeslot_to: request.timeslot_to,
                                                                services: JSON.parse(request.services.replace(/'/g, '"')),
                                                                latitude: parseFloat(request.latitude),
                                                                longitude: parseFloat(request.longitude),
                                                                distance: parseFloat(request.distance)
                                                            });
                                                            if (response.success) {
                                                                Alert.alert('Success', 'Booking request accepted');
                                                                await fetchPendingRequests();
                                                            } else {
                                                                Alert.alert('Error', 'Failed to accept the booking request');
                                                            }
                                                        } catch (error) {
                                                            console.error('Error accepting request:', error);
                                                            Alert.alert('Error', 'Failed to accept the booking request');
                                                        } finally {
                                                            setLoadingRequests(false);
                                                        }
                                                    }
                                                }
                                            ]
                                        )}
                                    >
                                        <Text className="text-white text-center font-semibold">Accept Request</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        );
                    })
                )}
            </ScrollView>
            <TherapistBottomTabBar />
            <TherapistSidebarMenu
                isVisible={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                profile={{
                    name: profile?.user?.name || '',
                    profilePicture: profile?.pictures?.profile_picture || ''
                }}
            />
        </View>
    );
};

export default TherapistHome;