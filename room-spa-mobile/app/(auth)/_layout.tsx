import React, { createContext, useContext, useState } from 'react';
import { Stack } from 'expo-router';

// Create context for user role
export const UserRoleContext = createContext<{
  userRole: string | null;
  setUserRole: (role: string) => void;
}>({
  userRole: null,
  setUserRole: () => {},
});

// Custom hook to use user role
export const useUserRole = () => useContext(UserRoleContext);

export default function AuthLayout() {
  const [userRole, setUserRole] = useState<string | null>(null);

  return (
    <UserRoleContext.Provider value={{ userRole, setUserRole }}>
      <Stack>
        <Stack.Screen 
          name="login_selection"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="welcome_screen"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="login"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="sign_in"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="signup"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="phone_verification"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="set_password"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="forgot_password"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="verify_reset_code"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="set_new_password"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="customer_onboarding"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="therapist_onboarding"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="verification_email_phone"
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="signup_verification_method"
          options={{ headerShown: false }}
        />
      </Stack>
    </UserRoleContext.Provider>
  );
}
