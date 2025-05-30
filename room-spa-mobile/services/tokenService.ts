import { API_BASE_URL } from '@env';
import { storeTokens, getAuthToken, getRefreshToken } from './storageService';

interface TokenResponse {
  success: boolean;
  access_token?: string;
  refresh_token?: string;
  error?: string;
}

export const verifyToken = async (token: string, skipServerVerification: boolean = false): Promise<boolean> => {
  try {
    if (!token) {
      console.log('No token provided for verification');
      return false;
    }

    // For fresh logins, we can skip server verification and trust the token we just received
    if (skipServerVerification) {
      console.log('Skipping server verification for fresh token');
      return true;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      console.log('Sending token verification request');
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
        
        // For 400 errors (common when a server doesn't have a proper verify endpoint)
        // we can try to use the token for a simple profile request to test it
        if (response.status === 400) {
          console.log('Attempting alternative token validation via profile request');
          return await verifyTokenWithProfileRequest(token);
        }
        
        return false;
      }

      const data = await response.json();
      return data.valid === true || response.ok;
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (error: any) {
    console.error('Token verification error:', error);
    if (error?.name === 'AbortError') {
      console.log('Token verification timed out');
    }
    return false;
  }
};

// Alternative token validation using a profile request
const verifyTokenWithProfileRequest = async (token: string): Promise<boolean> => {
  try {
    console.log('Attempting to verify token using profile request');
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
    console.log(`Profile request for token validation returned: ${response.status} (valid: ${isValid})`);
    return isValid;
  } catch (error) {
    console.error('Error verifying token with profile request:', error);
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

    console.log('Attempting to refresh access token with refresh token');
    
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
        console.error(`Refresh token request failed with status: ${response.status}`);
        const errorText = await response.text();
        console.error('Error response:', errorText);
        return {
          success: false,
          error: `Failed to refresh token: ${response.status}`
        };
      }
  
      const data = await response.json();
      
      if (data.access_token) {
        console.log('Access token refreshed successfully');
        await storeTokens(data.access_token, data.refresh_token || refreshToken);
        return {
          success: true,
          access_token: data.access_token,
          refresh_token: data.refresh_token || refreshToken
        };
      }
      
      console.error('Refresh response missing access_token:', data);
      return {
        success: false,
        error: 'Invalid response format from server'
      };
    } finally {
      clearTimeout(timeoutId);
    }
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
