import React, { useState, useEffect } from "react";
import { View } from "react-native";
import SplashScreen from "../components/SplashScreen";
import { useRouter } from "expo-router";
import { useAuth } from "../context/authContext";

export default function Index() {
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const router = useRouter();
  const { checkOnboardingStatus, isAuthenticated } = useAuth();

  useEffect(() => {
    const checkStatus = async () => {

      const splashTimer = setTimeout(() => {
        setIsSplashVisible(false);
      }, 2000);

      try {

        const hasCompletedOnboarding = await checkOnboardingStatus();
        

        if (hasCompletedOnboarding) {

          if (isAuthenticated) {
            router.replace('/(home)/home');
          } else {
            router.replace('/(auth)/login_selection');
          }
        } else {

          router.replace('/onboarding');
        }
      } catch (error) {
        console.error('Error checking status:', error);

        router.replace('/onboarding');
      }

      return () => clearTimeout(splashTimer);
    };

    checkStatus();
  }, [router, checkOnboardingStatus, isAuthenticated]);

  if (isSplashVisible) {
    return <SplashScreen />;
  }


  return <View className="flex-1 bg-white" />
}