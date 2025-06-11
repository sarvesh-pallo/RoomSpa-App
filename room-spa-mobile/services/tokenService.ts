import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { storeTokens, getAuthToken, getRefreshToken } from './storageService';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('TokenService API_BASE_URL:', API_BASE_URL);

interface TokenResponse {
  success: boolean;
  access_token?: string;
  refresh_token?: string;
  error?: string;
}

export const verifyToken = async (token: string, skipServerVerification: boolean = false): Promise<boolean> => {
  try {
    if (!token) {      return false;
    }    if (skipServerVerification) {
      return true;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {      const response = await fetch(`${API_BASE_URL}/verify-token/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ token }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);      if (!response.ok) {
        if (response.status === 400) {
          return await verifyTokenWithProfileRequest(token);
        }
        
        return false;
      }

      const data = await response.json();
      return data.valid === true || response.ok;
    } finally {
      clearTimeout(timeoutId);
    }  } catch (error: any) {
    return false;
  }
};

const verifyTokenWithProfileRequest = async (token: string): Promise<boolean> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch(`${API_BASE_URL}/user-profile/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
      signal: controller.signal
    });
      clearTimeout(timeoutId);
    
    const isValid = response.ok && response.status === 200;
    return isValid;
  } catch (error) {
    return false;
  }
};

export const refreshAccessToken = async (): Promise<TokenResponse> => {
  try {    const refreshToken = await getRefreshToken();
    
    if (!refreshToken) {
      return {
        success: false,
        error: 'No refresh token available'
      };
    }
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    
    try {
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
  
      if (!response.ok) {
        const errorText = await response.text();
        return {
          success: false,
          error: `Failed to refresh token: ${response.status}`
        };
      }
  
      const data = await response.json();
        if (data.access_token) {
        await storeTokens(data.access_token, data.refresh_token || refreshToken);
        return {
          success: true,
          access_token: data.access_token,
          refresh_token: data.refresh_token || refreshToken
        };
      }
      return {
        success: false,
        error: 'Invalid response format from server'
      };
    } finally {
      clearTimeout(timeoutId);
    }  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred while refreshing token'
    };
  }
};

export interface InitAuthResult {
  token: string | null;
  refresh: string | null;
  isValid: boolean;
}

export const initializeAuth = async (): Promise<InitAuthResult> => {
  try {
    const [token, refresh] = await Promise.all([
      getAuthToken(),
      getRefreshToken()
    ]);

    if (!token) {
      return { token: null, refresh: null, isValid: false };
    }

    const isValid = await verifyToken(token);
    if (!isValid && refresh) {
      const refreshResult = await refreshAccessToken();
      if (refreshResult.success && refreshResult.access_token) {
        await storeTokens(refreshResult.access_token, refreshResult.refresh_token || '');
        return {
          token: refreshResult.access_token,
          refresh: refreshResult.refresh_token || null,
          isValid: true
        };
      }
    }

    return { token, refresh, isValid };  } catch (error) {
    return { token: null, refresh: null, isValid: false };
  }
};
