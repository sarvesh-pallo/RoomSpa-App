import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { getTherapistProfileData } from '../../../services/therapistService';

interface UserProfile {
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
    };
    pictures: {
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
}

const TherapistProfile = () => {
    const router = useRouter();
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

    const reviews = [
        {
            id: 1,
            name: 'Nana Haley',
            rating: 5,
            comment: 'ok ok ok',
            timeAgo: '1 days ago',
            initial: 'N'
        },
        {
            id: 2,
            name: 'Alex Wall',
            rating: 5,
            comment: 'Good service',
            timeAgo: '1 days ago',
            initial: 'A'
        }
    ];

    const stats = [
        { value: '5.0', label: 'Ratings' },
        { value: '60%', label: 'Satisfy' },
        { value: '8%', label: 'Cancel' }
    ];

    const fetchUserProfile = async () => {
        try {
            const response = await getTherapistProfileData();
            if (response.success && response.data) {
                console.log('Therapist Profile Data:', JSON.stringify(response.data, null, 2));
                setUserProfile(response.data);
            } else {
                console.error('Failed to fetch profile:', response.error);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        }
    };

    useEffect(() => {
        fetchUserProfile();
    }, []);

    useFocusEffect(
        React.useCallback(() => {
            fetchUserProfile();
        }, [])
    );

    const renderStars = (rating: number) => {
        return [...Array(5)].map((_, index) => (
            <Ionicons 
                key={index}
                name="star"
                size={16}
                color="#FFD700"
            />
        ));
    };

    return (
        <ScrollView className="flex-1 bg-white">

            <View className="bg-primary pb-8 pt-12">
                <View className="px-4 flex-row items-center justify-between">                
                    <TouchableOpacity onPress={() => router.push('/(home)/(therapist)/therapist_home')}>
                        <Ionicons name="close" size={24} color="white" />
                    </TouchableOpacity>
                    <Text className="text-white text-lg font-medium">Profile</Text>
                    <TouchableOpacity onPress={() => router.push('/(home)/(therapist)/edit_profile')}>
                        <Ionicons name="create-outline" size={24} color="white" />
                    </TouchableOpacity>
                </View>

                <View className="items-center mt-4">                    
                    <Image
                        source={userProfile?.pictures?.profile_picture ? 
                            { uri: userProfile.pictures.profile_picture } : 
                            require('../../../assets/images/therapist/profile-img.png')
                        }
                        className="w-24 h-24 rounded-full border-2 border-white"
                    />
                    <Text className="text-white text-xl font-semibold mt-2">{userProfile?.user?.name || ''}</Text>
                    {userProfile?.address?.address && (
                        <Text className="text-white text-sm mt-1">{userProfile.address.address}</Text>
                    )}
                </View>
            </View>

            <View className="flex-row justify-around py-6 bg-white">
                {stats.map((stat, index) => (
                    <View key={index} className="items-center">
                        <Text className="text-2xl font-bold">{stat.value}</Text>
                        <Text className="text-gray-500">{stat.label}</Text>
                    </View>
                ))}
            </View>

            <View className="mt-6 px-4">
                <View className="flex-row justify-between items-center mb-4">
                    <Text className="text-lg font-semibold">Review</Text>
                    <TouchableOpacity>
                        <Text className="text-primary">See all</Text>
                    </TouchableOpacity>
                </View>

                {reviews.map((review) => (
                    <View key={review.id} className="mb-4 bg-white rounded-lg p-4 border border-gray-100">
                        <View className="flex-row items-center">
                            <View className="w-10 h-10 rounded-full bg-blue-500 items-center justify-center">
                                <Text className="text-white font-medium">{review.initial}</Text>
                            </View>
                            <View className="ml-3">
                                <Text className="font-semibold">{review.name}</Text>
                                <View className="flex-row items-center">
                                    <View className="flex-row">
                                        {renderStars(review.rating)}
                                    </View>
                                    <Text className="text-gray-500 text-xs ml-2">{review.timeAgo}</Text>
                                </View>
                            </View>
                        </View>
                        <Text className="text-gray-600 mt-2">{review.comment}</Text>
                    </View>
                ))}
            </View>

            <View className="mt-6 px-4 mb-8">
                <Text className="text-lg font-semibold mb-4">Achievements</Text>
                <View className="bg-[#E8FFF5] p-4 rounded-lg flex-row items-center">
                    <Image
                        source={require('../../../assets/images/therapist/profile-img.png')}
                        className="w-12 h-12"
                    />
                    <Text className="ml-3 text-gray-800 font-medium">Friendly Therapist</Text>
                </View>
            </View>
        </ScrollView>
    );
};

export default TherapistProfile;
