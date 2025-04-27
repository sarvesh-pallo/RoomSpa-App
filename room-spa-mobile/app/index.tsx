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
    checkTherapistOnboardingStatus 
  } = useAuth();
  
  const [appOnboardingComplete, setAppOnboardingComplete] = useState<boolean | null>(null);
  const [checkingTherapistStatus, setCheckingTherapistStatus] = useState(false);


  useEffect(() => {
    const checkAppOnboarding = async () => {
      try {
        const value = await AsyncStorage.getItem('appOnboardingComplete');
        setAppOnboardingComplete(value === 'true');
      } catch (error) {
        console.error('Error checking app onboarding status:', error);
        setAppOnboardingComplete(false);
      }
    };
    checkAppOnboarding();
  }, []);


  useEffect(() => {
    const checkTherapistStatus = async () => {
      if (isAuthenticated && userRole?.toLowerCase() === 'therapist' && !isLoading) {
        setCheckingTherapistStatus(true);
        try {

          await checkTherapistOnboardingStatus();
        } catch (error) {
          console.error('Failed to check therapist status:', error);
        } finally {
          setCheckingTherapistStatus(false);
        }
      }
    };
    
    checkTherapistStatus();
  }, [isAuthenticated, userRole, isLoading, checkTherapistOnboardingStatus]);


  if (isLoading || appOnboardingComplete === null || checkingTherapistStatus) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#9E39BF" />
      </View>
    );
  }


  if (isAuthenticated) {

    if (isOnboardingDone) {

      if (userRole?.toLowerCase() === 'therapist') {
        return <Redirect href="/(home)/therapist_home" />;
      } else {
        return <Redirect href="/(home)/home" />;
      }
    } else {


      if (userRole?.toLowerCase() === 'therapist') {
        return <Redirect href="/(auth)/therapist_onboarding" />;
      } else if (userRole?.toLowerCase() === 'customer') {
        return <Redirect href="/(auth)/customer_onboarding" />;
      }

    }
  }
  

  if (!appOnboardingComplete) {

    return <Redirect href="/onboarding" />;
  } else {

    return <Redirect href="/(auth)/welcome_screen" />;
  }
}