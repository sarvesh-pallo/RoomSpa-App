import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { apiRequestWithRefresh } from './apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Use the environment variable if available, otherwise use a fallback URL
const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('AuthService API_BASE_URL:', API_BASE_URL);

interface RegisterParams {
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

interface LoginParams {
  identifier: string;
  password: string;
}

interface VerifyEmailParams {
  identifier: string;
  verification_token: string;
}

interface VerifyPhoneParams {
  phone_number: string;
  verification_token: string;
}

interface ResetPasswordParams {
  identifier: string;
  new_password: string;
  verification_token: string;
}

interface RequestResetParams {
  identifier: string;
}

interface UpdateProfileParams {
  name?: string;
  email?: string;
  phone_number?: string;
  gender?: string;
  profile_picture?: string;
  address?: Array<{
    id?: number;
    name: string;
    address: string;
    latitude: string;
    longitude: string;
  }>;
}

import { ApiResponse } from './apiClient';

export const registerUser = async (userData: RegisterParams): Promise<ApiResponse> => {
  console.log(`Using API URL: ${API_BASE_URL}/register/`);
  return apiRequestWithRefresh(`${API_BASE_URL}/register/`, 'POST', userData);
};

export const loginUser = async (credentials: LoginParams): Promise<ApiResponse> => {
  const loginResponse = await apiRequestWithRefresh(`${API_BASE_URL}/login/`, 'POST', credentials);
  
  if (loginResponse.success && 
      (loginResponse.access_token || loginResponse.token)) {
    
    console.log('Login successful, fetching user profile');
    
    try {
      const token = loginResponse.access_token || loginResponse.token;
      if (!token) {
        throw new Error('No auth token received from login response');
      }
      const profileResponse = await getUserProfile(token);
      
      if (profileResponse.success && profileResponse.data) {
        console.log('Successfully fetched user profile data');
        loginResponse.data = {
          ...loginResponse.data,
          ...profileResponse.data,
          name: profileResponse.data.name,
          email: profileResponse.data.email,
          phone: profileResponse.data.phone,
          gender: profileResponse.data.gender,
          profileImage: profileResponse.data.profile_picture,
          role: profileResponse.data.role || loginResponse.data?.role
        };
      } else {
        console.log('Failed to fetch user profile data:', profileResponse.message);
      }
    } catch (error) {
      console.error('Error fetching user profile after login:', error);
    }
  }
  
  return loginResponse;
};

export const verifyEmail = async (verificationData: VerifyEmailParams): Promise<ApiResponse> => {
  return apiRequestWithRefresh(`${API_BASE_URL}/verify-email/`, 'POST', verificationData);
};

export const verifyPhone = async (verificationData: VerifyPhoneParams): Promise<ApiResponse> => {
  return apiRequestWithRefresh(`${API_BASE_URL}/verify-phone/`, 'POST', verificationData);
};

export const requestPasswordReset = async (requestData: RequestResetParams): Promise<ApiResponse> => {
  return apiRequestWithRefresh(`${API_BASE_URL}/forgot-password/`, 'POST', requestData);
};

export const resetPassword = async (resetData: ResetPasswordParams): Promise<ApiResponse> => {
  return apiRequestWithRefresh(`${API_BASE_URL}/reset-password/`, 'POST', resetData);
};

export const verifyResetCode = async (data: { identifier: string, verification_token: string }): Promise<ApiResponse> => {
  return apiRequestWithRefresh(`${API_BASE_URL}/verify-email/`, 'POST', data);
};

export const getUserProfile = async (token: string): Promise<ApiResponse> => {
  return apiRequestWithRefresh(`${API_BASE_URL}/user-profile/`, 'GET', undefined, token);
};

export const updateUserProfile = async (profileData: UpdateProfileParams, token: string): Promise<ApiResponse> => {
  return apiRequestWithRefresh(`${API_BASE_URL}/update-profile/`, 'PUT', profileData, token);
};

export const changePassword = async (passwordData: { current_password: string, new_password: string }, token: string): Promise<ApiResponse> => {
  return apiRequestWithRefresh(`${API_BASE_URL}/change-password/`, 'POST', passwordData, token);
};

export const logoutUser = async (token: string, refreshToken?: string): Promise<ApiResponse> => {
  const logoutData = refreshToken ? { refresh_token: refreshToken } : {};
  return apiRequestWithRefresh(`${API_BASE_URL}/logout/`, 'POST', logoutData, token);
};

export const resendVerificationCode = async (data: { identifier: string, method: 'email' | 'phone' }): Promise<ApiResponse> => {

  return apiRequestWithRefresh(`${API_BASE_URL}/register/`, 'POST', {
    ...data, 
    resend: true 
  });
};

export const requestVerification = async (data: { identifier: string, method: 'email' | 'phone' }): Promise<ApiResponse> => {
  return apiRequestWithRefresh(`${API_BASE_URL}/request-verification/`, 'POST', data);
};


export const uploadProfilePicture = async (formData: FormData, token: string): Promise<ApiResponse> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    
    const response = await fetch(`${API_BASE_URL}/upload-profile-picture`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (response.status === 401) {
      const { refreshAccessToken } = require('./apiClient');
      const refreshResult = await refreshAccessToken();
      
      if (refreshResult.success && refreshResult.access_token) {
        const retryResponse = await fetch(`${API_BASE_URL}/upload-profile-picture`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${refreshResult.access_token}`,
            'Content-Type': 'multipart/form-data',
          },
          body: formData,
          signal: controller.signal,
        });
        
        const retryData = await retryResponse.json();
        
        return {
          success: retryResponse.ok,
          message: retryData.message || (retryResponse.ok ? 'Upload successful' : 'Upload failed'),
          data: retryData.data,
          error: !retryResponse.ok ? (retryData.message || 'Upload failed') : undefined
        };
      }
    }
    
    const responseData = await response.json();
    
    return {
      success: response.ok,
      message: responseData.message || (response.ok ? 'Upload successful' : 'Upload failed'),
      data: responseData.data,
      error: !response.ok ? (responseData.message || 'Upload failed') : undefined
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to upload profile picture',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const getUserContactInfo = async (identifier: string): Promise<ApiResponse> => {
  return apiRequestWithRefresh(`${API_BASE_URL}/get-contact-info/`, 'POST', { identifier });
};


interface ApiConnectionResult {
  success: boolean;
  baseUrl: string;
  message: string;
}

export const checkApiConnection = async (): Promise<ApiConnectionResult> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(`${API_BASE_URL}/ping`, {
      method: 'GET',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      return {
        success: true,
        baseUrl: API_BASE_URL,
        message: 'Successfully connected to the API server'
      };
    } else {
      return {
        success: false,
        baseUrl: API_BASE_URL,
        message: `API server responded with status: ${response.status}`
      };
    }
  } catch (error) {
    const tips = [
      `Make sure your backend server is running on ${API_BASE_URL}`,
      'Ensure your mobile device and laptop are on the same network',
      'Check if your laptop firewall is allowing connections on port 8000',
      'Try temporarily disabling your firewall for testing'
    ];
    
    return {
      success: false,
      baseUrl: API_BASE_URL,
      message: `Failed to connect to API: ${error instanceof Error ? error.message : 'Unknown error'}\n\nTroubleshooting tips:\n- ${tips.join('\n- ')}`
    };
  }
};

interface DiagnosticsResult {
  overall: boolean;
  details: {
    ping: boolean;
    register: boolean;
    login: boolean;
  };
  messages: string[];
}

export const runServerDiagnostics = async (): Promise<DiagnosticsResult> => {
  const result: DiagnosticsResult = {
    overall: false,
    details: {
      ping: false,
      register: false,
      login: false
    },
    messages: []
  };

  try {
    const pingController = new AbortController();
    const pingTimeoutId = setTimeout(() => pingController.abort(), 5000);
    
    try {
      const pingResponse = await fetch(`${API_BASE_URL}/ping`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        },
        signal: pingController.signal
      });
      
      clearTimeout(pingTimeoutId);
      result.details.ping = pingResponse.status < 500;
      result.messages.push(`Ping test: ${pingResponse.status} ${pingResponse.statusText}`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      result.messages.push(`Ping test failed: ${msg}`);
    }

    const optionsController = new AbortController();
    const optionsTimeoutId = setTimeout(() => optionsController.abort(), 5000);
    
    try {
      const optionsResponse = await fetch(`${API_BASE_URL}/login/`, {
        method: 'OPTIONS',
        headers: {
          'Accept': 'application/json'
        },
        signal: optionsController.signal
      });
      
      clearTimeout(optionsTimeoutId);
      result.messages.push(`OPTIONS test: ${optionsResponse.status} ${optionsResponse.statusText}`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      result.messages.push(`OPTIONS test failed: ${msg}`);
    }

    const registerController = new AbortController();
    const registerTimeoutId = setTimeout(() => registerController.abort(), 5000);
    
    try {
      const testUser = {
        name: "Test User",
        email: "test@example.com",
        phone_number: "+11234567890",
        gender: "other",
        role: "customer", 
        consent: true,
        password: "password123"
      };

      const registerResponse = await fetch(`${API_BASE_URL}/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(testUser),
        signal: registerController.signal
      });
      
      clearTimeout(registerTimeoutId);
      result.details.register = registerResponse.status < 500;
      result.messages.push(`Register test: ${registerResponse.status} ${registerResponse.statusText}`);
      
      try {
        const responseData = await registerResponse.json();
        if (responseData.message) {
          result.messages.push(`Register message: ${responseData.message}`);
        }
      } catch {

      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      result.messages.push(`Register test failed: ${msg}`);
    }

    const loginController = new AbortController();
    const loginTimeoutId = setTimeout(() => loginController.abort(), 5000);

    try {
      const testLogin = {
        identifier: "test@example.com",
        password: "password123"
      };

      const loginResponse = await fetch(`${API_BASE_URL}/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(testLogin),
        signal: loginController.signal
      });
      
      clearTimeout(loginTimeoutId);
      result.details.login = loginResponse.status < 500;
      result.messages.push(`Login test: ${loginResponse.status} ${loginResponse.statusText}`);
      
      try {
        const responseData = await loginResponse.json();
        if (responseData.message) {
          result.messages.push(`Login message: ${responseData.message}`);
        }
      } catch {

      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      result.messages.push(`Login test failed: ${msg}`);
    }

    result.overall = result.details.ping && (result.details.register || result.details.login);
    return result;
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    result.messages.push(`Diagnostics failed: ${msg}`);
    return result;
  }
};

export const getStoredAuthToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('authToken');
  } catch (error) {
    console.error('Error getting stored auth token:', error);
    return null;
  }
};

export const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const refreshToken = await AsyncStorage.getItem('refreshToken');
    if (!refreshToken) {
      return null;
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh-token/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) {
      throw new Error('Token refresh failed');
    }

    const data = await response.json();
    await AsyncStorage.setItem('authToken', data.access_token);
    return data.access_token;
  } catch (error) {
    console.error('Error refreshing access token:', error);
    return null;
  }
};

export const getIsoFromCallingCode = (callingCodeDigits: string): string => {
  const callingCodeToIso: Record<string, string> = {
    '1': 'us',
    '44': 'gb',
    '61': 'au',
    '64': 'nz',
    '66': 'th',
    '81': 'jp',
    '82': 'kr',
    '91': 'in',
    '86': 'cn',
    '49': 'de',
    '33': 'fr',
    '39': 'it',
    '34': 'es',
    '7': 'ru',
    '55': 'br',
    '52': 'mx',
    '971': 'ae',
    '65': 'sg',
    '60': 'my',
  };
  return callingCodeToIso[callingCodeDigits] || 'un';
};

export const getCountryNameFromCallingCode = (callingCodeDigits: string): string => {
  const codeToName: Record<string, string> = {
    '1': 'United States',
    '44': 'United Kingdom',
    '61': 'Australia',
    '64': 'New Zealand',
    '66': 'Thailand',
    '81': 'Japan',
    '82': 'South Korea',
    '91': 'India',
    '86': 'China',
    '49': 'Germany',
    '33': 'France',
    '39': 'Italy',
    '34': 'Spain',
    '7': 'Russia',
    '55': 'Brazil',
    '52': 'Mexico',
    '971': 'UAE',
    '65': 'Singapore',
    '60': 'Malaysia',
  };
  return codeToName[callingCodeDigits] || 'Unknown';
};