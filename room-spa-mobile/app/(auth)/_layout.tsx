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
          name="signup"
          options={{ headerShown: false }}
        />
      </Stack>
    </UserRoleContext.Provider>
  );
}
