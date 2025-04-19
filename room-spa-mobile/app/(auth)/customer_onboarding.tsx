import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, Modal, ScrollView, ActivityIndicator, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/authContext';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';


interface City {
  name: string;
  districts?: string[];
}

const CustomerOnboarding = () => {
    const router = useRouter();
    const { userData, setUserData, selectedCountry, setOnboardingDone } = useAuth();
    
    const [profileImage, setProfileImage] = useState<string | null>(userData.profileImage || null);
    const [formData, setFormData] = useState({
        fullName: userData.name || '',
        phoneNumber: userData.phone?.replace(/^\+\d+/, '') || '',
        email: userData.email || '',
        street: '',
        city: '',
        district: '',
    });
    const [errors, setErrors] = useState({
        fullName: '',
        street: '',
        city: '',
        district: '',
    });

    const [cities, setCities] = useState<City[]>([]);
    const [districts, setDistricts] = useState<string[]>([]);
    const [loadingCities, setLoadingCities] = useState(false);
    const [loadingDistricts, setLoadingDistricts] = useState(false);
    
    const [showImagePickerOptions, setShowImagePickerOptions] = useState(false);
    const [showCityModal, setShowCityModal] = useState(false);
    const [showDistrictModal, setShowDistrictModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showCongratulationsModal, setShowCongratulationsModal] = useState(false);


    useEffect(() => {

        (async () => {
            if (Platform.OS !== 'web') {
                const { status: mediaLibraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
                
                if (mediaLibraryStatus !== 'granted') {
                    console.log('Media library permission not granted');
                }

                const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
                
                if (cameraStatus !== 'granted') {
                    console.log('Camera permission not granted');
                }
            }
        })();


        fetchCitiesForCountry(selectedCountry.name);
    }, [selectedCountry]);


    const getCountryCode = (countryName: string): string => {

        const countryMap: Record<string, string> = {
            'Thailand': 'TH',
            'India': 'IN',
            'United States': 'US',
            'United Kingdom': 'GB',
            'Australia': 'AU',
            'Canada': 'CA',
            'Singapore': 'SG',
            'Malaysia': 'MY',

        };
        
        return countryMap[countryName] || 'TH';
        
    };


    const fetchCitiesForCountry = async (countryName: string) => {
        setLoadingCities(true);
        try {
            const countryCode = getCountryCode(countryName);
            

            const response = await fetch(
                `https://countriesnow.space/api/v0.1/countries/states`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        country: countryName
                    })
                }
            );

            if (!response.ok) {
                throw new Error('Failed to fetch cities');
            }

            const data = await response.json();
            
            if (data && data.data && data.data.states && data.data.states.length > 0) {
                const fetchedCities = data.data.states.map((state: any) => ({
                    name: state.name,
                    statecode: state.state_code
                }));
                setCities(fetchedCities);
            } else {

                setCities(getStaticCitiesForCountry(countryName));
            }
        } catch (error) {
            console.error('Error fetching cities:', error);

            setCities(getStaticCitiesForCountry(countryName));
        } finally {
            setLoadingCities(false);
        }
    };


    const getStaticCitiesForCountry = (countryName: string): City[] => {
        const staticCities: Record<string, City[]> = {
            'Thailand': [
                { name: 'Bangkok' },
                { name: 'Chiang Mai' },
                { name: 'Phuket' },
                { name: 'Pattaya' },
                { name: 'Krabi' }
            ],
            'India': [
                { name: 'Mumbai' },
                { name: 'Delhi' },
                { name: 'Bangalore' },
                { name: 'Chennai' },
                { name: 'Kolkata' }
            ],
            'United States': [
                { name: 'New York' },
                { name: 'Los Angeles' },
                { name: 'Chicago' },
                { name: 'Houston' },
                { name: 'Phoenix' }
            ],

        };
        
        return staticCities[countryName] || [
            { name: 'City 1' },
            { name: 'City 2' },
            { name: 'City 3' },
            { name: 'City 4' },
            { name: 'City 5' }
        ];
    };

    // Fetch districts/areas for a selected city
    const fetchDistrictsForCity = async (cityName: string) => {
        setLoadingDistricts(true);
        setDistricts([]);
        try {

            const response = await fetch(
                `https://countriesnow.space/api/v0.1/countries/state/cities`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        country: selectedCountry.name,
                        state: cityName
                    })
                }
            );

            if (!response.ok) {
                throw new Error('Failed to fetch districts');
            }

            const data = await response.json();
            
            if (data && data.data && data.data.length > 0) {

                setDistricts(data.data);
            } else {

                setDistricts(getStaticDistrictsForCity(cityName));
            }
        } catch (error) {
            console.error('Error fetching districts:', error);

            setDistricts(getStaticDistrictsForCity(cityName));
        } finally {
            setLoadingDistricts(false);
        }
    };

    const getStaticDistrictsForCity = (cityName: string): string[] => {
        return [
            `${cityName} Central`,
            `${cityName} North`,
            `${cityName} South`,
            `${cityName} East`,
            `${cityName} West`,
            `${cityName} Downtown`,
            `${cityName} Suburb`
        ];
    };

    const handleCitySelect = (city: string) => {
        setFormData({ ...formData, city, district: '' });
        fetchDistrictsForCity(city);
        setShowCityModal(false);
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
                quality: 0.7,
                base64: false,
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
                quality: 0.7,
                base64: false,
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

            setProfileImage(imageUri);
            
            const fileName = imageUri.split('/').pop() || `profile-${Date.now()}.jpg`;
            const newPath = FileSystem.documentDirectory + fileName;
            
            try {
                await FileSystem.copyAsync({
                    from: imageUri,
                    to: newPath
                });
                console.log('Image saved to app directory:', newPath);
                
                setUserData({
                    ...userData,
                    profileImage: newPath
                });
            } catch (e) {
                console.error('Error saving image to file system:', e);
                setUserData({
                    ...userData,
                    profileImage: imageUri
                });
            }
        } catch (error) {
            console.error('Error processing image:', error);
            Alert.alert('Error', 'There was an error processing the image. Please try again.');
        }
    };
    
    // Helper to open device settings
    const openSettings = () => {
        // This would typically open the device settings
        // Platform specific code is needed, but Expo doesn't provide a direct API for this
        Alert.alert(
            'Open Settings',
            'Please go to your device settings and enable permissions for the app.',
            [{ text: 'OK', onPress: () => console.log('OK Pressed') }]
        );
    };

    // Handle profile image pick button press
    const handleProfileImagePick = () => {
        setShowImagePickerOptions(true);
    };

    // Form validation
    const validateForm = () => {
        let isValid = true;
        const newErrors = { ...errors };

        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Full name is required';
            isValid = false;
        } else {
            newErrors.fullName = '';
        }

        if (!formData.street.trim()) {
            newErrors.street = 'Street address is required';
            isValid = false;
        } else {
            newErrors.street = '';
        }

        if (!formData.city) {
            newErrors.city = 'City is required';
            isValid = false;
        } else {
            newErrors.city = '';
        }

        if (!formData.district) {
            newErrors.district = 'District is required';
            isValid = false;
        } else {
            newErrors.district = '';
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSave = () => {
        if (validateForm()) {
            // Update user data in the global context
            setUserData({
                name: formData.fullName,
                email: formData.email,
                phone: userData.phone || `${selectedCountry.callingCode}${formData.phoneNumber}`,
                profileImage: profileImage,
                // Add address information
                address: {
                    street: formData.street,
                    city: formData.city,
                    district: formData.district,
                    country: selectedCountry.name
                }
            });
            
            // Mark onboarding as complete
            setOnboardingDone(true);
            
            // Redirect to home page with flag to show congratulations modal
            router.replace({
                pathname: '/(home)/home',
                params: { showCongrats: 'true' }
            });
        }
    };


    return (
        <ScrollView className="flex-1 bg-white px-4">
            {/* Header */}
            <TouchableOpacity
                onPress={() => router.back()}
                className="flex-row items-center gap-1 mt-12"
            >
                <Ionicons name="chevron-back" size={18} color="black" />
                <Text className="text-base font-semibold">Back</Text>
            </TouchableOpacity>

            {/* Title */}
            <Text className="text-2xl font-bold mt-6 text-center">Profile</Text>

            {/* Profile Image */}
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

            {/* Form Fields with spacing between them */}
            <View className="flex flex-col gap-5">
                {/* Full Name */}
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

                {/* Phone Number */}
                <View>
                    <View className="flex-row items-center border border-gray-200 bg-gray-50 rounded-lg">
                        <TouchableOpacity 
                            className="flex-row items-center pl-3 pr-2 py-4 border-r border-gray-200"
                        >
                            {selectedCountry.flag ? (
                                <Image
                                    source={{ uri: selectedCountry.flag }}
                                    className="w-8 h-6 rounded"
                                    resizeMode="cover"
                                />
                            ) : (
                                <View className="w-8 h-6 rounded bg-gray-300" />
                            )}
                            <Ionicons name="chevron-down" size={16} color="gray" style={{ marginLeft: 4 }} />
                        </TouchableOpacity>
                        <View className="flex-row items-center flex-1">
                            <Text className="pl-3 text-gray-700 text-base">+{selectedCountry.callingCode.replace('+', '')}</Text>
                            <Text className="flex-1 p-4 text-gray-700">
                                {userData.phone ? userData.phone.replace(selectedCountry.callingCode, '') : formData.phoneNumber}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Email */}
                <TextInput
                    placeholder="Email"
                    value={formData.email}
                    editable={false}
                    className="border border-gray-200 rounded-lg p-4 bg-gray-50 text-gray-500"
                />

                {/* Street */}
                <View>
                    <TextInput
                        placeholder="Street"
                        value={formData.street}
                        onChangeText={(text) => setFormData({ ...formData, street: text })}
                        className={`border ${errors.street ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50`}
                        placeholderTextColor="#9CA3AF"
                    />
                    {errors.street ? <Text className="text-red-500 text-sm mt-1">{errors.street}</Text> : null}
                </View>

                {/* State */}
                <View>
                    <TouchableOpacity 
                        className={`border ${errors.city ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50 flex-row justify-between items-center`}
                        onPress={() => setShowCityModal(true)}
                    >
                        <Text className={formData.city ? "text-black" : "text-gray-400"}>
                            {formData.city || "State"}
                        </Text>
                        <Ionicons name="chevron-down" size={16} color="gray" />
                    </TouchableOpacity>
                    {errors.city ? <Text className="text-red-500 text-sm mt-1">{errors.city}</Text> : null}
                </View>

                {/* District */}
                <View>
                    <TouchableOpacity 
                        className={`border ${errors.district ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50 flex-row justify-between items-center`}
                        onPress={() => formData.city ? setShowDistrictModal(true) : Alert.alert('Select City', 'Please select a city first')}
                    >
                        <Text className={formData.district ? "text-black" : "text-gray-400"}>
                            {formData.district || "District"}
                        </Text>
                        <Ionicons name="chevron-down" size={16} color="gray" />
                    </TouchableOpacity>
                    {errors.district ? <Text className="text-red-500 text-sm mt-1">{errors.district}</Text> : null}
                </View>
            </View>

            {/* Action Buttons */}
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

            {/* Image Picker Options Modal */}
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

            {/* City Selection Modal */}
            <Modal
                visible={showCityModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowCityModal(false)}
            >
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-2xl p-4 max-h-[60%]">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-lg font-semibold">Select City</Text>
                            <TouchableOpacity onPress={() => setShowCityModal(false)}>
                                <Ionicons name="close" size={24} color="black" />
                            </TouchableOpacity>
                        </View>
                        
                        {loadingCities ? (
                            <View className="py-8 items-center">
                                <ActivityIndicator size="large" color="#9E39BF" />
                                <Text className="mt-2 text-gray-500">Loading cities...</Text>
                            </View>
                        ) : (
                            <ScrollView>
                                {cities.map((city, index) => (
                                    <TouchableOpacity
                                        key={`${city.name}-${index}`}
                                        onPress={() => handleCitySelect(city.name)}
                                        className="py-3 border-b border-gray-100"
                                    >
                                        <Text className="text-base">{city.name}</Text>
                                    </TouchableOpacity>
                                ))}
                                {cities.length === 0 && (
                                    <Text className="text-center py-4 text-gray-500">No cities available for the selected country</Text>
                                )}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>

            {/* District Selection Modal */}
            <Modal
                visible={showDistrictModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowDistrictModal(false)}
            >
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-2xl p-4 max-h-[60%]">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-lg font-semibold">Select District</Text>
                            <TouchableOpacity onPress={() => setShowDistrictModal(false)}>
                                <Ionicons name="close" size={24} color="black" />
                            </TouchableOpacity>
                        </View>
                        
                        {loadingDistricts ? (
                            <View className="py-8 items-center">
                                <ActivityIndicator size="large" color="#9E39BF" />
                                <Text className="mt-2 text-gray-500">Loading districts...</Text>
                            </View>
                        ) : (
                            <ScrollView>
                                {districts.map((district, index) => (
                                    <TouchableOpacity
                                        key={`${district}-${index}`}
                                        onPress={() => {
                                            setFormData({ ...formData, district });
                                            setShowDistrictModal(false);
                                        }}
                                        className="py-3 border-b border-gray-100"
                                    >
                                        <Text className="text-base">{district}</Text>
                                    </TouchableOpacity>
                                ))}
                                {districts.length === 0 && (
                                    <Text className="text-center py-4 text-gray-500">No districts available for the selected city</Text>
                                )}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>

            {/* Congratulations Modal */}
            <Modal
                visible={showCongratulationsModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowCongratulationsModal(false)}
            >
                <View className="flex-1 justify-center items-center bg-black/50">
                    <View className="bg-white rounded-lg p-6 w-4/5">
                        <Text className="text-xl font-bold text-center mb-4">Congratulations!</Text>
                        <Text className="text-center text-gray-700 mb-6">Your profile has been successfully updated.</Text>
                        <TouchableOpacity
                            onPress={() => {
                                setShowCongratulationsModal(false);
                                router.push('/(home)/home');
                            }}
                            className="bg-primary rounded-lg py-3"
                        >
                            <Text className="text-white text-center text-lg font-medium">Go to Home</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Loading overlay */}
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