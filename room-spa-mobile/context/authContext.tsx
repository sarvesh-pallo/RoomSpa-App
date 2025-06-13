import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  storeAuthToken, getAuthToken, removeAuthToken, clearAuthTokens,
  storeUserData, getUserData, removeUserData, clearAllData,
  storeOnboardingState, getOnboardingState,
  storeRefreshToken, getRefreshToken, storeTokens
} from '../services/storageService';
import { registerUser, verifyEmail, loginUser, getIsoFromCallingCode, getCountryNameFromCallingCode } from '../services/authService';
import { refreshAccessToken as refreshTokenService, verifyToken, initializeAuth } from '../services/tokenService';
import { TokenManager } from '../services/tokenManager';
import { EXPO_PUBLIC_API_BASE_URL } from '@env';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('AuthContext API_BASE_URL:', API_BASE_URL);

interface Country {
  name: string;
  flag: string;
  callingCode: string;
}

interface Address {
  id?: number;
  name?: string;
  address: string;
  latitude: string;
  longitude: string;
}

interface TherapistData {
  address?: string;
  serviceRadius?: string;
  pictures?: {
    profile_picture: string | null;
    more_pictures: (string | null)[];
    certificate: string | null;
    national_id: string | null;
  };  services?: Record<string, number>;
  bankDetails?: {
    bank_name: string;
    account_number: string;
    swift_code: string;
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
  phone_number?: string;
  country_code?: number;
  number?: number;
  gender?: string;
  country?: Country;
  profileImage?: string | null;
  address?: Address[];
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
  country_code: number;
  number: number;
  gender: string;
  role: string;
  consent: boolean;
  password: string;
  verification_method: string;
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
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; message: string; needsOnboarding?: boolean }>;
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
  const [userData, setUserDataState] = useState<UserData>({
    name: '',
    email: '',
    phone: '',
    gender: '',
    profileImage: null,
    role: '',    address: [{
      name: 'Home',
      address: '',
      latitude: '0',
      longitude: '0'
    }]
  });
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
  const [userRole, setUserRole] = useState<string | null>(null);  useEffect(() => {
    const initAuthState = async () => {
      try {
        const { token, refresh, isValid } = await initializeAuth();
        
        if (token && isValid) {
          setAuthTokenState(token);
          setRefreshTokenState(refresh);
          setIsAuthenticated(true);

          const storedUserData = await getUserData();
          if (storedUserData) {

            if (storedUserData.phone) {
              const phoneNumber = storedUserData.phone;
              if (phoneNumber.startsWith('+')) {
                const actualPhoneNumber = phoneNumber.slice(-10);
                const countryCode = phoneNumber.slice(0, phoneNumber.length - 10);
                
                if (countryCode) {
                  const flagUrl = `https://flagcdn.com/w320/${getIsoFromCallingCode(countryCode.replace('+', ''))}.png`;
                  setSelectedCountry({
                    name: getCountryNameFromCallingCode(countryCode.replace('+', '')),
                    flag: flagUrl,
                    callingCode: countryCode
                  });
                }
              }
              setUserDataState({
                ...storedUserData,
                phone: phoneNumber
              });
            }
          }
          setUserRole(storedUserData?.role || null);
        } else {
          setAuthTokenState(null);
          setRefreshTokenState(null);
          setIsAuthenticated(false);
          setUserDataState({});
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
    console.log('Setting user data:', data);
    let updatedData = { ...userData, ...data };    if (updatedData.phone_number) {
      updatedData.phone = updatedData.phone_number;
    } else if (updatedData.phone && !updatedData.phone.startsWith('+')) {
      if (updatedData.country_code) {
        updatedData.phone = `+${updatedData.country_code}${updatedData.phone.slice(-10)}`;
      } else if (selectedCountry.callingCode) {
        const code = selectedCountry.callingCode.replace('+', '');
        updatedData.phone = `+${code}${updatedData.phone.slice(-10)}`;
      }
    }
    
    setUserDataState(updatedData);
    await storeUserData(updatedData);
    console.log('Updated user data stored:', updatedData);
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
  };  const refreshAccessToken = async (): Promise<boolean> => {
    try {
      if (!isAuthenticated) {
        return false;
      }

      const tokenManager = TokenManager.getInstance();
      const validationResult = await tokenManager.validateAndRefreshToken();
      
      if (validationResult.isValid && validationResult.token) {
        setAuthTokenState(validationResult.token);
        return true;
      }

      setIsAuthenticated(false);
      setAuthTokenState(null);
      setRefreshTokenState(null);
      return false;
    } catch (error) {
      console.error('Error refreshing token:', error);
      return false;
    }
  };
  const checkUserProfile = async (inputToken: string) => {
    try {
      const tokenManager = TokenManager.getInstance();
      const validationResult = await tokenManager.validateAndRefreshToken();
      
      if (!validationResult.isValid || !validationResult.token) {
        setIsAuthenticated(false);
        return { hasProfile: false };
      }

      const token = validationResult.token;

      const response = await fetch(`${API_BASE_URL}/user-profile/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });      if (response.status === 401) {
        console.log('Token expired during profile check, attempting refresh...');
        const refreshResult = await refreshAccessToken();
        if (refreshResult) {
          const newToken = await getAuthToken();
          if (newToken) {
            console.log('Token refreshed successfully, retrying profile check...');
            return checkUserProfile(newToken);
          }
        }
        console.log('Token refresh failed during profile check');
        return { hasProfile: false, tokenError: true };
      }

      if (!response.ok) {
        console.error('Error fetching user profile:', response.status);
        return { hasProfile: false };
      }

      const profileData = await response.json();
      console.log('User profile data:', profileData);
      
      const hasProfile = profileData && 
        ((profileData.user && profileData.user.gender) || 
         (profileData.gender && profileData.gender.length > 0));
      
      const isOnboardingRequired = profileData.is_onboarding_required === true;

      if (hasProfile) {
        const userData = profileData.user || profileData;
        const mappedProfileData = {
          name: userData.name,
          email: userData.email,
          phone: userData.phone_number || userData.phone,
          gender: userData.gender,
          profileImage: profileData.pictures?.profile_picture || userData.profile_picture,
          role: userData.role
        };

        if (profileData.role?.toLowerCase() === 'customer') {
          const addressResponse = await fetch(`${API_BASE_URL}/customer/address/`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Accept': 'application/json'
            }
          });

          if (addressResponse.status === 404) {
            return { 
              hasProfile: true, 
              hasAddress: false,
              profileData: mappedProfileData 
            };
          }

          if (addressResponse.status === 401) {
            const refreshResult = await refreshAccessToken();
            if (refreshResult) {
              return checkUserProfile(token);
            }
            return { 
              hasProfile: true, 
              hasAddress: false,
              profileData: mappedProfileData 
            };
          }

          const addressData = await addressResponse.json();
          return { 
            hasProfile: true, 
            hasAddress: addressData && addressData.address && Object.keys(addressData.address).length > 0,
            profileData: mappedProfileData,
            addressData: addressData.address,
            isOnboardingRequired: isOnboardingRequired
          };
        }

        return { 
          hasProfile: true, 
          hasAddress: true,
          profileData: mappedProfileData,
          isOnboardingRequired: isOnboardingRequired
        };
      }

      return { 
        hasProfile: false,
        isOnboardingRequired: true
      };
    } catch (error) {
      console.error('Error checking user profile:', error);
      return { hasProfile: false };
    }
  };  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response = await loginUser(credentials);
        if (response.success && (response.access_token || response.token)) {        
          const tokenToVerify = response.access_token || response.token;
        if (!tokenToVerify) {
          return { success: false, message: 'No token received from server.' };
        }

        const refreshTokenValue = response.refresh_token;
          // Store tokens only once and wait for it to complete
        await storeTokens(tokenToVerify, refreshTokenValue || '');
        console.log('Tokens stored successfully');
        
        // Set token state in memory
        setAuthTokenState(tokenToVerify);
        setRefreshTokenState(refreshTokenValue || null);
        
        // For fresh logins, we can skip the server verification and trust the token we just received
        // Pass true to skipServerVerification since this is a fresh login
        const isValid = await verifyToken(tokenToVerify, true);
        if (!isValid) {
          console.error('Initial token validation failed');
          await clearAuthTokens();
          return { success: false, message: 'Token validation failed. Please try again.' };
        }
        
        console.log('Token is valid, setting authenticated state');
        // Now that we have a valid token, set authenticated state
        setIsAuthenticated(true);

        const profileData = response.data;
        const actualRole = profileData?.role?.toLowerCase();
        const selectedRole = userRole?.toLowerCase();

        if (actualRole && selectedRole && actualRole !== selectedRole) {
          await removeAuthToken();
          await removeUserData();
          setAuthTokenState(null);
          setRefreshTokenState(null);
          setIsAuthenticated(false);
          return {
            success: false,
            message: `Role mismatch. You selected ${selectedRole} but this account is registered as a ${actualRole}.`
          };
        }

        if (profileData?.role) {
          setUserRole(profileData.role);
        }          
        const profileCheck = await checkUserProfile(tokenToVerify);
        
        if (profileCheck.profileData) {
          const updatedUserData: Partial<UserData> = {
            ...response.data,
            ...profileCheck.profileData,
            address: profileCheck.addressData
          };
          await setUserData(updatedUserData);
        } else if (response.data) {
          const baseUserData: Partial<UserData> = {
            name: response.data.name,
            email: response.data.email,
            phone: response.data.phone,
            gender: response.data.gender,
            role: response.data.role,
            profileImage: response.data.profileImage
          };
          await setUserData(baseUserData);
        }


        const needsOnboarding = profileCheck.isOnboardingRequired === true;

        await setOnboardingDone(!needsOnboarding);
        return { 
          success: true, 
          message: 'Login successful', 
          needsOnboarding: needsOnboarding
        };
      }

      return { 
        success: false, 
        message: response.message || 'Login failed' 
      };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: 'Network error occurred' 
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
          const formattedPhone = `+${data.country_code}${data.number}`;
          
          await setUserData({
            name: data.name,
            email: data.email,
            phone: formattedPhone,
            country_code: data.country_code,
            number: data.number,
            gender: data.gender,
            role: data.role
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
  };  const logout = async () => {
    setIsLoading(true);
    try {
      if (authToken && refreshToken) {
        try {
          await fetch(`${API_BASE_URL}/logout/`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${authToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refresh_token: refreshToken })
          });
        } catch (error) {
          console.error('API logout error:', error);
        }
      }

      await clearAuthTokens();
      await clearAllData();
      
      setAuthTokenState(null);
      setRefreshTokenState(null);
      setIsAuthenticated(false);
      setUserDataState({
        name: '',
        email: '',
        phone: '',
        gender: '',
        profileImage: null,
        role: '',
        address: [{
          name: 'Home',
          address: '',
          latitude: '0',
          longitude: '0'
        }]
      });
      await storeOnboardingState(false);
      setOnboardingDoneState(false);
      setUserRole(null);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };  const validateAndRefreshAuthToken = async (token: string): Promise<string | null> => {
    const isValid = await verifyToken(token);
    if (!isValid) {
      const refreshResult = await refreshAccessToken();
      if (refreshResult) {
        const newToken = await getAuthToken();
        return newToken;
      }
      return null;
    }
    return token;
  };  const checkTherapistOnboardingStatus = async (): Promise<boolean> => {
    if (!authToken || userRole?.toLowerCase() !== 'therapist') {
      return false;
    }

    try {
      console.log('Checking therapist onboarding status...');
      

      const onboardingStatus = await getOnboardingState();
      console.log('Onboarding status from storage:', onboardingStatus);
      
      if (onboardingStatus === true) {
        console.log('Onboarding status from storage: done - using cached value');
        await setOnboardingDone(true);
        return true;
      }
      
      const tokenManager = TokenManager.getInstance();
      const validationResult = await tokenManager.validateAndRefreshToken();
      
      if (!validationResult.isValid || !validationResult.token) {
        console.error('Token validation failed in checkTherapistOnboardingStatus');
        return false;
      }

      const token = validationResult.token;


      const profileResponse = await fetch(`${API_BASE_URL}/therapist/profile/`, {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        }
      });

      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        console.log('Therapist profile data:', profileData);
        

        if (profileData.is_onboarding_required === false) {
          console.log('API indicates onboarding is not required');
          await setOnboardingDone(true);
          return true;
        }
        

        if (profileData.is_onboarding_required === true) {
          console.log('API explicitly confirms onboarding is required');
          await setOnboardingDone(false);
          return false;
        }
      }
      
     
      
      console.log('Checking therapist endpoints for existing data...');
      
      const [locationResponse, picturesResponse, servicesResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/therapist/location/`, {
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
          }
        }),
        fetch(`${API_BASE_URL}/therapist/pictures/`, {
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
          }
        }),
        fetch(`${API_BASE_URL}/therapist/services/`, {
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
          }
        })
      ]);

      let locationData;
      let picturesData;
      let servicesData;
      
      try {
        if (locationResponse.ok) {
          locationData = await locationResponse.json();
          console.log('Location data found:', !!locationData);
        }
      } catch (e) {
        console.error('Error parsing location response:', e);
      }

      try {
        if (picturesResponse.ok) {
          picturesData = await picturesResponse.json();
          console.log('Pictures data found:', !!picturesData);
        }
      } catch (e) {
        console.error('Error parsing pictures response:', e);
      }
      
      try {
        if (servicesResponse.ok) {
          servicesData = await servicesResponse.json();
          console.log('Services data found:', !!servicesData);
        }
      } catch (e) {
        console.error('Error parsing services response:', e);
      }

      const isLocationComplete = locationData && Object.keys(locationData).length > 0;
      const isPicturesComplete = picturesData && Object.keys(picturesData).length > 0;
      const isServicesComplete = servicesData && Object.keys(servicesData).length > 0;
      

      const isOnboardingComplete = isLocationComplete && isPicturesComplete && isServicesComplete;
      console.log('Onboarding completion based on data check:', isOnboardingComplete);
      
      await setOnboardingDone(isOnboardingComplete);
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