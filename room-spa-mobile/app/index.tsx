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
    isLoading,
    checkTherapistOnboardingStatus,
    refreshAccessToken 
  } = useAuth();
  
  const [appOnboardingComplete, setAppOnboardingComplete] = useState<boolean | null>(null);
  const [checkingTherapistStatus, setCheckingTherapistStatus] = useState(false);
  const [validatingToken, setValidatingToken] = useState(true);


  useEffect(() => {
    const checkAppOnboarding = async () => {
      try {
        const value = await AsyncStorage.getItem('appOnboardingComplete');
        console.log('App onboarding status:', value);
        if (value === null) {
          setAppOnboardingComplete(false);
        } else {
          setAppOnboardingComplete(value === 'true');
        }
      } catch (error) {
        console.error('Error checking app onboarding status:', error);
        setAppOnboardingComplete(false);
      }
    };
    checkAppOnboarding();
  }, []);


  useEffect(() => {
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
          console.log('Checking therapist onboarding status from index.tsx');
          const isOnboardingComplete = await checkTherapistOnboardingStatus();
          console.log('Therapist onboarding check result:', isOnboardingComplete);
        } catch (error) {
          console.error('Failed to check therapist status:', error);
        } finally {
          setCheckingTherapistStatus(false);
        }
      }
    };
    
    checkTherapistStatus();
  }, [isAuthenticated, userRole, isLoading, validatingToken, checkTherapistOnboardingStatus]);

  if (isLoading || appOnboardingComplete === null || checkingTherapistStatus || validatingToken) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#9E39BF" />
      </View>
    );
  }

  if (isAuthenticated) {
    if (isOnboardingDone) {
      console.log('User is authenticated and onboarding is complete');
      if (userRole?.toLowerCase() === 'therapist') {
        console.log('Redirecting to therapist home screen');
        return <Redirect href="/(home)/(therapist)/therapist_home" />;
      } else {
        console.log('Redirecting to customer home screen');
        return <Redirect href="/(home)/home" />;
      }
    } else {
      console.log('User is authenticated but onboarding is not complete');
      if (userRole?.toLowerCase() === 'therapist') {
        console.log('Redirecting to therapist onboarding');
        return <Redirect href="/(auth)/therapist_onboarding" />;
      } else if (userRole?.toLowerCase() === 'customer') {
        console.log('Redirecting to customer onboarding');
        return <Redirect href="/(auth)/customer_onboarding" />;
      }
    }
  }
  
  if (!appOnboardingComplete) {
    return <Redirect href="/onboarding" />;
  } else {
    return <Redirect href="/(auth)/signup_selection" />;
  }
          // return <Redirect href="/(home)/home" />;

}