import { API_BASE_URL } from '@env';
import { storeTokens, clearAuthTokens, getAuthToken, getRefreshToken } from './storageService';

interface TokenResponse {
  success: boolean;
  access_token?: string;
  refresh_token?: string;
  error?: string;
}

export const verifyToken = async (token: string): Promise<boolean> => {
  try {
    if (!token) {
      console.log('No token provided for verification');
      return false;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(`${API_BASE_URL}/verify-token/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ token }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.log('Token verification failed with status:', response.status);
        return false;
      }

      const data = await response.json();
      return data.valid === true || response.ok;
    } finally {
      clearTimeout(timeoutId);
    }  } catch (error: any) {
    console.error('Token verification error:', error);
    if (error?.name === 'AbortError') {
      console.log('Token verification timed out');
    }
    return false;
  }
};

export const refreshAccessToken = async (): Promise<TokenResponse> => {
  try {
    const refreshToken = await getRefreshToken();
    
    if (!refreshToken) {
      console.log('No refresh token available');
      return {
        success: false,
        error: 'No refresh token available'
      };
    }

    console.log('Attempting to refresh access token');
    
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
      console.log('Access token refreshed successfully');
      return {
        success: true,
        access_token: data.access_token,
        refresh_token: data.refresh_token || refreshToken
      };
    }
    
    console.error('Failed to refresh token:', data);
    return {
      success: false,
      error: data.message || data.detail || `Failed to refresh token: ${response.status}`
    };
  } catch (error) {
    console.error('Error refreshing access token:', error);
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

    return { token, refresh, isValid };
  } catch (error) {
    console.error('Error initializing auth:', error);
    return { token: null, refresh: null, isValid: false };
  }
};
