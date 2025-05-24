import { View, Text, Image, TouchableOpacity, Button } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { AntDesign } from '@expo/vector-icons';
import * as Progress from 'react-native-progress';
import * as Haptics from 'expo-haptics';
import { useAuth } from "../context/authContext";
import AsyncStorage from '@react-native-async-storage/async-storage';

import image1 from "../assets/images/onboarding/1.png";
import image2 from "../assets/images/onboarding/2.png";
import image3 from "../assets/images/onboarding/3.png";

const slides = [
  {
    id: 1,
    title: "Anywhere you are",
    description:
      "Book your spa treatment from anywhere, anytime. Professional therapists will come to your location.",
    image: image1,
  },
  {
    id: 2,
    title: "At anytime",
    description:
      "Schedule your massage at a time that works best for you. Available 24/7.",
    image: image2,
  },
  {
    id: 3,
    title: "Book your Spa Expert",
    description:
      "Choose from our certified professional therapists for a relaxing massage experience.",
    image: image3,
  },
];

export default function Onboarding() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const slide = slides[currentIndex];
  const router = useRouter();
  const { setOnboardingDone } = useAuth();

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentIndex((prev) => prev + 1);
  };

  const handleSkip = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);


    await AsyncStorage.setItem('appOnboardingComplete', 'true');
    await setOnboardingDone(true);
<<<<<<< HEAD
    router.push('/(auth)/login_selection');
=======
    router.push('/(auth)/signup_selection');
>>>>>>> cb58f6e (latest)
  };

  const handleGo = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);


    await AsyncStorage.setItem('appOnboardingComplete', 'true');
    await setOnboardingDone(true);
<<<<<<< HEAD
    router.push('/(auth)/login_selection');
=======
    router.push('/(auth)/signup_selection');
>>>>>>> cb58f6e (latest)
  };

  return (
    <View className="flex-1 bg-white p-5 pt-10">
      <TouchableOpacity 
        className="absolute top-14 right-6 z-10"
        onPress={handleSkip}
      >
        <Text className="text-gray-500">Skip</Text>
      </TouchableOpacity>
      
      <View className="flex-1 items-center pt-16">
        <Image
          source={slide.image}
          className="w-80 h-80 rounded-3xl mb-8"
        />
        <Text className="text-3xl font-bold mb-4 text-center">{slide.title}</Text>
        <Text className="text-gray-500 text-center px-5">{slide.description}</Text>
      </View>

      <View className="absolute bottom-16 left-0 right-0 items-center">
        {currentIndex < slides.length - 1 ? (
          <TouchableOpacity
            onPress={handleNext}
            className="items-center justify-center"
          >
            <View className="relative items-center justify-center">
              <Progress.Circle
                size={70}
                progress={(currentIndex + 1) / slides.length}
                showsText={false}
                color="#9E39BF"
                borderWidth={0}
                thickness={3}
                unfilledColor="#EFBCFF"
              />
              <View className="absolute bg-primary rounded-full w-16 h-16 items-center justify-center">
                <AntDesign name="arrowright" size={24} color="white" />
              </View>
            </View>
          </TouchableOpacity>
        ) : (
            <TouchableOpacity 
              className="items-center justify-center"
              onPress={handleGo}
            >
              <Progress.Circle
                size={70}
                progress={(currentIndex + 1) / slides.length}
                showsText={false}
                color="#9E39BF"
                borderWidth={0}
                thickness={3}
                unfilledColor="#EFBCFF"
              />
              <View className="absolute bg-primary rounded-full w-16 h-16 items-center justify-center">
                <Text className="text-white font-semibold">Go</Text>
              </View>
            </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
