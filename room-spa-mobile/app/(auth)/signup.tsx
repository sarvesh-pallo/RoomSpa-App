import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, Modal, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface Country {
  name: string;
  flag: string;
  callingCode: string;
}

const SignUp = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: '',
  });
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    phone: '',
    gender: '',
  });
  const [selectedCountry, setSelectedCountry] = useState<Country>({
    name: 'Thailand',
    flag: 'https://flagcdn.com/w320/th.png',
    callingCode: '+66'
  });
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [showGenderModal, setShowGenderModal] = useState(false);
  const [showCountryModal, setShowCountryModal] = useState(false);

  const genderOptions = ['Male', 'Female', 'Other', 'Prefer not to say'];

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://restcountries.com/v3.1/all?fields=name,flags,idd');
      const data = await response.json();
      
      const formattedCountries: Country[] = data
        .filter((country: any) => country.idd.root && country.idd.suffixes) 
        .map((country: any) => ({
          name: country.name.common,
          flag: country.flags.png || country.flags.svg,
          callingCode: `${country.idd.root}${country.idd.suffixes[0]}`
        }))
        .sort((a: Country, b: Country) => a.name.localeCompare(b.name));

      setCountries(formattedCountries);
      if (formattedCountries.length > 0) {
        const thailand = formattedCountries.find(c => c.callingCode === '+66') || formattedCountries[0];
        setSelectedCountry(thailand);
      }
    } catch (error) {
      console.error('Error fetching countries:', error);
      setSelectedCountry({
        name: 'Thailand',
        flag: 'https://flagcdn.com/w320/th.png',
        callingCode: '+66'
      });
    } finally {
      setLoading(false);
    }
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = { ...errors };

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
      isValid = false;
    } else {
      newErrors.name = '';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Invalid email format';
      isValid = false;
    } else {
      newErrors.email = '';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
      isValid = false;
    } else if (formData.phone.length > 10) {
      newErrors.phone = 'Phone number cannot be longer than 10 digits';
      isValid = false;
    } else if (formData.phone.length < 8) {
      newErrors.phone = 'Phone number must be at least 8 digits';
      isValid = false;
    } else if (!/^\d+$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must contain only digits';
      isValid = false;
    } else {
      newErrors.phone = '';
    }

    if (!formData.gender) {
      newErrors.gender = 'Please select a gender';
      isValid = false;
    } else {
      newErrors.gender = '';
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSignUp = () => {
    if (validateForm() && agreed) {
      console.log('Form is valid, proceeding with signup', {
        ...formData,
        phoneNumber: `${selectedCountry.callingCode}${formData.phone}`
      });
    } else if (!agreed) {
      alert('Please agree to the Terms of Service and Privacy Policy');
    }
  };

  const handlePhoneChange = (text: string) => {
    const phoneNumber = text.replace(/\D/g, '').slice(0, 10);
    setFormData({ ...formData, phone: phoneNumber });
  };

  return (
    <ScrollView className="flex-1 bg-white px-4">
      {/* Header */}
      <TouchableOpacity onPress={() => router.push("/(auth)/welcome_screen")} className="flex-row items-center gap-1 mt-12">
        <Ionicons name="chevron-back" size={18} color="black" />
        <Text className="text-base font-semibold">Back</Text>
      </TouchableOpacity>
      <Text className="text-2xl font-bold mt-10">Sign up</Text>

      {/* Form Fields */}
      <View className="mt-10 space-y-3 gap-6">
        <View>
          <TextInput
            placeholder="Name"
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            className={`border ${errors.name ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50 font-sans`}
            placeholderTextColor="#9CA3AF"
          />
          {errors.name ? <Text className="text-red-500 text-sm mt-1">{errors.name}</Text> : null}
        </View>

        <View>
          <TextInput
            placeholder="Email"
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
            keyboardType="email-address"
            className={`border ${errors.email ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50 font-sans`}
            placeholderTextColor="#9CA3AF"
          />
          {errors.email ? <Text className="text-red-500 text-sm mt-1">{errors.email}</Text> : null}
        </View>

        {/* Phone Input with Country Code */}
        <View>
          <View className="flex-row">
            <TouchableOpacity 
              onPress={() => setShowCountryModal(true)}
              className="flex-row items-center border border-gray-200 rounded-lg px-3 bg-gray-50" 
              style={{width: 110}}
            >
              <View className="w-8 h-8 mr-2 overflow-hidden rounded-full border border-gray-100">
                <Image
                  source={{ uri: selectedCountry.flag }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              </View>
              <Text className="font-sans text-sm">{selectedCountry.callingCode}</Text>
              <Ionicons name="chevron-down" size={16} color="gray" className="ml-1" />
            </TouchableOpacity>
            
            <TextInput
              placeholder="Your mobile number"
              value={formData.phone}
              onChangeText={handlePhoneChange}
              keyboardType="phone-pad"
              maxLength={10}
              className={`flex-1 border ${errors.phone ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50 ml-2 font-sans`}
              placeholderTextColor="#9CA3AF"
            />
          </View>
          {errors.phone ? <Text className="text-red-500 text-sm mt-1">{errors.phone}</Text> : null}
        </View>

        {/* Gender Dropdown */}
        <View>
          <TouchableOpacity 
            onPress={() => setShowGenderModal(true)}
            className={`border ${errors.gender ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50 flex-row justify-between items-center`}
          >
            <Text className={`${formData.gender ? 'text-black' : 'text-gray-400'} font-sans`}>
              {formData.gender || 'Gender'}
            </Text>
            <Ionicons name="chevron-down" size={16} color="gray" />
          </TouchableOpacity>
          {errors.gender ? <Text className="text-red-500 text-sm mt-1">{errors.gender}</Text> : null}
        </View>
      </View>

      {/* Terms Agreement */}
      <View className="flex-row items-start mt-4">
        <TouchableOpacity 
          onPress={() => setAgreed(!agreed)}
          className="mt-1 mr-2"
        >
          <Ionicons 
            name={agreed ? "checkmark-circle" : "checkmark-circle-outline"} 
            size={20} 
            color={agreed ? "#9333EA" : "gray"}
          />
        </TouchableOpacity>
        <Text className="text-gray-500 flex-1 font-sans">
          By signing up, you agree to the{' '}
          <Text className="text-primary font-medium">Terms of service</Text> and{' '}
          <Text className="text-primary font-medium">Privacy policy</Text>.
        </Text>
      </View>

      {/* Sign Up Button */}
      <TouchableOpacity 
        onPress={handleSignUp}
        className={`${agreed ? 'bg-primary' : 'bg-gray-300'} rounded-lg py-4 mt-6`}
      >
        <Text className="text-white text-center text-lg font-medium">
          Sign Up
        </Text>
      </TouchableOpacity>

      {/* OR Divider */}
      <View className="flex-row items-center my-6">
        <View className="flex-1 h-[1px] bg-gray-200" />
        <Text className="mx-4 text-gray-400 font-medium">or</Text>
        <View className="flex-1 h-[1px] bg-gray-200" />
      </View>

      {/* Socials Login Options */}
      <View className="flex-row justify-center space-x-3 gap-4">
        <TouchableOpacity className="w-14 h-14 border border-gray-200 rounded-lg items-center justify-center">
          <Image
            source={require('../../assets/images/auth/gmail.png')}
            className="w-8 h-8"
          />
        </TouchableOpacity>
        <TouchableOpacity className="w-14 h-14 border border-gray-200 rounded-lg items-center justify-center">
          <Image
            source={require('../../assets/images/auth/facebook.png')}
            className="w-8 h-8"
          />
        </TouchableOpacity>
        <TouchableOpacity className="w-14 h-14 border border-gray-200 rounded-lg items-center justify-center">
          <Image
            source={require('../../assets/images/auth/apple.png')}
            className="w-8 h-8"
          />
        </TouchableOpacity>
      </View>

      {/* Login Link */}
      <View className="flex-row justify-center mt-6 mb-6">
        <Text className="text-gray-500 font-sans">Already have an account? </Text>
        <Link href="/(auth)/login" asChild>
          <TouchableOpacity>
            <Text className="text-primary font-medium">Sign in</Text>
          </TouchableOpacity>
        </Link>
      </View>

      {/* Gender Selection Modal */}
      <Modal
        visible={showGenderModal}
        transparent={true}
        animationType="slide"
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-2xl p-4">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-semibold">Select Gender</Text>
              <TouchableOpacity onPress={() => setShowGenderModal(false)}>
                <Ionicons name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>
            {genderOptions.map((gender) => (
              <TouchableOpacity
                key={gender}
                onPress={() => {
                  setFormData({ ...formData, gender });
                  setShowGenderModal(false);
                }}
                className="py-3 border-b border-gray-100"
              >
                <Text className="text-base">{gender}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Country Code Modal */}
      <Modal
        visible={showCountryModal}
        transparent={true}
        animationType="slide"
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-2xl p-4 max-h-[80%]">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-semibold">Select Country</Text>
              <TouchableOpacity onPress={() => setShowCountryModal(false)}>
                <Ionicons name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>
            {loading ? (
              <ActivityIndicator size="large" color="#9333EA" />
            ) : (
              <ScrollView>
                {countries.map((country) => (
                  <TouchableOpacity
                    key={`${country.name}-${country.callingCode}`}
                    onPress={() => {
                      setSelectedCountry(country);
                      setShowCountryModal(false);
                    }}
                    className="py-3 border-b border-gray-100 flex-row items-center"
                  >
                    <View className="w-8 h-8 overflow-hidden rounded-full">
                      <Image
                        source={{ uri: country.flag }}
                        className="w-full h-full"
                        resizeMode="cover"
                      />
                    </View>
                    <Text className="text-base ml-3 flex-1">{country.name}</Text>
                    <Text className="text-base text-gray-500">{country.callingCode}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export default SignUp;