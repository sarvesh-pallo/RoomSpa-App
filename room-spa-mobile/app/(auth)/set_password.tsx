import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const SetPassword = () => {
    const router = useRouter();
    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState({
        password: false,
        confirmPassword: false,
    });
    const [errors, setErrors] = useState({
        password: '',
        confirmPassword: '',
    });

    const validatePassword = () => {
        let isValid = true;
        const newErrors = { ...errors };


        if (!formData.password) {
            newErrors.password = 'Password is required';
            isValid = false;
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
            isValid = false;
        } else if (!/(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])/.test(formData.password)) {
            newErrors.password = 'Password must contain at least 1 number and 1 special character';
            isValid = false;
        } else {
            newErrors.password = '';
        }


        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
            isValid = false;
        } else if (formData.confirmPassword !== formData.password) {
            newErrors.confirmPassword = 'Passwords do not match';
            isValid = false;
        } else {
            newErrors.confirmPassword = '';
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleRegister = () => {
        if (validatePassword()) {
            console.log('Password set successfully');

            router.push('/(auth)/customer_onboarding');
        }
    };

    return (
        <View className="flex-1 bg-white px-4">

            <TouchableOpacity
                onPress={() => router.back()}
                className="flex-row items-center gap-1 mt-12"
            >
                <Ionicons name="chevron-back" size={18} color="black" />
                <Text className="text-base font-semibold">Back</Text>
            </TouchableOpacity>


            <Text className="text-2xl font-bold mt-16 text-center">Set password</Text>
            <Text className="text-gray-400 mt-2 text-center">Set your password</Text>


            <View className="mt-16 space-y-4 gap-6">
                <View>
                        <View className="relative">
                            <TextInput
                                placeholder="Enter Your Password"
                                value={formData.password}
                                onChangeText={(text) => setFormData({ ...formData, password: text })}
                                secureTextEntry={!showPassword.password}
                                className={`border ${errors.password ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50 font-sans pr-12`}
                                placeholderTextColor="#9CA3AF"
                            />
                            <TouchableOpacity
                                onPress={() => setShowPassword({ ...showPassword, password: !showPassword.password })}
                                className="absolute right-4 top-4"
                            >
                                <Ionicons
                                    name={showPassword.password ? "eye-off-outline" : "eye-outline"}
                                    size={24}
                                    color="gray"
                                />
                            </TouchableOpacity>
                        </View>
                        {errors.password ? <Text className="text-red-500 text-sm mt-1">{errors.password}</Text> : null}
                    </View>

                    <View>
                        <View className="relative mt-2">
                            <TextInput
                                placeholder="Confirm Password"
                                value={formData.confirmPassword}
                                onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                                secureTextEntry={!showPassword.confirmPassword}
                                className={`border ${errors.confirmPassword ? 'border-red-500' : 'border-gray-200'} rounded-lg p-4 bg-gray-50 font-sans pr-12`}
                                placeholderTextColor="#9CA3AF"
                            />
                            <TouchableOpacity
                                onPress={() => setShowPassword({ ...showPassword, confirmPassword: !showPassword.confirmPassword })}
                                className="absolute right-4 top-4"
                            >
                                <Ionicons
                                    name={showPassword.confirmPassword ? "eye-off-outline" : "eye-outline"}
                                    size={24}
                                    color="gray"
                                />
                            </TouchableOpacity>
                        </View>
                        {errors.confirmPassword ? <Text className="text-red-500 text-sm mt-1">{errors.confirmPassword}</Text> : null}
                    </View>
                </View>

                <Text className="text-gray-400 text-xs ml-1 mt-2">
                    At least 1 number or a special character
                </Text>


            <TouchableOpacity
                onPress={handleRegister}
                className="bg-primary rounded-lg py-4 mt-12"
            >
                <Text className="text-white text-center text-lg font-medium">
                    Register
                </Text>
            </TouchableOpacity>
        </View>
    );
};

export default SetPassword;
