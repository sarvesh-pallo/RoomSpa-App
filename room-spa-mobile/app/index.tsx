import React, { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '../context/authContext';
import { ActivityIndicator, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Index() {
  const { 
    isAuthenticated, 
    isOnboardingDone, 
    userRole, 
<<<<<<< HEAD
    isLoading, 
    checkTherapistOnboardingStatus 
=======
    isLoading,
    checkTherapistOnboardingStatus,
    refreshAccessToken 
>>>>>>> cb58f6e (latest)
  } = useAuth();
  
  const [appOnboardingComplete, setAppOnboardingComplete] = useState<boolean | null>(null);
  const [checkingTherapistStatus, setCheckingTherapistStatus] = useState(false);
<<<<<<< HEAD
=======
  const [validatingToken, setValidatingToken] = useState(true);
>>>>>>> cb58f6e (latest)


  useEffect(() => {
    const checkAppOnboarding = async () => {
      try {
        const value = await AsyncStorage.getItem('appOnboardingComplete');
<<<<<<< HEAD
        setAppOnboardingComplete(value === 'true');
=======
        console.log('App onboarding status:', value);
        if (value === null) {
          setAppOnboardingComplete(false);
        } else {
          setAppOnboardingComplete(value === 'true');
        }
>>>>>>> cb58f6e (latest)
      } catch (error) {
        console.error('Error checking app onboarding status:', error);
        setAppOnboardingComplete(false);
      }
    };
    checkAppOnboarding();
  }, []);


  useEffect(() => {
<<<<<<< HEAD
    const checkTherapistStatus = async () => {
      if (isAuthenticated && userRole?.toLowerCase() === 'therapist' && !isLoading) {
        setCheckingTherapistStatus(true);
        try {

=======
    const validateToken = async () => {

      if (!isAuthenticated || isLoading) {
        setValidatingToken(false);
        return;
      }
      
      try {
        const isValid = await refreshAccessToken();
        if (!isValid) {
          console.log('Token validation failed, but user is not authenticated');
        }
      } catch (error) {

        if (isAuthenticated) {
          console.error('Token validation error:', error);
        }
      } finally {
        setValidatingToken(false);
      }
    };

    validateToken();
  }, [isAuthenticated, isLoading, refreshAccessToken]);


  useEffect(() => {
    const checkTherapistStatus = async () => {
      if (isAuthenticated && userRole?.toLowerCase() === 'therapist' && !isLoading && !validatingToken) {
        setCheckingTherapistStatus(true);
        try {
>>>>>>> cb58f6e (latest)
          await checkTherapistOnboardingStatus();
        } catch (error) {
          console.error('Failed to check therapist status:', error);
        } finally {
          setCheckingTherapistStatus(false);
        }
      }
    };
    
    checkTherapistStatus();
<<<<<<< HEAD
  }, [isAuthenticated, userRole, isLoading, checkTherapistOnboardingStatus]);


  if (isLoading || appOnboardingComplete === null || checkingTherapistStatus) {
=======
  }, [isAuthenticated, userRole, isLoading, validatingToken, checkTherapistOnboardingStatus]);

  if (isLoading || appOnboardingComplete === null || checkingTherapistStatus || validatingToken) {
>>>>>>> cb58f6e (latest)
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#9E39BF" />
      </View>
    );
  }

<<<<<<< HEAD

  if (isAuthenticated) {

    if (isOnboardingDone) {

      if (userRole?.toLowerCase() === 'therapist') {
        return <Redirect href="/(home)/therapist_home" />;
=======
  if (isAuthenticated) {
    if (isOnboardingDone) {
      if (userRole?.toLowerCase() === 'therapist') {
        return <Redirect href="/(home)/(therapist)/therapist_home" />;
>>>>>>> cb58f6e (latest)
      } else {
        return <Redirect href="/(home)/home" />;
      }
    } else {
<<<<<<< HEAD


=======
>>>>>>> cb58f6e (latest)
      if (userRole?.toLowerCase() === 'therapist') {
        return <Redirect href="/(auth)/therapist_onboarding" />;
      } else if (userRole?.toLowerCase() === 'customer') {
        return <Redirect href="/(auth)/customer_onboarding" />;
      }
<<<<<<< HEAD

    }
  }
  

  if (!appOnboardingComplete) {

    return <Redirect href="/onboarding" />;
  } else {

    return <Redirect href="/(auth)/welcome_screen" />;
  }
=======
    }
  }
  
  if (!appOnboardingComplete) {
    return <Redirect href="/onboarding" />;
  } else {
    return <Redirect href="/(auth)/signup_selection" />;
  }
          // return <Redirect href="/(home)/home" />;

>>>>>>> cb58f6e (latest)
}