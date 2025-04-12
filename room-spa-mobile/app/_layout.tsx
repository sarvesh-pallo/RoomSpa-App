import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import "../global.css"
import React from 'react';
import { Poppins_400Regular, useFonts } from '@expo-google-fonts/poppins';
import SplashScreen from "../components/SplashScreen";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular
  });

  if (!fontsLoaded) {
    return <SplashScreen />;
  }

  return (
    <>
      <Stack screenOptions={{
        headerShown: false,
        contentStyle: { fontFamily: 'Poppins_400Regular' }
      }}>
        <Stack.Screen name="index" options={{ headerShown: false }}/>
        <Stack.Screen name="onboarding" options={{ headerShown: false }}/>
        <Stack.Screen name="auth" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}