import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import "../global.css"
import React from 'react';
import { Poppins_400Regular, useFonts } from '@expo-google-fonts/poppins';
import SplashScreen from "../components/SplashScreen";
import { AuthProvider } from '../context/authContext';
<<<<<<< HEAD
=======
import { View } from 'react-native';
>>>>>>> cb58f6e (latest)

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular
  });

  if (!fontsLoaded) {
    return <SplashScreen />;
  }

  return (
    <AuthProvider>
<<<<<<< HEAD
      <Stack screenOptions={{
        headerShown: false,
        contentStyle: { fontFamily: 'Poppins_400Regular' }
      }}>
        <Stack.Screen name="index" options={{ headerShown: false }}/>
        <Stack.Screen name="onboarding" options={{ headerShown: false }}/>
        <Stack.Screen name="(auth)" options={{ headerShown: false }}/>
        <Stack.Screen name="(home)" options={{ headerShown: false }}/>
      </Stack>
      <StatusBar style="auto" />
=======
      <View style={{ flex: 1 }}>
        <StatusBar style="auto" />
        <Stack screenOptions={{
          headerShown: false,
        }}>
          <Stack.Screen name="index" options={{ headerShown: false }}/>
          <Stack.Screen name="onboarding" options={{ headerShown: false }}/>
          <Stack.Screen name="(auth)" options={{ headerShown: false }}/>
          <Stack.Screen name="(home)" options={{ headerShown: false }}/>
        </Stack>
      </View>
>>>>>>> cb58f6e (latest)
    </AuthProvider>
  );
}