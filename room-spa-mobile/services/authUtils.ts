import { verifyToken, refreshAccessToken as refreshTokenService } from './tokenService';
import { clearAuthTokens, getAuthToken } from './storageService';

export const verifyAndRefreshToken = async (token: string | null): Promise<{ isValid: boolean; token: string | null }> => {
  try {
    if (!token) {
      return { isValid: false, token: null };
    }

    const isValid = await verifyToken(token);
    if (isValid) {
      return { isValid: true, token };
    }


    const result = await refreshTokenService();
    if (result.success && result.access_token) {
      return { isValid: true, token: result.access_token };
    }


    await clearAuthTokens();
    return { isValid: false, token: null };
  } catch (error) {
    console.error('Error verifying/refreshing token:', error);
    await clearAuthTokens();
    return { isValid: false, token: null };
  }
};

export const validateAuthToken = async (token: string | null): Promise<boolean> => {
  if (!token) return false;
  try {
    const isValid = await verifyToken(token);
    if (!isValid) {
      const result = await refreshTokenService();
      return result.success && !!result.access_token;
    }
    return true;
  } catch (error) {
    console.error('Error validating auth token:', error);
    return false;
  }
};
