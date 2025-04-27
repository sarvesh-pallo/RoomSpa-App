import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  storeAuthToken, getAuthToken, removeAuthToken,
  storeUserData, getUserData, removeUserData,
  storeOnboardingState, getOnboardingState,
  storeRefreshToken, getRefreshToken, storeTokens
} from '../services/storageService';
import { loginUser, registerUser, verifyEmail } from '@/services/authService';
import { API_BASE_URL } from '@env';

interface Country {
  name: string;
  flag: string;
  callingCode: string;
}

interface Address {
  street: string;
  city: string;
  district: string;
  country: string;
}

interface TherapistData {
  address?: string;
  serviceRadius?: string;
  pictures?: {
    profilePicture: string | null;
    additionalPictures: (string | null)[];
    certificate: string | null;
    nationalId: string | null;
  };
  services?: string[];
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    swiftCode: string;
  };
  status?: 'pending' | 'approved' | 'rejected';
}

interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

interface UserData {
  name?: string;
  email?: string;
  phone?: string;
  gender?: string;
  country?: Country;
  profileImage?: string | null;
  address?: Address;
  therapistData?: TherapistData;
  location?: UserLocation;
  role?: string;
}

interface LoginCredentials {
  identifier: string;
  password: string;
}

interface RegisterData {
  name: string;
  email: string;
  phone_number: string;
  gender: string;
  role: string;
  consent: boolean;
  password: string;
}

interface VerifyEmailData {
  identifier: string;
  verification_token: string;
}

interface AuthContextType {
  isOnboardingDone: boolean;
  setOnboardingDone: (done: boolean) => void;
  userData: UserData;
  setUserData: (data: Partial<UserData>) => void;
  selectedCountry: Country;
  setSelectedCountry: (country: Country) => void;
  isLocationEnabled: boolean;
  setLocationEnabled: (enabled: boolean) => void;
  requestLocationPermission: () => Promise<boolean>;
  updateUserLocation: () => Promise<void>;
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
  authToken: string | null;
  refreshToken: string | null;
  setAuthToken: (token: string | null) => void;
  setRefreshToken: (token: string | null) => void;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; message: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; message: string }>;
  verifyUserEmail: (data: VerifyEmailData) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  refreshAccessToken: () => Promise<boolean>;
  isLoading: boolean;
  userRole: string | null;
  setUserRole: (role: string | null) => void;
  checkOnboardingStatus: () => Promise<boolean>;
  checkTherapistOnboardingStatus: () => Promise<boolean>;
}

export const AuthContext = createContext<AuthContextType>({
  isOnboardingDone: false,
  setOnboardingDone: () => {},
  userData: {},
  setUserData: () => {},
  selectedCountry: {
    name: 'Thailand',
    flag: 'https://flagcdn.com/w320/th.png',
    callingCode: '+66'
  },
  setSelectedCountry: () => {},
  isLocationEnabled: false,
  setLocationEnabled: () => {},
  requestLocationPermission: async () => false,
  updateUserLocation: async () => {},
  isAuthenticated: false,
  setIsAuthenticated: () => {},
  authToken: null,
  refreshToken: null,
  setAuthToken: () => {},
  setRefreshToken: () => {},
  login: async () => ({ success: false, message: 'Not implemented' }),
  register: async () => ({ success: false, message: 'Not implemented' }),
  verifyUserEmail: async () => ({ success: false, message: 'Not implemented' }),
  logout: async () => {},
  refreshAccessToken: async () => false,
  isLoading: false,
  userRole: null,
  setUserRole: () => {},
  checkOnboardingStatus: async () => false,
  checkTherapistOnboardingStatus: async () => false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [isOnboardingDone, setOnboardingDoneState] = useState<boolean>(false);
  const [userData, setUserDataState] = useState<UserData>({});
  const [selectedCountry, setSelectedCountry] = useState<Country>({
    name: 'Thailand',
    flag: 'https://flagcdn.com/w320/th.png',
    callingCode: '+66'
  });
  const [isLocationEnabled, setLocationEnabled] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authToken, setAuthTokenState] = useState<string | null>(null);
  const [refreshToken, setRefreshTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const initAuthState = async () => {
      try {
        const token = await getAuthToken();
        const refresh = await getRefreshToken();
        
        if (token) {
          setAuthTokenState(token);
          setIsAuthenticated(true);
          
          if (refresh) {
            setRefreshTokenState(refresh);
          }
          
          const storedUserData = await getUserData();
          if (storedUserData) {
            setUserDataState(storedUserData);
            setUserRole(storedUserData.role || null);
          }
        }

        const onboardingCompleted = await getOnboardingState();
        setOnboardingDoneState(onboardingCompleted);
      } catch (error) {
        console.error('Failed to initialize auth state:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuthState();
  }, []);

  const setOnboardingDone = async (done: boolean) => {
    setOnboardingDoneState(done);
    await storeOnboardingState(done);
  };

  const setUserData = async (data: Partial<UserData>) => {
    const updatedData = { ...userData, ...data };
    setUserDataState(updatedData);
    await storeUserData(updatedData);
  };

  const setAuthToken = async (token: string | null) => {
    setAuthTokenState(token);
    if (token) {
      await storeAuthToken(token);
    }
  };

  const setRefreshToken = async (token: string | null) => {
    setRefreshTokenState(token);
    if (token) {
      await storeRefreshToken(token);
    }
  };

  const checkOnboardingStatus = async (): Promise<boolean> => {
    try {
      const status = await getOnboardingState();
      setOnboardingDoneState(status);
      return status;
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      return false;
    }
  };
  
  const requestLocationPermission = async (): Promise<boolean> => {
    try {
      console.log('Location permission requested (mock implementation)');
      setLocationEnabled(true);
      return true;
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return false;
    }
  };

  const updateUserLocation = async (): Promise<void> => {
    try {
      console.log('Updating user location (mock implementation)');
      const mockLatitude = 13.7563 + (Math.random() - 0.5) * 0.01;
      const mockLongitude = 100.5018 + (Math.random() - 0.5) * 0.01;
      
      console.log('Mock location generated:', {
        lat: mockLatitude,
        lng: mockLongitude
      });
      
      setUserData({
        location: {
          latitude: mockLatitude,
          longitude: mockLongitude,
          accuracy: 10,
        },
      });
      
      setLocationEnabled(true);
    } catch (error) {
      console.error('Error getting current location:', error);
    }
  };

  const refreshAccessToken = async (): Promise<boolean> => {
    if (!refreshToken) return false;
    
    try {
      const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refresh: refreshToken
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.access) {
          await setAuthToken(data.access);
          return true;
        }
      }
      
      if (response.status === 401) {
        await logout();
      }
      
      return false;
    } catch (error) {
      console.error('Error refreshing token:', error);
      return false;
    }
  };

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response = await loginUser(credentials);
      
      if (response.success) {
        // Store and set the tokens if they are available
        if (response.access_token && response.refresh_token) {
          await storeTokens(response.access_token, response.refresh_token);
          setAuthTokenState(response.access_token);
          setRefreshTokenState(response.refresh_token);
          setIsAuthenticated(true);
        } 
        else if (response.token) {
          await storeAuthToken(response.token);
          setAuthTokenState(response.token);
          setIsAuthenticated(true);
        }
        
        // Update the user data if available
        if (response.data) {
          await setUserData({
            ...userData,
            name: response.data.name,
            email: response.data.email,
            phone: response.data.phone_number,
            gender: response.data.gender,
            role: response.data.role,
          });
          
          // Set the user role
          if (response.data.role) {
            setUserRole(response.data.role);
          }
          
          // Check if onboarding is completed
          if (response.data.is_onboarding_completed !== undefined) {
            await setOnboardingDone(response.data.is_onboarding_completed);
          } else {
            // If not explicitly defined, check if we have enough data to consider onboarding complete
            const isOnboardingDoneDefault = !!(response.data.address || 
              (response.data.role?.toLowerCase() === 'therapist' && response.data.therapist_profile_completed));
            await setOnboardingDone(isOnboardingDoneDefault);
          }
        }
        
        return { success: true, message: response.message };
      }
      
      return { 
        success: false, 
        message: response.error || 'Login failed. Please check your credentials.' 
      };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'An unexpected error occurred' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData) => {
    setIsLoading(true);
    try {
      const response = await registerUser(data);
      
      if (response.success) {
        if (response.access_token && response.refresh_token) {
          await storeTokens(response.access_token, response.refresh_token);
          setAuthTokenState(response.access_token);
          setRefreshTokenState(response.refresh_token);
          setIsAuthenticated(true);
        }
        else if (response.token) {
          await storeAuthToken(response.token);
          setAuthTokenState(response.token);
          setIsAuthenticated(true);
        }
        
        if (response.data) {
          await setUserData({
            name: data.name,
            email: data.email,
            phone: data.phone_number,
            gender: data.gender,
            role: data.role,
            ...response.data
          });
          
          setUserRole(data.role);
        }
        
        return { success: true, message: response.message };
      }
      
      return { 
        success: false, 
        message: response.error || 'Registration failed. Please try again.' 
      };
    } catch (error) {
      console.error('Registration error:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'An unexpected error occurred' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyUserEmail = async (data: VerifyEmailData) => {
    setIsLoading(true);
    try {
      const response = await verifyEmail(data);
      
      if (response.success) {
        if (response.access_token && response.refresh_token) {
          await storeTokens(response.access_token, response.refresh_token);
          setAuthTokenState(response.access_token);
          setRefreshTokenState(response.refresh_token);
          setIsAuthenticated(true);
        }
        else if (response.token) {
          await storeAuthToken(response.token);
          setAuthTokenState(response.token);
          setIsAuthenticated(true);
        }
        
        if (response.data) {
          await setUserData({
            ...userData,
            ...response.data
          });
        }
        
        return { success: true, message: response.message };
      }
      
      return { 
        success: false, 
        message: response.error || 'Email verification failed. Please try again.' 
      };
    } catch (error) {
      console.error('Email verification error:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'An unexpected error occurred' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      // Note: We intentionally don't clear the 'appOnboardingComplete' flag in AsyncStorage
      // so users don't have to go through app onboarding again after logging out
      
      await removeAuthToken();
      await removeUserData();
      setAuthTokenState(null);
      setRefreshTokenState(null);
      setIsAuthenticated(false);
      setUserDataState({});
      
      // Only reset role-specific onboarding status, not app onboarding
      await storeOnboardingState(false);
      setOnboardingDoneState(false);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkTherapistOnboardingStatus = async (): Promise<boolean> => {
    if (!authToken || userRole?.toLowerCase() !== 'therapist') {
      return false;
    }

    try {
      // Check therapist location data
      const locationResponse = await fetch(`${API_BASE_URL}/therapist/location/`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
      });

      // Check therapist pictures data
      const picturesResponse = await fetch(`${API_BASE_URL}/therapist/pictures/`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
      });

      let locationData;
      let picturesData;
      
      // Try to parse responses as JSON
      try {
        if (locationResponse.ok) {
          locationData = await locationResponse.json();
        }
      } catch (e) {
        console.error('Error parsing location response:', e);
      }

      try {
        if (picturesResponse.ok) {
          picturesData = await picturesResponse.json();
        }
      } catch (e) {
        console.error('Error parsing pictures response:', e);
      }

      // If both responses are empty or failed, therapist onboarding is not complete
      const isLocationComplete = locationData && Object.keys(locationData).length > 0;
      const isPicturesComplete = picturesData && Object.keys(picturesData).length > 0;
      
      const isOnboardingComplete = isLocationComplete && isPicturesComplete;
      
      // Update the onboarding state
      if (!isOnboardingComplete) {
        await setOnboardingDone(false);
      } else {
        await setOnboardingDone(true);
      }
      
      return isOnboardingComplete;
    } catch (error) {
      console.error('Error checking therapist onboarding status:', error);
      return false;
    }
  };
  
  return (
    <AuthContext.Provider 
      value={{ 
        isOnboardingDone, 
        setOnboardingDone,
        userData, 
        setUserData, 
        selectedCountry, 
        setSelectedCountry,
        isLocationEnabled,
        setLocationEnabled,
        requestLocationPermission,
        updateUserLocation,
        isAuthenticated,
        setIsAuthenticated,
        authToken,
        refreshToken,
        setAuthToken,
        setRefreshToken,
        login,
        register,
        verifyUserEmail,
        logout,
        refreshAccessToken,
        isLoading,
        userRole,
        setUserRole,
        checkOnboardingStatus,
        checkTherapistOnboardingStatus
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};