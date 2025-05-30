import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, Modal, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/authContext';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { API_BASE_URL } from '@env';
import { getAuthToken } from '../../services/storageService';
import { apiRequestWithRefresh } from '../../services/apiClient';
import { registerForPushNotifications, registerFCMToken } from '../../services/notificationService';

interface LocationData {
    latitude: number;
    longitude: number;
    address: string;
}

const CustomerOnboarding = () => {
    const router = useRouter();
    const { userData, setUserData, selectedCountry, setOnboardingDone, setSelectedCountry, logout } = useAuth();

    const formatCountryCode = (code: string): string => {
        if (!code) return '';
        return code.startsWith('+') ? code : `+${code}`;
    };
    useEffect(() => {
        const apiData = userData as any;
        const user = apiData.user || userData;


        const phoneNumber = user.phone_number || user.phone || '';
        const countryCode = String(user.country_code || apiData.country_code || '');
        const formattedCode = formatCountryCode(countryCode);

        setSelectedCountry({
            name: '',
            flag: '',
            callingCode: formattedCode || '+91'
        });
    }, []);    
    const capitalizeFirstLetter = (string: string): string => {
        if (!string) return '';
        return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
    };

    const getUserData = () => {
        const apiData = userData as any;

        const user = apiData.user || userData;
        const pictures = apiData.pictures || {};
        const address = apiData.address || user.address || {};
        

        const genderValue = user.gender ? capitalizeFirstLetter(user.gender) : '';

        return {
            name: user.name || '',
            email: user.email || '',
            phone_number: user.phone_number || user.phone || '',
            country_code: user.country_code || apiData.country_code || null,
            number: user.number || apiData.number || null,
            gender: genderValue,
            profileImage: pictures.profile_picture || user.profileImage || null,
            address: Array.isArray(address) && address.length > 0 ? address[0] : address
        };
    };

    const userInfo = getUserData();
    const [profileImage, setProfileImage] = useState<string | null>(userInfo.profileImage);
    const [formData, setFormData] = useState({
        fullName: userInfo.name,
        phoneNumber: userInfo.number ? String(userInfo.number) :
            (userInfo.phone_number && userInfo.phone_number.includes('+')) ?
                userInfo.phone_number.slice(-10) : userInfo.phone_number || '',
        email: userInfo.email,
        gender: userInfo.gender,
    });

    const [locationData, setLocationData] = useState<LocationData>({
        latitude: userInfo.address?.latitude ? parseFloat(userInfo.address.latitude) : 0,
        longitude: userInfo.address?.longitude ? parseFloat(userInfo.address.longitude) : 0,
        address: userInfo.address?.address || ''
    });


    useEffect(() => {
        const checkExistingData = async () => {

            const apiData = userData as any;
            if (apiData.is_onboarding_required === false) {
                await setOnboardingDone(true);
                router.replace('/(home)/home');
                return;
            } const hasAddress = (
                (Array.isArray(apiData.address) && apiData.address.length > 0 && apiData.address[0].address) ||
                (userData?.address && typeof userData.address === 'object' && 'address' in userData.address) ||
                (apiData.address && typeof apiData.address === 'object' && 'address' in apiData.address)
            );

            const hasGender = apiData.user?.gender || userData?.gender;
            if (hasAddress && hasGender) {
                await setOnboardingDone(true);
                router.replace('/(home)/home');
            }
        };

        checkExistingData();
    }, []);

    const [loading, setLoading] = useState(false);
    const [locationLoading, setLocationLoading] = useState(false);
    const [locationPermissionDenied, setLocationPermissionDenied] = useState(false);

    const [showImagePickerOptions, setShowImagePickerOptions] = useState(false);
    const [showGenderModal, setShowGenderModal] = useState(false);
    const [showLocationModal, setShowLocationModal] = useState(false);

    const [errors, setErrors] = useState({
        fullName: '',
        address: '',
        gender: ''
    });

    const genderOptions = ['Male', 'Female', 'Other', 'Prefer not to say'];

    const getCurrentLocation = async () => {
        setLocationLoading(true);

        try {
            let { status } = await Location.requestForegroundPermissionsAsync();

            if (status !== 'granted') {
                console.log('Location permission denied');
                setLocationPermissionDenied(true);
                Alert.alert(
                    'Permission Required',
                    'Please allow location access to set your address.',
                    [
                        { text: 'OK', onPress: () => setShowLocationModal(false) }
                    ]
                );
                setLocationLoading(false);
                return;
            }
            const currentLocation = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced
            });
            const reverseGeocode = await Location.reverseGeocodeAsync({
                latitude: currentLocation.coords.latitude,
                longitude: currentLocation.coords.longitude
            });

            if (reverseGeocode.length > 0) {
                const location = reverseGeocode[0];
                const addressParts = [
                    location.name,
                    location.street,
                    location.district,
                    location.city,
                    location.region,
                    location.postalCode,
                    location.country
                ].filter(Boolean);

                const formattedAddress = addressParts.join(', ');
                setLocationData({
                    latitude: currentLocation.coords.latitude,
                    longitude: currentLocation.coords.longitude,
                    address: formattedAddress
                });

            }
        } catch (error) {
            console.error('Error getting location:', error);
            Alert.alert(
                'Location Error',
                'There was a problem getting your location. Please check your settings and try again.'
            );
        } finally {
            setLocationLoading(false);
            setShowLocationModal(false);
        }
    }; const saveAddress = async () => {
        if (!locationData.latitude || !locationData.longitude || !locationData.address) {
            Alert.alert('Location Required', 'Please set your location before saving.');
            return false;
        }

        try {
            const formattedLatitude = parseFloat(locationData.latitude.toFixed(6));
            const formattedLongitude = parseFloat(locationData.longitude.toFixed(6));
            const addressData = {
                name: 'Home',
                address: locationData.address,
                latitude: formattedLatitude.toString(),
                longitude: formattedLongitude.toString(),
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            }; const token = await getAuthToken();
            const response = await apiRequestWithRefresh(
                `${API_BASE_URL}/customer/address/`,
                'POST',
                addressData,
                token || undefined
            );

            if (!response.success) {
                Alert.alert('Error', response.message || 'Failed to save address');
                return false;
            }
            return true;
        } catch (error) {
            console.error('Failed to save address:', error);
            Alert.alert('Error', 'Failed to save address. Please try again.');
            return false;
        }
    }; const updateUserProfile = async () => {
        try {
            const countryCode = parseInt(selectedCountry.callingCode.replace('+', ''));
            const phoneNumber = parseInt(formData.phoneNumber);            const updatedData = {
                name: formData.fullName,
                email: formData.email, phone: formData.phoneNumber.startsWith('+')
                    ? formData.phoneNumber
                    : `${selectedCountry.callingCode}${formData.phoneNumber}`,
                country_code: countryCode,
                number: phoneNumber,
                gender: formData.gender.toLowerCase(),
            };const token = await getAuthToken();
            const response = await apiRequestWithRefresh(
                `${API_BASE_URL}/update-profile/`,
                'PUT',
                updatedData,
                token || undefined
            );
            if (!response.success) {
                Alert.alert('Error', response.message || 'Failed to update profile');
                return false;
            } setUserData({
                ...userData,
                ...updatedData,
                profileImage: profileImage
            });

            return true;
        } catch (error) {
            console.error('Failed to update profile:', error);
            Alert.alert('Error', 'Failed to update profile. Please try again.');
            return false;
        }
    };

    const handlePickFromLibrary = async () => {
        try {
            setShowImagePickerOptions(false);
            setLoading(true);

            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert(
                    'Permission Required',
                    'Please allow access to your photos to set a profile picture.',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Open Settings', onPress: () => openSettings() }
                    ]
                );
                setLoading(false);
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.6, 
                base64: false,
                exif: false, 
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                processSelectedImage(result.assets[0].uri);
            }
        } catch (error) {
            console.error('Error picking image from library:', error);
            Alert.alert('Error', 'There was an error selecting the image from your library. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleTakePicture = async () => {
        try {
            setShowImagePickerOptions(false);
            setLoading(true);

            const { status } = await ImagePicker.requestCameraPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert(
                    'Permission Required',
                    'Please allow access to your camera to take a profile picture.',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Open Settings', onPress: () => openSettings() }
                    ]
                );
                setLoading(false);
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.6, 
                base64: false,
                exif: false, 
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                processSelectedImage(result.assets[0].uri);
            }
        } catch (error) {
            console.error('Error taking picture:', error);
            Alert.alert('Error', 'There was an error taking a picture. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const processSelectedImage = async (imageUri: string) => {
        try {
            setLoading(true);
            setProfileImage(imageUri);
            
            const { uploadProfilePicture } = await import('../../services/imageUploadService');
            const uploadResult = await uploadProfilePicture(imageUri);
            
            if (uploadResult.success && uploadResult.data) {
                console.log('Profile picture uploaded successfully', uploadResult.data);
                
                const profilePictureUrl = uploadResult.data.profile_picture || uploadResult.data.url;
                
                if (profilePictureUrl) {
                    setUserData({
                        ...userData,
                        profileImage: profilePictureUrl
                    });
                    
                    setProfileImage(imageUri);
                    console.log('Profile picture updated in user data:', profilePictureUrl);
                } else {
                    console.error('No profile picture URL in response', uploadResult.data);
                    Alert.alert('Warning', 'Profile picture uploaded but URL not received.');
                    
                    setUserData({
                        ...userData,
                        profileImage: imageUri
                    });
                }
            } else {
                console.error('Failed to upload profile picture:', uploadResult.error);
                let errorMessage = uploadResult.error || 'Could not upload the profile picture.';
                

                if (errorMessage.toLowerCase().includes('file size')) {
                    errorMessage = 'The selected image is too large. Please choose a smaller image or take a new photo.';
                }
                
                Alert.alert('Upload Failed', errorMessage);
            }
        } catch (error) {
            console.error('Error processing image:', error);
            Alert.alert('Error', 'There was an error processing the image. Please try again.');
            
            setUserData({
                ...userData,
                profileImage: imageUri
            });
        } finally {
            setLoading(false);
        }
    };

    const openSettings = () => {
        Alert.alert(
            'Open Settings',
            'Please go to your device settings and enable permissions for the app.',
            [{ text: 'OK', onPress: () => console.log('OK Pressed') }]
        );
    };

    const handleProfileImagePick = () => {
        setShowImagePickerOptions(true);
    };

    const validateForm = () => {
        let isValid = true;
        const newErrors = { ...errors };

        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Full name is required';
            isValid = false;
        } else {
            newErrors.fullName = '';
        }

        if (!locationData.address) {
            newErrors.address = 'Address is required';
            isValid = false;
        } else {
            newErrors.address = '';
        }

        if (!formData.gender) {
            newErrors.gender = 'Gender is required';
            isValid = false;
        } else {
            newErrors.gender = '';
        }

        setErrors(newErrors);
        return isValid;
    };
    const handleSave = async () => {
        if (validateForm()) {
            setLoading(true);
            try {
                const requestTimestamp = new Date().toISOString();
                const addressSaved = await saveAddress();

                if (!addressSaved) {
                    setLoading(false);
                    return;
                }
                await new Promise(resolve => setTimeout(resolve, 500));
                const profileUpdated = await updateUserProfile();                if (!profileUpdated) {
                    setLoading(false);
                    return;
                }
                
                // Register FCM token for push notifications
                try {
                    const fcmToken = await registerForPushNotifications();
                    if (fcmToken) {
                        console.log('Registering FCM token:', fcmToken);
                        await registerFCMToken(fcmToken);
                    }
                } catch (error) {
                    console.error('Error registering FCM token:', error);
                    // Continue with onboarding even if FCM registration fails
                }
                
                await setOnboardingDone(true);
                await new Promise(resolve => setTimeout(resolve, 100));
                router.replace({
                    pathname: '/(home)/home',
                    params: { showCongrats: 'true', timestamp: requestTimestamp }
                });
            } catch (error) {
                console.error('Error saving user data:', error);
                Alert.alert('Error', 'Failed to save profile information. Please try again.');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleBackPress = () => {
        Alert.alert(
            "Exit Onboarding",
            "Do you want to log out? You will need to sign in again to complete your profile setup.",
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                {
                    text: "Log Out",
                    onPress: handleLogout,
                    style: "destructive"
                }
            ]
        );
    };    const handleLogout = async () => {
        try {
            setLoading(true);
            await logout();
            router.replace('/(auth)/signup_selection');
        } catch (error) {
            console.error('Logout error:', error);
            router.replace('/(auth)/signup_selection');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView className="flex-1 bg-white px-4">
            <TouchableOpacity
                onPress={handleBackPress}
                className="flex-row items-center gap-1 mt-12"
            >
                <Ionicons name="chevron-back" size={18} color="black" />
                <Text className="text-base font-semibold">Back</Text>
            </TouchableOpacity>

            <Text className="text-2xl font-bold mt-6 text-center">Profile</Text>

            <View className="items-center mt-10 mb-8">
                <View className="relative">
                    {profileImage ? (
                        <Image
                            source={{ uri: profileImage }}
                            className="w-28 h-28 rounded-full"
                            onError={() => {
                                console.error('Image failed to load');
                                setProfileImage(null);
                                Alert.alert('Error', 'The image couldn\'t be loaded. Please try again.');
                            }}
                        />
                    ) : (
                        <View className="w-28 h-28 bg-gray-200 rounded-full items-center justify-center">
                            <Ionicons name="person" size={40} color="#9CA3AF" />
                        </View>
                    )}
                    <TouchableOpacity
                        onPress={handleProfileImagePick}
                        className="absolute bottom-0 right-0 bg-primary w-10 h-10 rounded-full items-center justify-center"
                    >
                        <Ionicons name="camera" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </View>

            <View className="flex flex-col gap-5">
                <View>
                    <TextInput
                        placeholder="Full Name"
                        value={formData.fullName}
                        onChangeText={(text) => setFormData({ ...formData, fullName: text })}
                        className={`border ${errors.fullName ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50`}
                        placeholderTextColor="#9CA3AF"
                    />
                    {errors.fullName ? <Text className="text-red-500 text-sm mt-1">{errors.fullName}</Text> : null}
                </View>
                <View>
                    <View className="flex-row items-center border border-gray-200 bg-gray-50 rounded-lg">
                        <View className="flex-row items-center flex-1">
                            <Text className="pl-4 text-gray-700 text-base">{selectedCountry.callingCode}</Text>
                            <Text className="flex-1 p-4 text-gray-700">
                                {formData.phoneNumber}
                            </Text>
                        </View>
                    </View>
                </View>

                <TextInput
                    placeholder="Email"
                    value={formData.email}
                    editable={false}
                    className="border border-gray-200 rounded-lg p-4 bg-gray-50 text-gray-500"
                />

                <View>
                    <TouchableOpacity
                        className={`border ${errors.address ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50`}
                        onPress={() => setShowLocationModal(true)}
                    >
                        <View className="flex-row justify-between items-center">
                            <View className="flex-1">
                                {locationData.address ? (
                                    <Text className="text-black" numberOfLines={1} ellipsizeMode="tail">
                                        {locationData.address}
                                    </Text>
                                ) : (
                                    <Text className="text-gray-400">Set Your Location</Text>
                                )}
                            </View>
                            <Ionicons name="location" size={20} color="#9E39BF" />
                        </View>
                    </TouchableOpacity>
                    {errors.address ? <Text className="text-red-500 text-sm mt-1">{errors.address}</Text> : null}
                </View>

                <View>
                    <TouchableOpacity
                        className={`border ${errors.gender ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50 flex-row justify-between items-center`}
                        onPress={() => setShowGenderModal(true)}
                    >
                        <Text className={formData.gender ? "text-black" : "text-gray-400"}>
                            {formData.gender || "Gender"}
                        </Text>
                        <Ionicons name="chevron-down" size={16} color="gray" />
                    </TouchableOpacity>
                    {errors.gender ? <Text className="text-red-500 text-sm mt-1">{errors.gender}</Text> : null}
                </View>
            </View>

            <View className="flex-row justify-between mt-10 mb-10">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="flex-1 border border-gray-300 rounded-lg py-4 mr-2"
                >
                    <Text className="text-gray-700 text-center text-lg font-medium">
                        Cancel
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={handleSave}
                    className="flex-1 bg-primary rounded-lg py-4 ml-2"
                >
                    <Text className="text-white text-center text-lg font-medium">
                        Save
                    </Text>
                </TouchableOpacity>
            </View>


            <Modal
                visible={showImagePickerOptions}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowImagePickerOptions(false)}
            >
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-2xl p-4">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-lg font-semibold">Upload Profile Photo</Text>
                            <TouchableOpacity onPress={() => setShowImagePickerOptions(false)}>
                                <Ionicons name="close" size={24} color="black" />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            className="py-3 border-b border-gray-100 flex-row items-center"
                            onPress={handleTakePicture}
                        >
                            <Ionicons name="camera" size={24} color="#9E39BF" style={{ marginRight: 12 }} />
                            <Text className="text-base">Take a photo</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            className="py-3 border-b border-gray-100 flex-row items-center"
                            onPress={handlePickFromLibrary}
                        >
                            <Ionicons name="image" size={24} color="#9E39BF" style={{ marginRight: 12 }} />
                            <Text className="text-base">Choose from gallery</Text>
                        </TouchableOpacity>

                        {profileImage && (
                            <TouchableOpacity
                                className="py-3 flex-row items-center"
                                onPress={() => {
                                    setProfileImage(null);
                                    setUserData({
                                        ...userData,
                                        profileImage: null
                                    });
                                    setShowImagePickerOptions(false);
                                }}
                            >
                                <Ionicons name="trash" size={24} color="red" style={{ marginRight: 12 }} />
                                <Text className="text-base text-red-500">Remove current photo</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </Modal>


            <Modal
                visible={showLocationModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowLocationModal(false)}
            >
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-2xl p-4">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-lg font-semibold">Set Your Location</Text>
                            <TouchableOpacity onPress={() => setShowLocationModal(false)}>
                                <Ionicons name="close" size={24} color="black" />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            className="py-4 border-b border-gray-100 flex-row items-center"
                            onPress={getCurrentLocation}
                            disabled={locationLoading}
                        >
                            <View className="flex-row items-center flex-1">
                                <Ionicons name="location" size={24} color="#9E39BF" style={{ marginRight: 12 }} />
                                <Text className="text-base">Use current location</Text>
                            </View>
                            {locationLoading && <ActivityIndicator size="small" color="#9E39BF" />}
                        </TouchableOpacity>

                        {locationPermissionDenied && (
                            <Text className="mt-4 text-red-500 text-sm">
                                Location permission denied. Please enable location in your device settings to use this feature.
                            </Text>
                        )}

                        {locationData.address ? (
                            <View className="mt-4">
                                <Text className="text-sm text-gray-500">Current location:</Text>
                                <Text className="mt-1">{locationData.address}</Text>
                            </View>
                        ) : null}
                    </View>
                </View>
            </Modal>


            <Modal
                visible={showGenderModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowGenderModal(false)}
            >
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-2xl p-4 max-h-[60%]">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-lg font-semibold">Select Gender</Text>
                            <TouchableOpacity onPress={() => setShowGenderModal(false)}>
                                <Ionicons name="close" size={24} color="black" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView>
                            {genderOptions.map((gender, index) => (                                <TouchableOpacity
                                    key={`${gender}-${index}`}
                                    onPress={() => {
                                        setFormData({ ...formData, gender });  
                                        setShowGenderModal(false);
                                    }}
                                    className="py-3 border-b border-gray-100"
                                >
                                    <Text className="text-base">{gender}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </View>
            </Modal>


            {loading && (
                <View className="absolute inset-0 flex items-center justify-center bg-black/30 z-50">
                    <View className="bg-white p-4 rounded-lg">
                        <ActivityIndicator size="large" color="#9E39BF" />
                        <Text className="text-center mt-2">Processing...</Text>
                    </View>
                </View>
            )}
        </ScrollView>
    );
};

export default CustomerOnboarding;