import React, { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/authContext';

interface SessionCheckProps {
  children: React.ReactNode;
}



const SessionCheck: React.FC<SessionCheckProps> = ({ children }) => {
  const router = useRouter();
  const { isOnboardingDone, userData } = useAuth();
  const [checking, setChecking] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      console.log("Starting session check...");
      

      setTimeout(() => {

        const isAuthenticated = userData && Object.keys(userData).length > 0;
        
        console.log("Authentication check:", { isAuthenticated, userData, isOnboardingDone });
        
        if (!isAuthenticated) {

          console.log("Redirecting to onboarding...");
          router.replace('/onboarding');
        } else if (!isOnboardingDone) {

          const userRole = userData?.therapistData ? 'Therapist' : 'Customer';
          console.log("Redirecting to role-specific onboarding:", userRole);
          
          if (userRole === 'Customer') {
            router.replace('/(auth)/customer_onboarding');
          } else {
            router.replace('/(auth)/therapist_onboarding');
          }
        } else {
          console.log("Redirecting to home...");
          router.replace('/(home)/home');
        }
        
        setChecking(false);
      }, 1000);
    } catch (error) {
      console.error('Error checking session:', error);
      setError('Failed to check authentication status');
      setTimeout(() => {
        router.replace('/onboarding');
        setChecking(false);
      }, 2000);
    }
  };

  if (checking) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#9E39BF" />
        {error && <Text className="mt-4 text-red-500">{error}</Text>}
      </View>
    );
  }

  return <>{children}</>;
};

export default SessionCheck;