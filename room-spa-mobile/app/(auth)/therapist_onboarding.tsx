import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, ActivityIndicator, Alert, Platform, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/authContext';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { uploadTherapistPictures } from '../../services/imageUploadService';
import { updateTherapistLocation, updateTherapistServices, updateBankDetails } from '../../services/therapistService';
import { registerForPushNotifications, registerFCMToken } from '../../services/notificationService';

const servicesList = [
    { id: 'foot', label: 'Foot' },
    { id: 'thai', label: 'Thai' },
    { id: 'oil', label: 'Oil' },
    { id: 'aroma', label: 'Aroma' },
    { id: '4hands', label: '4 hands oil' },
    { id: 'pedicure', label: 'Pedicure/manicure' },
    { id: 'nails', label: 'Nails' },
    { id: 'hairfan', label: 'Hair fan' },
];

const formatCoordinate = (coordinate: number | null): string => {
    if (coordinate === null) return '';
    return coordinate.toFixed(6);
};

const TherapistOnboarding = () => {
    const router = useRouter();
    const { setOnboardingDone, userData, setUserData, authToken, logout } = useAuth();

    const [currentStep, setCurrentStep] = useState(0);
    const totalSteps = 5;    const [locationData, setLocationData] = useState({
        address: '',
        serviceRadius: '5',
        latitude: null as number | null,
        longitude: null as number | null,
    });    const [locationLoading, setLocationLoading] = useState(false);
    const [locationPermissionDenied, setLocationPermissionDenied] = useState(false);
    const [showLocationModal, setShowLocationModal] = useState(false);

    const [picturesData, setPicturesData] = useState({
        profilePicture: null as string | null,
        additionalPictures: [null, null, null, null] as (string | null)[],
        certificate: null as string | null,
        nationalId: null as string | null,
    });

    const [bankData, setBankData] = useState({
        bankName: '',
        accountNumber: '',
        swiftCode: '',
    });

    const [selectedServices, setSelectedServices] = useState<string[]>([]);
    const [servicePrices, setServicePrices] = useState<{ [key: string]: string }>({});

    const [termsAccepted, setTermsAccepted] = useState(false);
    const [loading, setLoading] = useState(false);    const getCurrentLocation = async () => {
        setLocationLoading(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                console.log('Location permission denied');
                setLocationPermissionDenied(true);
                Alert.alert(
                    'Permission Required',
                    'Please allow location access to set your service area.',
                    [{ text: 'OK' }]
                );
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
                    ...locationData,
                    latitude: currentLocation.coords.latitude,                    longitude: currentLocation.coords.longitude,
                    address: formattedAddress
                });
                setShowLocationModal(false);
            }
        } catch (error) {
            console.error('Error getting location:', error);
            Alert.alert(
                'Location Error',
                'There was a problem getting your location. Please check your settings and try again.'
            );
        } finally {
            setLocationLoading(false);
        }
    };    useEffect(() => {
        if (currentStep === 0) {
            getCurrentLocation();
        }
    }, [currentStep]);

    const handleImagePicker = async (field: 'profilePicture' | 'certificate' | 'nationalId' | number) => {
        try {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (status !== 'granted') {
                alert('We need camera roll permissions to upload images');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const selectedImage = result.assets[0].uri;

                if (field === 'profilePicture') {
                    setPicturesData(prev => ({ ...prev, profilePicture: selectedImage }));
                } else if (field === 'certificate') {
                    setPicturesData(prev => ({ ...prev, certificate: selectedImage }));
                } else if (field === 'nationalId') {
                    setPicturesData(prev => ({ ...prev, nationalId: selectedImage }));
                } else if (typeof field === 'number') {

                    const updatedPictures = [...picturesData.additionalPictures];
                    updatedPictures[field] = selectedImage;
                    setPicturesData(prev => ({ ...prev, additionalPictures: updatedPictures }));
                }
            }
        } catch (error) {
            console.error('Error selecting image:', error);
            alert('Error selecting image. Please try again.');
        }
    };

    const toggleService = (serviceId: string) => {
        setSelectedServices(prev =>
            prev.includes(serviceId)
                ? prev.filter(id => id !== serviceId)
                : [...prev, serviceId]
        );
    };

    const handlePriceChange = (serviceId: string, price: string) => {
        const numericPrice = price.replace(/[^0-9.]/g, '');
        setServicePrices(prev => ({
            ...prev,
            [serviceId]: numericPrice
        }));
    };

    const handleNextStep = () => {

        if (currentStep === 0) {

            if (!locationData.address.trim()) {
                Alert.alert('Error', 'Please enter your address');
                return;
            }
            if (!locationData.serviceRadius.trim()) {
                Alert.alert('Error', 'Please enter your service radius');
                return;
            }           
             if (!locationData.latitude || !locationData.longitude) {
                Alert.alert('Location Required', 'Please allow access to your location to continue');
                getCurrentLocation();
                return;
            }
        }

        if (currentStep < totalSteps - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            handleSubmitApplication();
        }
    };

    const handlePreviousStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        } else {
            showLogoutConfirmation();
        }
    };

    const showLogoutConfirmation = () => {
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
        setLoading(true);
        try {
            await logout();
            router.replace('/(auth)/signup_selection');
        } catch (error) {
            console.error('Logout error:', error);
            router.replace('/(auth)/signup_selection');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitApplication = async () => {
        try {
            setLoading(true);

            if (!authToken) {
                Alert.alert('Error', 'Authentication token is missing. Please log in again.');
                router.replace('/(auth)/login');
                return;
            }


            const locationResponse = await updateTherapistLocation({
                address: locationData.address,
                service_radius: locationData.serviceRadius,
                latitude: formatCoordinate(locationData.latitude),
                longitude: formatCoordinate(locationData.longitude)
            });

            if (!locationResponse.success) {
                if (locationResponse.error?.toLowerCase().includes('token')) {
                    Alert.alert('Session Expired', 'Your session has expired. Please log in again.');
                    await logout();
                    router.replace('/(auth)/login');
                    return;
                }
                throw new Error(locationResponse.error || 'Failed to submit location data');
            }


            const servicesObj: { [key: string]: number } = {};
            selectedServices.forEach(service => {
                const price = parseFloat(servicePrices[service] || '0');
                servicesObj[service] = price;
            });


            const missingPrices = selectedServices.filter(service => !servicePrices[service] || parseFloat(servicePrices[service]) === 0);
            if (missingPrices.length > 0) {
                const missingServiceNames = missingPrices.map(id => servicesList.find(s => s.id === id)?.label).join(', ');
                Alert.alert('Missing Prices', `Please set prices for: ${missingServiceNames}`);
                setCurrentStep(2);
                return;
            }


            const servicesResponse = await updateTherapistServices(servicesObj);

            if (!servicesResponse.success) {
                if (servicesResponse.error?.toLowerCase().includes('token')) {
                    Alert.alert('Session Expired', 'Your session has expired. Please log in again.');
                    await logout();
                    router.replace('/(auth)/login');
                    return;
                }
                throw new Error(servicesResponse.error || 'Failed to submit services data');
            }


            if (bankData.bankName || bankData.accountNumber || bankData.swiftCode) {
                const bankDetailsResponse = await updateBankDetails({
                    bank_name: bankData.bankName,
                    account_number: bankData.accountNumber,
                    swift_code: bankData.swiftCode
                });

                if (!bankDetailsResponse.success) {
                    if (bankDetailsResponse.error?.toLowerCase().includes('token')) {
                        Alert.alert('Session Expired', 'Your session has expired. Please log in again.');
                        await logout();
                        router.replace('/(auth)/login');
                        return;
                    }
                    throw new Error(bankDetailsResponse.error || 'Failed to submit bank details data');
                }
            }


            if (picturesData.profilePicture || 
                picturesData.additionalPictures.some(pic => pic !== null) ||
                picturesData.certificate ||
                picturesData.nationalId) {
                
                const validAdditionalPictures = picturesData.additionalPictures.filter(
                    (pic): pic is string => pic !== null
                );
                  const uploadResponse = await uploadTherapistPictures({
                    profile_picture: picturesData.profilePicture || undefined,
                    certificate: picturesData.certificate || undefined, 
                    national_id: picturesData.nationalId || undefined,
                    more_pictures: validAdditionalPictures.length > 0 ? validAdditionalPictures : undefined
                });
                
                if (!uploadResponse.success) {
                    if (uploadResponse.error?.toLowerCase().includes('token')) {
                        Alert.alert('Session Expired', 'Your session has expired. Please log in again.');
                        await logout();
                        router.replace('/(auth)/login');
                        return;
                    }
                    
                    if (uploadResponse.error?.includes('file size')) {
                        Alert.alert(
                            'File Size Error',
                            'One or more images are too large. Please make sure each image is less than 5MB.',
                            [
                                {
                                    text: 'OK',
                                    onPress: () => setCurrentStep(1)
                                }
                            ]
                        );
                        return;
                    }
                    throw new Error(uploadResponse.error || 'Failed to upload pictures');
                }
            }            setUserData({
                ...userData,                
                therapistData: {
                    ...locationData,
                    pictures: {
                        profile_picture: picturesData.profilePicture,
                        more_pictures: picturesData.additionalPictures,
                        certificate: picturesData.certificate,
                        national_id: picturesData.nationalId
                    },
                    services: selectedServices.reduce((acc, service) => ({
                        ...acc,
                        [service]: parseFloat(servicePrices[service] || '0')
                    }), {} as Record<string, number>),
                    bankDetails: {
                        bank_name: bankData.bankName,
                        account_number: bankData.accountNumber,
                        swift_code: bankData.swiftCode
                    },
                    status: 'pending'
                }
            });
                console.log('Setting onboarding status to complete');
            await setOnboardingDone(true);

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

            console.log('Redirecting to therapist home');
            router.push({
                pathname: '/(home)/(therapist)/therapist_home',
                params: { showCongrats: 'true' }
            });
            
        } catch (error) {
            console.error('Error submitting application:', error);
            Alert.alert(
                'Error',
                error instanceof Error 
                    ? error.message 
                    : 'An error occurred while submitting your application. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };    const renderLocationDetailsStep = () => (
        <View className="flex-1">
            <Text className="text-2xl font-bold text-center">Therapist Onboarding</Text>
            <Text className="text-gray-500 mt-1 text-center mb-4">Location Details</Text>

            <View className="mt-2 space-y-6">                <View>
                    <TouchableOpacity
                        onPress={() => setShowLocationModal(true)}
                        className="border border-gray-200 rounded-lg p-4 bg-gray-50 flex-row justify-between items-center"
                    >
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
                    </TouchableOpacity>
                    <Text className="text-xs text-gray-500 mt-2">This address will be displayed to customers in your area</Text>
                </View>                
                <View className="space-y-2">
                    <Text className="text-gray-700 font-medium">Service Radius (km)</Text>
                    <TextInput
                        value={locationData.serviceRadius}
                        onChangeText={(value) => setLocationData(prev => ({ ...prev, serviceRadius: value.replace(/[^0-9]/g, '') }))}
                        keyboardType="numeric"
                        className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                        placeholderTextColor="#9CA3AF"
                        placeholder="Enter service radius in kilometers"
                    />
                </View>
            </View>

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
        </View>
    );

    const renderPicturesStep = () => (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            <Text className="text-2xl font-bold text-center">Therapist Onboarding</Text>
            <Text className="text-gray-500 mt-1 text-center mb-8">Picture Uploading</Text>

            <Text className="font-bold text-lg mb-4">Profile Picture</Text>
            <View className="mt-2 items-center">

                <View className="items-center">
                    <TouchableOpacity
                        onPress={() => handleImagePicker('profilePicture')}
                        className="relative mb-6"
                    >
                        {picturesData.profilePicture ? (
                            <View>
                                <Image
                                    source={{ uri: picturesData.profilePicture }}
                                    className="w-48 h-48 rounded-md"
                                    resizeMode="cover"
                                />
                                <View className="absolute -bottom-4 left-[65px] bg-primary w-10 h-10 rounded-full items-center justify-center">
                                    <Ionicons name="camera" size={16} color="white" />
                                </View>
                            </View>
                        ) : (
                            <View>
                                <View className="w-48 h-48 rounded-md bg-gray-200 items-center justify-center">
                                </View>
                                <View className="absolute -bottom-4 left-[65px] bg-primary w-10 h-10 rounded-full items-center justify-center">
                                    <Ionicons name="camera" size={16} color="white" />
                                </View>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                <Text className="font-bold text-lg my-4 self-start">More Pictures of yours</Text>

                {picturesData.additionalPictures.map((pic, index) => (
                    <View key={`add-pic-${index}`} className="flex-row items-center mb-4 w-full border border-gray-200 rounded-lg bg-gray-50">
                        <TouchableOpacity
                            onPress={() => handleImagePicker(index)}
                            className="bg-primary py-3 px-4 rounded-l-md mr-2"
                        >
                            <Text className="text-white font-medium">File Upload</Text>
                        </TouchableOpacity>

                        <Text className="text-gray-400 flex-1">
                            {pic ? pic.split('/').pop() : 'No File Selected'}
                        </Text>
                    </View>
                ))}

                <Text className="font-semibold text-lg mt-6 mb-4 self-start">Document Verification</Text>

                <Text className="mb-2 self-start">Certificate</Text>
                <View className="flex-row items-center mb-4 w-full border border-gray-200 rounded-lg bg-gray-50">
                    <TouchableOpacity
                        onPress={() => handleImagePicker('certificate')}
                        className="bg-primary py-3 px-4 rounded-l-md mr-2"
                    >
                        <Text className="text-white font-medium">File Upload</Text>
                    </TouchableOpacity>

                    <Text className="text-gray-400 flex-1">
                        {picturesData.certificate ? picturesData.certificate.split('/').pop() : 'No File Selected'}
                    </Text>
                </View>

                <Text className="mb-2 self-start">National ID</Text>
                <View className="flex-row items-center mb-4 w-full border border-gray-200 rounded-lg bg-gray-50">
                    <TouchableOpacity
                        onPress={() => handleImagePicker('nationalId')}
                        className="bg-primary py-3 px-4 rounded-l-md mr-2"
                    >
                        <Text className="text-white font-medium">File Upload</Text>
                    </TouchableOpacity>

                    <Text className="text-gray-400 flex-1">
                        {picturesData.nationalId ? picturesData.nationalId.split('/').pop() : 'No File Selected'}
                    </Text>
                </View>
            </View>
        </ScrollView>
    );

    const renderBankDetailsStep = () => (
        <View className="flex-1">
            <Text className="text-2xl font-bold text-center">Therapist Onboarding</Text>
            <Text className="text-gray-500 mt-1 text-center">Bank Details (Optional)</Text>

            <View className="mt-8 flex flex-col gap-6 space-y-6">
                <TextInput
                    placeholder="Bank Name"
                    value={bankData.bankName}
                    onChangeText={(text) => setBankData({ ...bankData, bankName: text })}
                    className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                    placeholderTextColor="#9CA3AF"
                />

                <TextInput
                    placeholder="Account Number"
                    value={bankData.accountNumber}
                    onChangeText={(text) => setBankData({ ...bankData, accountNumber: text })}
                    keyboardType="numeric"
                    className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                    placeholderTextColor="#9CA3AF"
                />

                <TextInput
                    placeholder="SWIFT Code"
                    value={bankData.swiftCode}
                    onChangeText={(text) => setBankData({ ...bankData, swiftCode: text })}
                    className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                    placeholderTextColor="#9CA3AF"
                />
            </View>
        </View>
    );

    const renderServicesStep = () => (
        <ScrollView className="flex-1">
            <Text className="text-2xl font-bold text-center">Therapist Onboarding</Text>
            <Text className="text-gray-500 mt-1 text-center mb-6">Services & Pricing</Text>

            <View className="mt-4">
                <Text className="font-semibold text-lg mb-6">List of Services Offered</Text>

                <View className="flex-col">
                    {servicesList.map((service) => (
                        <View key={service.id} className="flex-row items-center mb-6 justify-between">
                            <View className="flex-row items-center flex-1">
                                <TouchableOpacity
                                    onPress={() => toggleService(service.id)}
                                    className="flex-row items-center"
                                >
                                    <View className={`w-6 h-6 border rounded mr-2 ${
                                        selectedServices.includes(service.id)
                                            ? 'bg-primary'
                                            : 'border-primary'
                                        } items-center justify-center`}>
                                        {selectedServices.includes(service.id) && (
                                            <Ionicons name="checkmark" size={18} color="#fff" />
                                        )}
                                    </View>
                                    <Text className="text-base">{service.label}</Text>
                                </TouchableOpacity>
                            </View>
                            {selectedServices.includes(service.id) && (
                                <View className="flex-row items-center">
                                    <Text className="mr-2">฿</Text>
                                    <TextInput
                                        value={servicePrices[service.id] || ''}
                                        onChangeText={(text) => handlePriceChange(service.id, text)}
                                        placeholder="0.00"
                                        keyboardType="numeric"
                                        className="border border-gray-200 rounded-lg p-2 w-24 bg-gray-50"
                                        placeholderTextColor="#9CA3AF"
                                    />
                                </View>
                            )}
                        </View>
                    ))}
                </View>
            </View>
        </ScrollView>
    );

    const renderTermsStep = () => (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            <Text className="text-2xl font-bold text-center">Final Confirmation &</Text>
            <Text className="text-2xl font-bold text-center">Approval</Text>

            <View className="mt-6">
                <Text className="font-bold text-lg mb-2">Terms & Conditions</Text>

                <Text className="text-base mb-1">1. General Terms</Text>
                <Text className="text-sm mb-1">1.1 By registering your SPA center on our platform, you agree to comply with these Terms and Conditions.</Text>
                <Text className="text-sm mb-1">1.2 Your SPA center must be legally registered in Thailand and have the necessary permits to operate.</Text>
                <Text className="text-sm mb-1">1.3 You are responsible for ensuring that all details provided during registration (including business name, location, services, and pricing) are accurate and up-to-date.</Text>
                <Text className="text-sm mb-1">1.4 The platform reserves the right to approve or reject any registration request at its sole discretion.</Text>

                <Text className="text-base mb-1 mt-3">2. Service & Operations</Text>
                <Text className="text-sm mb-1">2.1 Your SPA center agrees to provide high-quality and professional services to customers.</Text>
                <Text className="text-sm mb-1">2.2 SPA experts registered under your business must be trained and certified according to Thai massage and wellness industry standards.</Text>
                <Text className="text-sm mb-1">2.3 Home service bookings must be honored on time, and cancellations should be minimized.</Text>
                <Text className="text-sm mb-1">2.4 Any cancellation or no-show by the SPA center may result in penalties or temporary suspension.</Text>

                <Text className="text-base mb-1 mt-3">3. Payments & Commissions</Text>
                <Text className="text-sm mb-1">3.1 The platform may charge a commission on each completed booking (details will be provided separately).</Text>
                <Text className="text-sm mb-1">3.2 Payments from customers can be received via cash-on-delivery (COD) or online payments (PromptPay, TrueMoney Wallet, credit/debit card).</Text>
                <Text className="text-sm mb-1">3.3 Online payments will be transferred to the registered bank account within the settlement period specified by the platform.</Text>

                <Text className="text-base mb-1 mt-3">4. Customer Safety & Compliance</Text>
                <Text className="text-sm mb-1">4.1 Your SPA center must ensure that all experts follow hygiene, safety, and ethical standards.</Text>
                <Text className="text-sm mb-1">4.2 Customers have the right to rate and review the services. Repeated negative reviews or complaints may lead to suspension or removal from the platform.</Text>
                <Text className="text-sm mb-1">4.3 You must respect customer privacy and not share their personal details outside the platform.</Text>

                <Text className="text-base mb-1 mt-3">5. Legal & Termination</Text>
                <Text className="text-sm mb-1">5.1 Violation of these terms may result in the termination of your SPA center's account without prior notice.</Text>
                <Text className="text-sm mb-1">5.2 The platform reserves the right to modify these terms at any time. SPA centers will be notified of any significant changes.</Text>

                <View className="flex-row items-start my-6">
                    <TouchableOpacity 
                        onPress={() => setTermsAccepted(!termsAccepted)}
                        className="mt-1 mr-2"
                    >
                        <View className={`w-5 h-5 rounded ${termsAccepted ? 'bg-primary' : 'border border-primary'}`}>
                            {termsAccepted && <Ionicons name="checkmark" size={16} color="#fff" />}
                        </View>
                    </TouchableOpacity>
                    <View className="flex-col">
                        <Text className="text-xs text-gray-500">
                            By Submitting this application you agree to the
                        </Text>
                        <TouchableOpacity>
                            <Text className="text-xs font-bold text-primary">
                                Terms & Conditions
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </ScrollView>
    );

    const renderCurrentStep = () => {
        switch (currentStep) {
            case 0: return renderLocationDetailsStep();
            case 1: return renderPicturesStep();
            case 2: return renderServicesStep();
            case 3: return renderBankDetailsStep();
            case 4: return renderTermsStep();
            default: return renderLocationDetailsStep();
        }
    };

    const renderButton = () => {
        if (currentStep === 4) {
            return (
                <TouchableOpacity
                    onPress={handleSubmitApplication}
                    disabled={!termsAccepted || loading}
                    className={`${termsAccepted ? 'bg-primary' : 'bg-purple-300'} rounded-lg py-4 mt-auto`}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text className="text-white text-center text-lg font-medium">
                            Submit Application
                        </Text>
                    )}
                </TouchableOpacity>
            );
        }

        return (
            <TouchableOpacity
                onPress={handleNextStep}
                className="bg-primary rounded-lg py-4 mt-auto"
            >
                <Text className="text-white text-center text-lg font-medium">
                    Next
                </Text>
            </TouchableOpacity>
        );
    };    const renderLocationModal = () => (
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

                    {locationData.address && (
                        <View className="mt-4">
                            <Text className="text-sm text-gray-500">Current location:</Text>
                            <Text className="mt-1">{locationData.address}</Text>
                        </View>
                    )}
                </View>
            </View>
        </Modal>
    );

    return (
        <View className="flex-1 bg-white px-4 pb-8">
            <TouchableOpacity
                onPress={handlePreviousStep}
                className="flex-row items-center gap-1 mt-12 mb-4"
            >
                <Ionicons name="chevron-back" size={18} color="black" />
                <Text className="text-base font-semibold">Back</Text>
            </TouchableOpacity>

            {renderLocationModal()}


            <View className="flex-1">
                {renderCurrentStep()}
            </View>


            {renderButton()}
        </View>
    );
};

export default TherapistOnboarding;