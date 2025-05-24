import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_TOKEN_KEY = 'auth_token';
const AUTH_REFRESH_TOKEN_KEY = 'auth_refresh_token';
const USER_DATA_KEY = 'user_data';
const ONBOARDING_DONE_KEY = 'onboarding_done';
const PREFERENCES_KEY = 'user_preferences';

export const storeAuthToken = async (token: string | null) => {
  try {
    if (token === null) {
      await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    } else {
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
    }
  } catch (error) {
    console.error('Error storing auth token:', error);
  }
};

export const storeRefreshToken = async (token: string | null) => {
  try {
    if (token === null) {
      await AsyncStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    } else {
      await AsyncStorage.setItem(AUTH_REFRESH_TOKEN_KEY, token);
    }
  } catch (error) {
    console.error('Error storing refresh token:', error);
  }
};

export const storeTokens = async (accessToken: string, refreshToken: string) => {
  try {
    await AsyncStorage.multiSet([
      [AUTH_TOKEN_KEY, accessToken],
      [AUTH_REFRESH_TOKEN_KEY, refreshToken]
    ]);
  } catch (error) {
    console.error('Error storing auth tokens:', error);
  }
};

export const getAuthToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(AUTH_TOKEN_KEY);
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

export const getRefreshToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(AUTH_REFRESH_TOKEN_KEY);
  } catch (error) {
    console.error('Error getting refresh token:', error);
    return null;
  }
};

export const removeAuthToken = async () => {
  try {
    await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, AUTH_REFRESH_TOKEN_KEY]);
  } catch (error) {
    console.error('Error removing auth tokens:', error);
  }
};


export const clearAuthTokens = async () => {
  try {
    await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, AUTH_REFRESH_TOKEN_KEY]);
    console.log('Auth tokens cleared successfully');
  } catch (error) {
    console.error('Error clearing auth tokens:', error);
    throw error;
  }
};

export const storeUserData = async (userData: object | null) => {
  try {
    if (userData === null) {
      await AsyncStorage.removeItem(USER_DATA_KEY);
    } else {
      const jsonValue = JSON.stringify(userData);
      await AsyncStorage.setItem(USER_DATA_KEY, jsonValue);
    }
  } catch (error) {
    console.error('Error storing user data:', error);
  }
};

export const getUserData = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(USER_DATA_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error('Error getting user data:', error);
    return null;
  }
};

export const removeUserData = async () => {
  try {
    await AsyncStorage.removeItem(USER_DATA_KEY);
  } catch (error) {
    console.error('Error removing user data:', error);
  }
};

export const storeOnboardingState = async (completed: boolean) => {
  try {
    const valueToStore = String(completed);
    console.log('Storing onboarding state:', valueToStore);
    await AsyncStorage.setItem(ONBOARDING_DONE_KEY, valueToStore);
    console.log('Onboarding state stored successfully');
  } catch (error) {
    console.error('Error storing onboarding state:', error);
  }
};

export const getOnboardingState = async () => {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_DONE_KEY);
    console.log('Retrieved raw onboarding state:', value);
    const parsed = value === 'true';
    console.log('Parsed onboarding state:', parsed);
    return parsed;
  } catch (error) {
    console.error('Error getting onboarding state:', error);
    return false;
  }
};

export const storeUserPreferences = async (preferences: object) => {
  try {
    const current = await getUserPreferences() || {};
    const updated = { ...current, ...preferences };
    const jsonValue = JSON.stringify(updated);
    await AsyncStorage.setItem(PREFERENCES_KEY, jsonValue);
  } catch (error) {
    console.error('Error storing user preferences:', error);
  }
};

export const getUserPreferences = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(PREFERENCES_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error('Error getting user preferences:', error);
    return null;
  }
};

export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove([
      AUTH_TOKEN_KEY,
      AUTH_REFRESH_TOKEN_KEY,
      USER_DATA_KEY,
      ONBOARDING_DONE_KEY,
      PREFERENCES_KEY
    ]);
  } catch (error) {
    console.error('Error clearing all data:', error);
  }
};