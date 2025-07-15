import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { apiRequestWithRefresh } from './apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('TherapistSearchService API_BASE_URL:', API_BASE_URL);

const LOCATION_CACHE_KEY = '@last_known_location';
const LOCATION_CACHE_TIMEOUT = 5 * 60 * 1000; // 5 minutes

export async function getCachedLocation() {
  try {
    const cachedData = await AsyncStorage.getItem(LOCATION_CACHE_KEY);
    if (!cachedData) return null;

    const { timestamp, ...location } = JSON.parse(cachedData);
    if (Date.now() - timestamp > LOCATION_CACHE_TIMEOUT) {
      await AsyncStorage.removeItem(LOCATION_CACHE_KEY);
      return null;
    }

    return location;
  } catch (error) {
    console.error('Error reading cached location:', error);
    return null;
  }
}

export async function cacheLocation(location: { latitude: number; longitude: number }) {
  try {
    await AsyncStorage.setItem(
      LOCATION_CACHE_KEY,
      JSON.stringify({ ...location, timestamp: Date.now() })
    );
  } catch (error) {
    console.error('Error caching location:', error);
  }
}

export interface Therapist {
  id: number;
  name: string;
  email: string;
  address: {
    longitude: number;
    latitude: number;
    address: string;
    coordinates: {
      latitude: number;
      longitude: number;
    }
  };
  distance: number;
  services: {
    [key: string]: number;
  };
  availability?: {
    date: string;
    slots: string[];
  }[];
}

export const searchTherapists = async (
  latitude: number,
  longitude: number,
  services: string[],
  radius: number,
  timeSlotFrom?: string,
  timeSlotTo?: string
): Promise<Therapist[]> => {
  try {
    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      services: services.join(','),
      radius: radius.toString(),
    });

    if (timeSlotFrom) {
      params.append('time_slot_from', timeSlotFrom);
    }
    if (timeSlotTo) {
      params.append('time_slot_to', timeSlotTo);
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/search-therapists/?${params.toString()}`,
      'GET'
    );

    if (!response.success || !Array.isArray(response.data)) {
      throw new Error(response.error || 'Failed to search therapists');
    }

    const therapists: Therapist[] = response.data.map((therapist: any) => ({
      id: therapist.id,
      name: therapist.name,
      email: therapist.email,
      address: {
        longitude: therapist.address?.longitude ?? therapist.longitude ?? 0,
        latitude: therapist.address?.latitude ?? therapist.latitude ?? 0,
        address: therapist.address?.address || '',
        coordinates: {
          latitude: therapist.address?.coordinates?.latitude ?? therapist.address?.latitude ?? therapist.latitude ?? 0,
          longitude: therapist.address?.coordinates?.longitude ?? therapist.address?.longitude ?? therapist.longitude ?? 0,
        }
      },
      distance: therapist.distance || 0,
      services: therapist.services || {},
      availability: therapist.availability || []
    }));

    return therapists;
  } catch (error) {
    console.error('Error searching therapists:', error);
    throw error;
  }
}
