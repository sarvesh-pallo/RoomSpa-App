import React, { useState, useEffect } from "react";
import { View } from "react-native";
import SplashScreen from "../components/SplashScreen";
import { useRouter } from "expo-router";


export default function Index() {
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsSplashVisible(false);
      router.replace("/onboarding"); 
    }, 2000);

    return () => clearTimeout(timer);
  }, [router]);

  if (isSplashVisible) {
    return <SplashScreen />;
  }

  return <View className="flex-1 bg-white" />;
}
