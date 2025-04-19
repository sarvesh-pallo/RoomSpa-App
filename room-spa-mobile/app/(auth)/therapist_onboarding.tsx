import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/authContext';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

// Define service types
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

const TherapistOnboarding = () => {
    const router = useRouter();
    const { setOnboardingDone, userData, setUserData } = useAuth();

    // Step management
    const [currentStep, setCurrentStep] = useState(0);
    const totalSteps = 5; // Location, Pictures, Services, Bank Details, Terms

    // Form data states
    const [locationData, setLocationData] = useState({
        address: '',
        serviceRadius: '',
    });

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

    const [termsAccepted, setTermsAccepted] = useState(false);
    const [loading, setLoading] = useState(false);

    // Handle image selection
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
                    // For additional pictures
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

    // Toggle service selection
    const toggleService = (serviceId: string) => {
        setSelectedServices(prev =>
            prev.includes(serviceId)
                ? prev.filter(id => id !== serviceId)
                : [...prev, serviceId]
        );
    };

    const handleNextStep = () => {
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
            router.back();
        }
    };

    const handleSubmitApplication = async () => {
        try {
            setLoading(true);

            // Save all therapist data to UserData context
            setUserData({
                ...userData,
                therapistData: {
                    ...locationData,
                    pictures: picturesData,
                    services: selectedServices,
                    bankDetails: bankData,
                    status: 'pending' // pending approval
                }
            });

            // In a real app, you'd send this data to your backend API
            console.log('Submitting therapist application:', {
                locationData,
                picturesData,
                selectedServices,
                bankData
            });

            // Mark onboarding as complete
            setOnboardingDone(true);

            // Navigate to home screen
            router.push('/(home)/home');
        } catch (error) {
            console.error('Error submitting application:', error);
            alert('Error submitting your application. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Render location details step
    const renderLocationDetailsStep = () => (
        <View className="flex-1">
            <Text className="text-2xl font-bold text-center">Therapist Onboarding</Text>
            <Text className="text-gray-500 mt-1 text-center">Location Details</Text>

            <View className="mt-8 space-y-6 gap-5">
                <TextInput
                    placeholder="Complete Address&#10;(Street, City, Province, Postal Code)"
                    value={locationData.address}
                    onChangeText={(text) => setLocationData({ ...locationData, address: text })}
                    className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                    placeholderTextColor="#9CA3AF"
                    multiline={true}
                    numberOfLines={4}
                />

                <View>
                    <TextInput
                        placeholder="Service Radius in KM"
                        value={locationData.serviceRadius}
                        onChangeText={(text) => setLocationData({ ...locationData, serviceRadius: text })}
                        keyboardType="numeric"
                        className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                        placeholderTextColor="#9CA3AF"
                    />
                    <View className="flex-row items-center mt-2">
                        <View className="w-6 h-6 rounded-full bg-purple-100 items-center justify-center mr-2">
                            <Ionicons name="information" size={16} color="#9E39BF" />
                        </View>
                        <Text className="text-gray-500 text-sm">How far you can travel for home service</Text>
                    </View>
                </View>
            </View>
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
        <View className="flex-1">
            <Text className="text-2xl font-bold text-center">Therapist Onboarding</Text>
            <Text className="text-gray-500 mt-1 text-center mb-6">Services & Pricing</Text>

            <View className="mt-4">
                <Text className="font-semibold text-lg mb-6">List of Services Offered</Text>

                <View className="flex-col">

                    <View className="flex-row mb-6">
                        <View className="w-1/3">
                            <TouchableOpacity
                                onPress={() => toggleService('foot')}
                                className="flex-row items-center"
                            >
                                <View className={`w-6 h-6 border rounded mr-2 ${selectedServices.includes('foot')
                                    ? 'bg-primary'
                                    : 'border-primary'
                                } items-center justify-center`}>
                                    {selectedServices.includes('foot') && (
                                        <Ionicons name="checkmark" size={18} color="#fff" />
                                    )}
                                </View>
                                <Text className="text-base">Foot</Text>
                            </TouchableOpacity>
                        </View>

                        <View className="w-1/3">
                            <TouchableOpacity
                                onPress={() => toggleService('thai')}
                                className="flex-row items-center"
                            >
                                <View className={`w-6 h-6 border rounded mr-2 ${selectedServices.includes('thai')
                                    ? 'bg-primary'
                                    : 'border-primary'
                                } items-center justify-center`}>
                                    {selectedServices.includes('thai') && (
                                        <Ionicons name="checkmark" size={18} color="#fff" />
                                    )}
                                </View>
                                <Text className="text-base">Thai</Text>
                            </TouchableOpacity>
                        </View>
                        
                        <View className="w-1/3">
                            <TouchableOpacity
                                onPress={() => toggleService('oil')}
                                className="flex-row items-center"
                            >
                                <View className={`w-6 h-6 border rounded mr-2 ${selectedServices.includes('oil')
                                    ? 'bg-primary'
                                    : 'border-primary'
                                } items-center justify-center`}>
                                    {selectedServices.includes('oil') && (
                                        <Ionicons name="checkmark" size={18} color="#fff" />
                                    )}
                                </View>
                                <Text className="text-base">Oil</Text>
                            </TouchableOpacity>
                        </View>
                    </View>


                    <View className="flex-row mb-6">
                        <View className="w-1/3">
                            <TouchableOpacity
                                onPress={() => toggleService('aroma')}
                                className="flex-row items-center"
                            >
                                <View className={`w-6 h-6 border rounded mr-2 ${selectedServices.includes('aroma')
                                    ? 'bg-primary'
                                    : 'border-primary'
                                } items-center justify-center`}>
                                    {selectedServices.includes('aroma') && (
                                        <Ionicons name="checkmark" size={18} color="#fff" />
                                    )}
                                </View>
                                <Text className="text-base">Aroma</Text>
                            </TouchableOpacity>
                        </View>

                        <View className="w-1/3">
                            <TouchableOpacity
                                onPress={() => toggleService('4hands')}
                                className="flex-row items-center"
                            >
                                <View className={`w-6 h-6 border rounded mr-2 ${selectedServices.includes('4hands')
                                    ? 'bg-primary'
                                    : 'border-primary'
                                } items-center justify-center`}>
                                    {selectedServices.includes('4hands') && (
                                        <Ionicons name="checkmark" size={18} color="#fff" />
                                    )}
                                </View>
                                <Text className="text-base">4 hands oil</Text>
                            </TouchableOpacity>
                        </View>
                    </View>


                    <View className="flex-row mb-6">
                        <View className="w-2/3">
                            <TouchableOpacity
                                onPress={() => toggleService('pedicure')}
                                className="flex-row items-center"
                            >
                                <View className={`w-6 h-6 border rounded mr-2 ${selectedServices.includes('pedicure')
                                    ? 'bg-primary'
                                    : 'border-primary'
                                } items-center justify-center`}>
                                    {selectedServices.includes('pedicure') && (
                                        <Ionicons name="checkmark" size={18} color="#fff" />
                                    )}
                                </View>
                                <Text className="text-base">Pedicure/manicure</Text>
                            </TouchableOpacity>
                        </View>
                    </View>


                    <View className="flex-row">
                        <View className="w-1/3">
                            <TouchableOpacity
                                onPress={() => toggleService('nails')}
                                className="flex-row items-center"
                            >
                                <View className={`w-6 h-6 border rounded mr-2 ${selectedServices.includes('nails')
                                    ? 'bg-primary'
                                    : 'border-primary'
                                } items-center justify-center`}>
                                    {selectedServices.includes('nails') && (
                                        <Ionicons name="checkmark" size={18} color="#fff" />
                                    )}
                                </View>
                                <Text className="text-base">Nails</Text>
                            </TouchableOpacity>
                        </View>
                        
                        <View className="w-1/3">
                            <TouchableOpacity
                                onPress={() => toggleService('hairfan')}
                                className="flex-row items-center"
                            >
                                <View className={`w-6 h-6 border rounded mr-2 ${selectedServices.includes('hairfan')
                                    ? 'bg-primary'
                                    : 'border-primary'
                                } items-center justify-center`}>
                                    {selectedServices.includes('hairfan') && (
                                        <Ionicons name="checkmark" size={18} color="#fff" />
                                    )}
                                </View>
                                <Text className="text-base">Hair fan</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </View>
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
    };

    return (
        <View className="flex-1 bg-white px-4 pb-8">
            {/* Header */}
            <TouchableOpacity
                onPress={handlePreviousStep}
                className="flex-row items-center gap-1 mt-12 mb-4"
            >
                <Ionicons name="chevron-back" size={18} color="black" />
                <Text className="text-base font-semibold">Back</Text>
            </TouchableOpacity>

            {/* Content */}
            <View className="flex-1">
                {renderCurrentStep()}
            </View>

            {/* Next Button */}
            {renderButton()}
        </View>
    );
};

export default TherapistOnboarding;