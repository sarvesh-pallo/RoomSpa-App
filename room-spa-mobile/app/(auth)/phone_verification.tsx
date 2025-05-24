import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput, Keyboard, BackHandler, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useUserRole } from './_layout';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../context/authContext';
import { verifyResetCode, resendVerificationCode, requestPasswordReset } from '../../services/authService';

const PhoneVerification = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { userRole } = useUserRole();
  const { verifyUserEmail } = useAuth();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const inputRef = useRef<TextInput>(null);
  
<<<<<<< HEAD
  // Get parameters from route
=======

>>>>>>> cb58f6e (latest)
  const identifier = params.identifier as string;
  const method = params.method as 'email' | 'phone';
  const isReset = params.isReset === 'true';

  const verificationTitle = isReset ? 'Password Reset' : 'Account Verification';

  useEffect(() => {
    startResendTimer();

    if (inputRef.current) {
      inputRef.current.focus();
    }

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      console.log('Back button pressed');
      if (inputRef.current) {
        inputRef.current.focus();
      }
      return false;
    });

    return () => {
      backHandler.remove();
    };
  }, []);

  const startResendTimer = () => {
    setCanResend(false);
    setTimer(30);
    const interval = setInterval(() => {
      setTimer((prevTimer) => {
        if (prevTimer <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return prevTimer - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  };

  const handleInputChange = (text: string) => {
    const cleanedText = text.replace(/[^0-9]/g, '');
    setInputValue(cleanedText);

    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = cleanedText[i] || '';
    }
    setOtp(newOtp);
    setCurrentIndex(cleanedText.length >= 6 ? 6 : cleanedText.length);

    if (cleanedText.length === 6) {
      handleVerify(cleanedText);
    }
  };
<<<<<<< HEAD

=======
>>>>>>> cb58f6e (latest)
  const handleVerify = async (otpString = otp.join('')) => {
    if (otpString.length === 6) {
      setIsVerifying(true);
      
      try {
        if (isReset) {
<<<<<<< HEAD
          // Password reset flow (unchanged)
=======

>>>>>>> cb58f6e (latest)
          const result = await verifyResetCode({
            identifier: identifier,
            verification_token: otpString
          });
          
          if (result.success) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            
            router.push({
              pathname: '/(auth)/set_new_password',
              params: { 
                identifier: identifier,
                resetToken: result.resetToken || result.token
              }
            });
          } else {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert("Verification Failed", result.message || "Invalid code. Please try again.");
          }
<<<<<<< HEAD
        } else {
          // Signup verification flow
          const result = await verifyUserEmail({
            identifier: identifier,
            verification_token: otpString
          });
          
          if (result.success) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            
            // Get the current user role from auth context
            const role = userRole?.toLowerCase() || '';
            
            // Route based on lowercase role value 
            if (role === 'therapist') {
              router.replace('/(auth)/therapist_onboarding');
            } else {
              router.replace('/(auth)/customer_onboarding');
            }
=======
        } else {          const result = await verifyUserEmail({
            identifier: identifier,
            verification_token: otpString
          });
            if (result.success) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            
            // Show success message
            Alert.alert(
              "Verification Successful",
              "Your account has been verified successfully. Please log in to continue.",
              [
                { text: "OK", onPress: () => router.replace('/(auth)/login') }
              ]
            );
>>>>>>> cb58f6e (latest)
          } else {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert("Verification Failed", result.message || "Invalid code. Please try again.");
          }
        }
      } catch (error) {
        console.error('Verification error:', error);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert("Error", "Failed to verify. Please try again.");
      } finally {
        setIsVerifying(false);
      }
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleResend = async () => {
    if (canResend) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      console.log(`Resending OTP to: ${identifier} via ${method}`);
      
      try {
        let response;
        
        if (isReset) {
          response = await requestPasswordReset({
            identifier: identifier
          });
<<<<<<< HEAD
        } else {
          let formattedIdentifier = identifier;
=======
        } else {          let formattedIdentifier = identifier;
>>>>>>> cb58f6e (latest)
          
          if (method === 'phone' && identifier.startsWith('+')) {
            formattedIdentifier = identifier.substring(1);
          }

<<<<<<< HEAD
=======

>>>>>>> cb58f6e (latest)
          response = await resendVerificationCode({
            identifier: formattedIdentifier,
            method: method
          });
        }
        
        if (response.success) {
          startResendTimer();
          setOtp(['', '', '', '', '', '']);
          setInputValue('');
          setCurrentIndex(0);
          Alert.alert("Success", "Verification code sent successfully.");
        } else {
          Alert.alert("Error", response.message || "Failed to resend code. Please try again.");
        }
      } catch (error) {
        console.error("Error resending code:", error);
        Alert.alert("Error", "Failed to resend code. Please try again.");
      }
    }
  };

  const formatIdentifier = (value: string) => {
    if (!value) return '';
    
    if (value.includes('@')) {

      const [username, domain] = value.split('@');
      if (username && domain) {
        const maskedUsername = username.substring(0, 2) + ''.padStart(username.length - 2, '*');
        return `${maskedUsername}@${domain}`;
      }
      return value;
    } else {

      const last4Digits = value.slice(-4);
      return `****${last4Digits}`;
    }
  };

  const handleOtpBoxPress = () => {
    console.log('OTP Box pressed - forcing keyboard to appear');

    if (inputRef.current) {
      inputRef.current.focus();

      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();

          Keyboard.dismiss();
          setTimeout(() => {
            if (inputRef.current) {
              inputRef.current.focus();
            }
          }, 50);
        }
      }, 100);
    }
  };

  const handleBackPress = () => {
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 50);
    router.back();
  };

  return (
    <View className="flex-1 bg-white px-4">

      <TouchableOpacity
        onPress={handleBackPress}
        className="flex-row items-center gap-1 mt-12"
      >
        <Ionicons name="chevron-back" size={18} color="black" />
        <Text className="text-base font-semibold">Back</Text>
      </TouchableOpacity>


      <Text className="text-2xl font-bold mt-10 text-center">
        {verificationTitle}
      </Text>
      <Text className="text-gray-400 mt-2 text-center">
        Enter the OTP sent to {formatIdentifier(identifier)}
      </Text>


      <TextInput
        ref={inputRef}
        value={inputValue}
        onChangeText={handleInputChange}
        keyboardType="number-pad"
        maxLength={6}
        autoFocus={true}
        caretHidden={true}
        className="absolute opacity-0 h-0"
        showSoftInputOnFocus={true}
        onBlur={() => {
          console.log('Input blurred - refocusing');

          setTimeout(() => {
            if (inputRef.current) {
              inputRef.current.focus();
            }
          }, 50);
        }}
      />

      <View className="flex-1" pointerEvents="box-none">

        <TouchableOpacity
          activeOpacity={0.9}
          onPress={handleOtpBoxPress}
          className="w-full"
        >
          <View className="flex-row justify-center gap-3 mt-8">
            {otp.map((digit, index) => (
              <TouchableOpacity
                key={index}
                activeOpacity={0.5}
                onPress={handleOtpBoxPress}
                className={`w-11 h-12 border-2 rounded-lg items-center justify-center ${
                  index === currentIndex ? 'border-primary' :
                  digit ? 'border-primary bg-primary/10' : 'border-gray-200'
                }`}
              >
                <Text className="text-xl font-semibold">{digit}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>


        <View className="flex-row justify-center mt-4">
          <Text className="text-gray-500">Didn't receive code? </Text>
          <TouchableOpacity onPress={handleResend} disabled={!canResend}>
            <Text className={`font-medium ${canResend ? 'text-primary' : 'text-gray-400'}`}>
              {canResend ? 'Resend again' : `Resend in ${timer}s`}
            </Text>
          </TouchableOpacity>
        </View>


        <TouchableOpacity
          onPress={() => handleVerify()}
          className={`mt-auto mb-4 rounded-lg py-4 ${
            otp.every(digit => digit !== '') ? 'bg-primary' : 'bg-primary/50'
          }`}
          disabled={!otp.every(digit => digit !== '') || isVerifying}
        >
          {isVerifying ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text className="text-white text-center text-lg font-medium">
              Verify
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PhoneVerification;
