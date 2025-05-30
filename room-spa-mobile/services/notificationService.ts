import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { apiRequestWithRefresh } from './apiClient';
import { getAuthToken } from './storageService';
import { API_BASE_URL } from '@env';

export const registerForPushNotifications = async (): Promise<string | null> => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return null;
    }

    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
    });

    const token = tokenData.data;
    
    console.log('Expo push token:', token);
    
    return token;
  } catch (error) {
    console.error('Error getting push token:', error);
    return null;
  }
};

export const registerFCMToken = async (token: string): Promise<boolean> => {
  try {
    if (!token) {
      console.error('No FCM token provided');
      return false;
    }

    const authToken = await getAuthToken();
    if (!authToken) {
      console.error('No auth token available for FCM registration');
      return false;
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/register-fcm-token/`,
      'POST',
      { token },
      authToken
    );

    if (!response.success) {
      console.error('Failed to register FCM token:', response.message);
      return false;
    }

    console.log('FCM token registered successfully');
    return true;
  } catch (error) {
    console.error('Error registering FCM token:', error);
    return false;
  }
};

export const configureNotifications = () => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
};