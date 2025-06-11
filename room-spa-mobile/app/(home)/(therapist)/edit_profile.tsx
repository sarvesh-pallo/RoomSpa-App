import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator, Image, Linking, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { uploadTherapistPictures } from '../../../services/imageUploadService';
import { updateTherapistLocation, getBankDetails, updateBankDetails, updateTherapistServices, getTherapistServices, getTherapistPictures } from '../../../services/therapistService';
import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { apiRequestWithRefresh } from '../../../services/apiClient';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('TherapistEditProfile API_BASE_URL:', API_BASE_URL);

interface PictureState {
    profile_picture?: string;
    more_pictures: string[];
    certificate?: string;
    national_id?: string;
}

interface AddressState {
    address: string;
    service_radius: string;
    latitude: string;
    longitude: string;
}

interface BankDetails {
    bank_name: string;
    account_number: string;
    swift_code: string;
    id?: number;
}

interface Service {
    id: string;
    name: string;
    selected: boolean;
    price?: number;
}

const EditTherapistProfile = () => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isDetectingLocation, setIsDetectingLocation] = useState(false);
    const [pictures, setPictures] = useState<PictureState>({
        profile_picture: undefined,
        more_pictures: ['', '', '', ''],
        certificate: undefined,
        national_id: undefined
    });
    const [bankDetails, setBankDetails] = useState<BankDetails>({
        bank_name: '',
        account_number: '',
        swift_code: ''
    });
    const [location, setLocation] = useState<AddressState>({
        address: '',
        service_radius: '',
        latitude: '',
        longitude: ''
    });

    const [services, setServices] = useState<Service[]>([
        { id: 'foot', name: 'Foot', selected: false, price: 0 },
        { id: 'thai', name: 'Thai', selected: false, price: 0 },
        { id: 'oil', name: 'Oil', selected: false, price: 0 },
        { id: 'aroma', name: 'Aroma', selected: false, price: 0 },
        { id: '4_hands_oil', name: '4 hands oil', selected: false, price: 0 },
        { id: 'pedicure', name: 'Pedicure/manicure', selected: false, price: 0 },
        { id: 'nails', name: 'Nails', selected: false, price: 0 },
        { id: 'hairfan', name: 'Hair fan', selected: false, price: 0 }
    ]);

    const [showImagePickerOptions, setShowImagePickerOptions] = useState(false);
    const [selectedImageType, setSelectedImageType] = useState<'profile' | 'more' | 'certificate' | 'national_id' | null>(null);
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

    const handleImagePick = (type: 'profile' | 'more' | 'certificate' | 'national_id', index?: number) => {
        setSelectedImageType(type);
        setSelectedIndex(index ?? null);
        setShowImagePickerOptions(true);
    };

    const pickFromLibrary = async () => {
        try {
            setShowImagePickerOptions(false);
            setIsLoading(true);

            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert(
                    'Permission Required',
                    'Please allow access to your photos to set a picture.',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Open Settings', onPress: () => Linking.openSettings() }
                    ]
                );
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.6,
            });

            if (!result.canceled && result.assets[0].uri) {
                if (selectedImageType === 'profile') {
                    setPictures(prev => ({ ...prev, profile_picture: result.assets[0].uri }));
                } else if (selectedImageType === 'more' && selectedIndex !== null) {
                    const newPictures = [...pictures.more_pictures];
                    newPictures[selectedIndex] = result.assets[0].uri;
                    setPictures(prev => ({ ...prev, more_pictures: newPictures }));
                } else if (selectedImageType === 'certificate') {
                    setPictures(prev => ({ ...prev, certificate: result.assets[0].uri }));
                } else if (selectedImageType === 'national_id') {
                    setPictures(prev => ({ ...prev, national_id: result.assets[0].uri }));
                }
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to pick image');
        } finally {
            setIsLoading(false);
        }
    };

    const takePhoto = async () => {
        try {
            setShowImagePickerOptions(false);
            setIsLoading(true);

            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert(
                    'Permission Required',
                    'Please allow access to your camera to take a picture.',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Open Settings', onPress: () => Linking.openSettings() }
                    ]
                );
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.6,
            });

            if (!result.canceled && result.assets[0].uri) {
                if (selectedImageType === 'profile') {
                    setPictures(prev => ({ ...prev, profile_picture: result.assets[0].uri }));
                } else if (selectedImageType === 'more' && selectedIndex !== null) {
                    const newPictures = [...pictures.more_pictures];
                    newPictures[selectedIndex] = result.assets[0].uri;
                    setPictures(prev => ({ ...prev, more_pictures: newPictures }));
                } else if (selectedImageType === 'certificate') {
                    setPictures(prev => ({ ...prev, certificate: result.assets[0].uri }));
                } else if (selectedImageType === 'national_id') {
                    setPictures(prev => ({ ...prev, national_id: result.assets[0].uri }));
                }
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to take picture');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchLocation = async () => {
        try {
            const response = await apiRequestWithRefresh(
                `${API_BASE_URL}/therapist/location/`,
                'GET'
            );
            if (response.success && response.data) {
                const locationData = response.data;
                setLocation({
                    address: locationData.address || '',
                    service_radius: locationData.service_radius || '5.00',
                    latitude: locationData.latitude || '',
                    longitude: locationData.longitude || ''
                });
            }
        } catch (error) {
            console.error('Error fetching location:', error);
            Alert.alert('Error', 'Failed to load location data');
        }
    };

    const fetchBankDetails = async () => {
        try {
            const response = await getBankDetails();
            if (response.success && response.data && response.data.length > 0) {
                const details = response.data[0];
                setBankDetails(details);
            }
        } catch (error) {
            console.error('Error fetching bank details:', error);
        }
    };

    const fetchProfile = async () => {
        try {

            const response = await apiRequestWithRefresh(
                `${API_BASE_URL}/user-profile/`,
                'GET'
            );


            const picturesResponse = await getTherapistPictures();
            const pictures = picturesResponse.success ? picturesResponse.data : null;

            if (response.success && response.data) {
                console.log('Therapist Profile Data:', JSON.stringify(response.data, null, 2));
                console.log('Pictures Data:', pictures || {});


                setPictures({
                    profile_picture: pictures?.profile_picture || undefined,
                    more_pictures: pictures?.more_pictures
                        ? [...pictures.more_pictures, ...Array(4 - pictures.more_pictures.length).fill('')]
                        : Array(4).fill(''),
                    certificate: pictures?.certificate || undefined,
                    national_id: pictures?.national_id || undefined
                });


                const addressData = response.data.address;
                if (addressData) {
                    setLocation({
                        address: addressData.address || '',
                        service_radius: addressData.service_radius || '5.00',
                        latitude: addressData.latitude || '',
                        longitude: addressData.longitude || ''
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
            Alert.alert('Error', 'Failed to load profile data');
        }
    }; const fetchServices = async () => {
        try {
            const servicesResponse = await getTherapistServices();
            if (servicesResponse.success && servicesResponse.data?.services) {
                const savedServices = servicesResponse.data.services;
                console.log('Saved services:', savedServices);
                setServices(prevServices =>
                    prevServices.map(service => ({
                        ...service,
                        selected: savedServices.hasOwnProperty(service.id),
                        price: savedServices[service.id] || 0
                    }))
                );
            }
        } catch (error) {
            console.error('Error fetching services:', error);
        }
    };

    useEffect(() => {
        fetchLocation();
        fetchBankDetails();
        fetchProfile();
        fetchServices();
    }, []);

    const updateLocation = async () => {
        Alert.alert(
            "Update Location",
            "Would you like to use your current location?",
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                {
                    text: "Use Current Location",
                    onPress: async () => {
                        try {
                            setIsDetectingLocation(true);
                            const { status } = await Location.requestForegroundPermissionsAsync();

                            if (status !== 'granted') {
                                Alert.alert('Permission Denied', 'Please allow location access to update your address.', [
                                    { text: 'Cancel', style: 'cancel' },
                                    { text: 'Open Settings', onPress: () => Linking.openSettings() }
                                ]);
                                return;
                            }

                            const currentLoc = await Location.getCurrentPositionAsync({
                                accuracy: Location.Accuracy.High
                            });

                            const formattedLatitude = Number(currentLoc.coords.latitude).toFixed(6);
                            const formattedLongitude = Number(currentLoc.coords.longitude).toFixed(6);

                            const result = await Location.reverseGeocodeAsync({
                                latitude: currentLoc.coords.latitude,
                                longitude: currentLoc.coords.longitude
                            });

                            if (result && result[0]) {
                                const address = result[0];
                                const fullAddress = [
                                    address.street,
                                    address.district,
                                    address.city,
                                    address.region,
                                    address.postalCode,
                                    address.country
                                ].filter(Boolean).join(', ');

                                const locationData = {
                                    address: fullAddress,
                                    service_radius: location.service_radius || "5.00",
                                    latitude: formattedLatitude,
                                    longitude: formattedLongitude
                                };



                                const response = await apiRequestWithRefresh(
                                    `${API_BASE_URL}/therapist/location/`,
                                    'POST',
                                    locationData
                                );

                                if (response.success) {
                                    setLocation(locationData);
                                    Alert.alert('Success', 'Location updated successfully');
                                } else {
                                    Alert.alert('Error', response.error || 'Failed to update location');
                                }
                            }
                        } catch (error) {
                            console.error('Error getting location:', error);
                            Alert.alert('Error', 'Failed to get current location. Please try again.');
                        } finally {
                            setIsDetectingLocation(false);
                        }
                    }
                }
            ]
        );
    };

    const toggleService = (id: string) => {
        setServices(services.map(service =>
            service.id === id ? { ...service, selected: !service.selected } : service
        ));
    };

    const formatCoordinate = (value: string) => {
        const parsed = parseFloat(value);
        return isNaN(parsed) ? '0' : parsed.toFixed(6);
    };

    const isLocalImage = (url?: string) => url?.startsWith('file://');

    const handleSave = async () => {
        try {
            setIsLoading(true);


            const hasNewImages = isLocalImage(pictures.profile_picture) ||
                pictures.more_pictures.some(isLocalImage) ||
                isLocalImage(pictures.certificate) ||
                isLocalImage(pictures.national_id);

            if (hasNewImages) {

                const uploadData = {
                    profile_picture: isLocalImage(pictures.profile_picture) ? pictures.profile_picture : undefined,
                    more_pictures: pictures.more_pictures.filter(isLocalImage),
                    certificate: isLocalImage(pictures.certificate) ? pictures.certificate : undefined,
                    national_id: isLocalImage(pictures.national_id) ? pictures.national_id : undefined
                };

                const uploadResponse = await uploadTherapistPictures(uploadData);

                if (!uploadResponse.success) {
                    if (uploadResponse.error?.includes('file size')) {
                        Alert.alert(
                            'File Size Error',
                            'One or more images are too large. Please make sure each image is less than 5MB.'
                        );
                        setIsLoading(false);
                        return;
                    }
                    throw new Error(uploadResponse.error);
                }
            }


            if (bankDetails.bank_name && bankDetails.account_number && bankDetails.swift_code) {
                const bankResponse = await updateBankDetails(bankDetails);
                if (!bankResponse.success) {
                    throw new Error(bankResponse.error);
                }
            }


            const selectedServices = services.filter(s => s.selected);
            const servicesData = Object.fromEntries(
                selectedServices.map(s => [s.id, s.price || 0])
            );
            const servicesResponse = await updateTherapistServices(servicesData);
            if (!servicesResponse.success) {
                throw new Error(servicesResponse.error);
            }


            if (location.address && location.service_radius &&
                location.latitude && location.longitude) {
                const locationResponse = await apiRequestWithRefresh(
                    `${API_BASE_URL}/therapist/location/`,
                    'POST',
                    {
                        address: location.address,
                        service_radius: location.service_radius,
                        latitude: formatCoordinate(location.latitude),
                        longitude: formatCoordinate(location.longitude)
                    }
                );
                if (!locationResponse.success) {
                    throw new Error(locationResponse.error || 'Failed to update location');
                }
            }

            Alert.alert('Success', 'Profile updated successfully', [
                {
                    text: 'OK',
                    onPress: async () => {

                        await Promise.all([
                            fetchProfile(),
                            fetchLocation(),
                            fetchBankDetails(),
                            fetchServices()
                        ]);
                        router.push('/(home)/(therapist)/profile');
                    }
                }
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to update profile');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View className="flex-1 bg-white">
            <View className="bg-white px-4 pt-12 pb-4 flex-row items-center justify-between border-b border-gray-200">
                <TouchableOpacity onPress={() => router.push('/(home)/(therapist)/profile')}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text className="text-lg font-semibold">Edit Profile</Text>
                <TouchableOpacity
                    onPress={handleSave}
                    disabled={isLoading}
                    className="px-4 py-2 bg-primary rounded-lg"
                >
                    {isLoading ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <Text className="text-white font-medium">Save</Text>
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 px-4">
                {/* Profile Picture Section */}
                <View className="mt-6">
                    <Text className="text-lg font-semibold mb-4">Profile Picture</Text>
                    <TouchableOpacity
                        onPress={() => handleImagePick('profile')}
                        className="bg-gray-100 w-32 h-32 rounded-lg items-center justify-center mb-4"
                    >
                        {pictures.profile_picture ? (
                            <Image source={{ uri: pictures.profile_picture }} className="w-32 h-32 rounded-lg" />
                        ) : (
                            <View className="items-center">
                                <Ionicons name="camera" size={32} color="#9E39BF" />
                            </View>
                        )}
                    </TouchableOpacity>

                    <Text className="text-base text-gray-600 mb-3">More Pictures of yours</Text>
                    <View className="flex-row flex-wrap">
                        {pictures.more_pictures.map((pic: string, index: number) => (
                            <TouchableOpacity
                                key={index}
                                onPress={() => handleImagePick('more', index)}
                                className="bg-gray-100 w-[70px] h-[70px] rounded-lg items-center justify-center mr-3 mb-3"
                            >
                                {pic ? (
                                    <Image source={{ uri: pic }} className="w-[70px] h-[70px] rounded-lg" />
                                ) : (
                                    <View className="bg-primary rounded-lg px-3 py-2">
                                        <Text className="text-white text-xs">Upload</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Location Section */}
                <View className="mt-8">
                    <Text className="text-lg font-semibold mb-4">Service Location</Text>
                    <View className="space-y-4">
                        <View>
                            <Text className="text-base text-gray-600 mb-2">Current Location</Text>
                            <TouchableOpacity
                                onPress={updateLocation}
                                disabled={isDetectingLocation}
                                className="flex-row items-center bg-gray-50 rounded-lg p-3 border border-gray-200"
                            >
                                <View className="bg-primary rounded-lg px-3 py-2 mr-3">
                                    {isDetectingLocation ? (
                                        <ActivityIndicator size="small" color="#fff" />
                                    ) : (
                                        <Text className="text-white">Update</Text>
                                    )}
                                </View>
                                <Text className="text-gray-600 flex-1">{location.address || "Tap to update your location"}</Text>
                            </TouchableOpacity>
                        </View>

                        <View>
                            <Text className="text-base text-gray-600 mb-2">Service Radius (KM)</Text>
                            <TextInput
                                value={location.service_radius}
                                onChangeText={text => setLocation(prev => ({ ...prev, service_radius: text.replace(/[^0-9.]/g, '') }))}
                                className="bg-gray-50 p-4 rounded-lg border border-gray-200"
                                keyboardType="numeric"
                                placeholder="5.00"
                            />
                        </View>
                    </View>
                </View>


                <View className="mt-8">
                    <Text className="text-lg font-semibold mb-4">Document Verification</Text>
                    <View className="space-y-4">
                        <View>
                            <Text className="text-base text-gray-600 mb-2">Certificate</Text>
                            <TouchableOpacity
                                onPress={() => handleImagePick('certificate')}
                                className="flex-row items-center bg-gray-50 rounded-lg p-3 border border-gray-200"
                            >
                                {pictures.certificate ? (
                                    <View className="flex-1 flex-row items-center">
                                        <Image
                                            source={{ uri: pictures.certificate }}
                                            className="w-12 h-12 rounded mr-3"
                                        />
                                        <Text className="text-gray-600 flex-1">Certificate uploaded</Text>
                                    </View>
                                ) : (
                                    <>
                                        <View className="bg-primary rounded-lg px-3 py-2 mr-3">
                                            <Text className="text-white">Upload</Text>
                                        </View>
                                        <Text className="text-gray-400">No File Selected</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>

                        <View>
                            <Text className="text-base text-gray-600 mb-2">National ID</Text>
                            <TouchableOpacity
                                onPress={() => handleImagePick('national_id')}
                                className="flex-row items-center bg-gray-50 rounded-lg p-3 border border-gray-200"
                            >
                                {pictures.national_id ? (
                                    <View className="flex-1 flex-row items-center">
                                        <Image
                                            source={{ uri: pictures.national_id }}
                                            className="w-12 h-12 rounded mr-3"
                                        />
                                        <Text className="text-gray-600 flex-1">National ID uploaded</Text>
                                    </View>
                                ) : (
                                    <>
                                        <View className="bg-primary rounded-lg px-3 py-2 mr-3">
                                            <Text className="text-white">Upload</Text>
                                        </View>
                                        <Text className="text-gray-400">No File Selected</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>


                <View className="mt-8">
                    <Text className="text-lg font-semibold mb-4">List of Services Offered</Text>
                    <View>
                        {services.map(service => (
                            <View key={service.id} className="mb-4 border-b border-gray-100 pb-4">
                                <View className="flex-row items-center justify-between">
                                    <TouchableOpacity
                                        onPress={() => toggleService(service.id)}
                                        className="flex-row items-center"
                                    >
                                        <View className={`w-6 h-6 border rounded mr-2 ${service.selected ? 'bg-primary' : 'border-primary'
                                            } items-center justify-center`}>
                                            {service.selected && (
                                                <Ionicons name="checkmark" size={18} color="#fff" />
                                            )}
                                        </View>
                                        <Text className="text-base">{service.name}</Text>
                                    </TouchableOpacity>

                                    {service.selected && (
                                        <View className="flex-row items-center">
                                            <Text className="text-gray-500 mr-2">Price (THB):</Text>
                                            <TextInput
                                                value={service.price?.toString() || '0'}
                                                onChangeText={(text) => {
                                                    const price = parseFloat(text.replace(/[^0-9.]/g, '')) || 0;
                                                    setServices(prevServices =>
                                                        prevServices.map(s =>
                                                            s.id === service.id ? { ...s, price } : s
                                                        )
                                                    );
                                                }}
                                                keyboardType="numeric"
                                                className="border border-gray-200 rounded-md p-2 w-20 text-right"
                                            />
                                        </View>
                                    )}
                                </View>
                            </View>
                        ))}
                    </View>
                </View>


                <View className="mt-8 mb-8">
                    <Text className="text-lg font-semibold mb-4">Bank Details</Text>
                    <View className="space-y-4 gap-3">
                        <View>
                            <TextInput
                                placeholder="Bank Name"
                                value={bankDetails.bank_name}
                                onChangeText={text => setBankDetails(prev => ({ ...prev, bank_name: text }))}
                                className="bg-gray-50 p-4 rounded-lg border border-gray-200"
                            />
                        </View>
                        <View>
                            <TextInput
                                placeholder="Account Number"
                                value={bankDetails.account_number}
                                onChangeText={text => setBankDetails(prev => ({ ...prev, account_number: text }))}
                                className="bg-gray-50 p-4 rounded-lg border border-gray-200"
                                keyboardType="number-pad"
                            />
                        </View>
                        <View>
                            <TextInput
                                placeholder="SWIFT Code"
                                value={bankDetails.swift_code}
                                onChangeText={text => setBankDetails(prev => ({ ...prev, swift_code: text }))}
                                className="bg-gray-50 p-4 rounded-lg border border-gray-200"
                            />
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Image Picker Modal */}
            <Modal
                visible={showImagePickerOptions}
                transparent={true}
                animationType="slide"
            >
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-2xl p-4">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-lg font-semibold">Select Image Source</Text>
                            <TouchableOpacity onPress={() => setShowImagePickerOptions(false)}>
                                <Ionicons name="close" size={24} color="black" />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity
                            onPress={pickFromLibrary}
                            className="py-3 border-b border-gray-100"
                        >
                            <Text className="text-base">Choose from Library</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={takePhoto}
                            className="py-3"
                        >
                            <Text className="text-base">Take a Picture</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {isLoading && (
                <View className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <ActivityIndicator size="large" color="#9E39BF" />
                    <Text className="text-white mt-2">Processing...</Text>
                </View>
            )}
        </View>
    );
};

export default EditTherapistProfile;
