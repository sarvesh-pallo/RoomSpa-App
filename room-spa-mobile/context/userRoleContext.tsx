import React, { createContext, useContext } from 'react';

interface UserRoleContextType {
  userRole: string | null;
  setUserRole: (role: string) => void;
}

export const UserRoleContext = createContext<UserRoleContextType>({
  userRole: null,
  setUserRole: () => {},
});

export const useUserRole = () => useContext(UserRoleContext);
