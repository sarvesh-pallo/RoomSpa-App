import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { getAuthToken, getRefreshToken, storeTokens, clearAuthTokens } from './storageService';
import { refreshAccessToken as refreshTokenService, verifyToken } from './tokenService';
import { Alert } from 'react-native';
import { router } from 'expo-router';


const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';

export interface ApiResponse {
  success: boolean;
  message: string;
  data?: {
    name?: string;
    email?: string;
    phone?: string;
    gender?: string;
    role?: string;
    profileImage?: string | null;
    profile_picture?: string;
    [key: string]: any;
  };
  error?: string;
  token?: string;
  access_token?: string;
  refresh_token?: string;
  resetToken?: string;
  role?: string;
  needsOnboarding?: boolean;
  baseUrl?: string;
}

interface RefreshTokenResponse {
  success: boolean;
  access_token?: string;
  message?: string;
  error?: string;
}

let isRedirectingToLogin = false;

export const redirectToLogin = () => {
  if (isRedirectingToLogin) {
    return;
  }
  isRedirectingToLogin = true;
  
  Alert.alert(
    "Authentication Error",
    "Your session has expired. Please log in again.",
    [
      {
        text: "OK",
        onPress: async () => {
          try {
            await clearAuthTokens();
            router.replace("/(auth)/login");
          } catch (error) {
            console.error("Error clearing tokens:", error);
            router.replace("/(auth)/login");
          } finally {
            setTimeout(() => {
              isRedirectingToLogin = false;
            }, 1000);
          }
        }
      }
    ]
  );
};


export const refreshAccessToken = async (): Promise<RefreshTokenResponse> => {
  try {
    const refreshToken = await getRefreshToken();
      if (!refreshToken) {
      return {
        success: false,
        error: 'No refresh token available'
      };
    }
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    
    const response = await fetch(`${API_BASE_URL}/refresh-token/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        refresh_token: refreshToken
      }),
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);

    const data = await response.json();
      if (response.ok && data.access_token) {
      await storeTokens(data.access_token, data.refresh_token || refreshToken);
      
      return {
        success: true,
        access_token: data.access_token,
        message: 'Token refreshed successfully'
      };
    }
    
    return {
      success: false,
      error: data.message || data.detail || `Failed to refresh token: ${response.status}`
    };  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred while refreshing token'
    };
  }
};

const isTokenExpiredError = (responseData: any): boolean => {
  if (!responseData) return false;

  if (responseData.code === 'token_not_valid' && 
      responseData.messages && 
      responseData.messages.some((msg: any) => 
        msg.message === 'Token is expired' && msg.token_class === 'AccessToken')) {
    return true;
  }

  if (responseData.detail && typeof responseData.detail === 'string' && 
      responseData.detail.toLowerCase().includes('expired')) {
    return true;
  }

  if (responseData.code === 'token_not_valid') {
    return true;
  }

  return false;
};


export const apiRequestWithRefresh = async (
  url: string, 
  method: string, 
  data?: any, 
  token?: string,
  retryCount = 0
): Promise<ApiResponse> => {  try {    const MAX_RETRIES = 1;
    
    if (!token) {
      token = (await getAuthToken()) ?? undefined;
    }
      const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    } else {
      console.warn(`No token available for ${method} request to ${url}`);
    }
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    
    const requestOptions: RequestInit = {
      method,
      headers,
      signal: controller.signal,
    };    if (data && method !== 'GET') {
      requestOptions.body = JSON.stringify(data);
    }
      const response = await fetch(url, requestOptions);
    clearTimeout(timeoutId);
      if (response.status === 401 && retryCount === 0) {
      const tokenValid = await verifyToken(token!);
      
      if (!tokenValid) {
        const refreshResult = await refreshTokenService();
          if (refreshResult.success && refreshResult.access_token) {
          return apiRequestWithRefresh(url, method, data, refreshResult.access_token, retryCount + 1);
        } else {
          await clearAuthTokens();
          redirectToLogin();
          return {
            success: false,
            message: 'Session expired. Please log in again.',
            error: 'Authentication failed'
          };
        }
      }
    }
    
    let responseData;
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      responseData = await response.json();
    } else {
      const text = await response.text();
      try {
        responseData = JSON.parse(text);
      } catch {
        responseData = { message: text };
      }
    }    if ((response.status === 401 || isTokenExpiredError(responseData)) && retryCount < MAX_RETRIES) {
      const refreshResult = await refreshTokenService();
        if (refreshResult.success && refreshResult.access_token) {
        return apiRequestWithRefresh(url, method, data, refreshResult.access_token, retryCount + 1);
      } else {
        redirectToLogin();
        return {
          success: false,
          message: 'Authentication failed. Please log in again.',
          error: refreshResult.error || 'Token refresh failed'
        };
      }
    }    if (response.status === 403) {
      const isAuthError = 
        JSON.stringify(responseData).toLowerCase().includes('permission') || 
        JSON.stringify(responseData).toLowerCase().includes('authorize') || 
        JSON.stringify(responseData).toLowerCase().includes('auth') ||
        JSON.stringify(responseData).toLowerCase().includes('access');
        if (isAuthError) {
        redirectToLogin();
      }
      return {
        success: false,
        message: 'You do not have permission to access this resource',
        error: `403 Forbidden: ${JSON.stringify(responseData) || 'No error details available'}`
      };
    }
      if (!response.ok) {
      if (response.status === 400) {
        const errorDetail = JSON.stringify(responseData);
        return {
          success: false,
          message: `Bad Request: ${errorDetail}`,
          error: `Error: ${response.status} ${errorDetail}`
        };
      }

      if (url.includes('/login/') && responseData) {
        const errorMessage = responseData.detail || 
                            responseData.message || 
                            responseData.error || 
                            'Login failed';
        
        return {
          success: false,
          message: errorMessage,
          error: errorMessage
        };
      }
    }
    
    return {
      success: response.ok,
      message: responseData.message || responseData.detail || (response.ok ? 'Request successful' : 'Request failed'),
      data: responseData.user || responseData.data || responseData,
      token: responseData.token || responseData.access_token,
      access_token: responseData.access_token,
      refresh_token: responseData.refresh_token,
      error: !response.ok ? (responseData.message || responseData.detail || `Error: ${response.status}`) : undefined,
      resetToken: responseData.resetToken || responseData.verification_token
    };
      } catch (error: any) {
    if (error.name === 'AbortError') {
      return {
        success: false,
        message: 'Request timed out. Please check your connection and try again.',
        error: 'Timeout error'
      };
    }
    
    if (error.message === 'Network request failed') {
      return {
        success: false,
        message: `Unable to connect to the server at ${API_BASE_URL}. Please check your internet connection.`,
        error: `Network error: ${url}`
      };
    }
    
    return {
      success: false,
      message: 'An unexpected error occurred. Please try again later.',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};