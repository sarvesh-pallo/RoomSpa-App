import React, { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/authContext';

interface SessionCheckProps {
  children: React.ReactNode;
}

<<<<<<< HEAD
// This component checks the authentication and onboarding status
// and redirects users to the appropriate screens
=======


>>>>>>> cb58f6e (latest)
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
<<<<<<< HEAD
      // In a real app, here you would:
      // 1. Check if the user has a valid token stored
      // 2. Validate the token with your API
      // 3. Get the user's role and onboarding status
      
      // For demo purposes, we'll simulate an API call with a timeout
      setTimeout(() => {
        // Check if we have user data - in a real app this would be from secure storage
=======
      

      setTimeout(() => {

>>>>>>> cb58f6e (latest)
        const isAuthenticated = userData && Object.keys(userData).length > 0;
        
        console.log("Authentication check:", { isAuthenticated, userData, isOnboardingDone });
        
        if (!isAuthenticated) {
<<<<<<< HEAD
          // User is not authenticated, redirect to onboarding
          console.log("Redirecting to onboarding...");
          router.replace('/onboarding');
        } else if (!isOnboardingDone) {
          // User is authenticated but hasn't completed onboarding
=======

          console.log("Redirecting to onboarding...");
          router.replace('/onboarding');
        } else if (!isOnboardingDone) {

>>>>>>> cb58f6e (latest)
          const userRole = userData?.therapistData ? 'Therapist' : 'Customer';
          console.log("Redirecting to role-specific onboarding:", userRole);
          
          if (userRole === 'Customer') {
            router.replace('/(auth)/customer_onboarding');
          } else {
            router.replace('/(auth)/therapist_onboarding');
          }
        } else {
<<<<<<< HEAD
          // User is authenticated and has completed onboarding
=======

>>>>>>> cb58f6e (latest)
          console.log("Redirecting to home...");
          router.replace('/(home)/home');
        }
        
        setChecking(false);
      }, 1000);
    } catch (error) {
      console.error('Error checking session:', error);
      setError('Failed to check authentication status');
<<<<<<< HEAD
      // On error, default to onboarding after a delay
=======

>>>>>>> cb58f6e (latest)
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