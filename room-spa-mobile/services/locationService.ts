import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LOCATION_CACHE_KEY = '@last_known_location';
const LOCATION_CACHE_TIMEOUT = 5 * 60 * 1000; // 5 minutes
const LOCATION_REQUEST_TIMEOUT = 10000; // 10 seconds
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

export interface CachedLocation {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export async function getCachedLocation(): Promise<CachedLocation | null> {
  try {
    const cachedData = await AsyncStorage.getItem(LOCATION_CACHE_KEY);
    if (!cachedData) return null;

    const location: CachedLocation = JSON.parse(cachedData);
    const now = Date.now();

    // Check if cache is still valid (within 5 minutes)
    if (now - location.timestamp <= LOCATION_CACHE_TIMEOUT) {
      return location;
    }
    return null;
  } catch (error) {
    console.error('Error reading cached location:', error);
    return null;
  }
}

export async function cacheLocation(location: Pick<CachedLocation, 'latitude' | 'longitude'>): Promise<void> {
  try {
    const cachedLocation: CachedLocation = {
      ...location,
      timestamp: Date.now()
    };
    await AsyncStorage.setItem(LOCATION_CACHE_KEY, JSON.stringify(cachedLocation));
  } catch (error) {
    console.error('Error caching location:', error);
  }
}

export async function getCurrentLocation(useCache = true): Promise<Location.LocationObject> {
  // First check permissions
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission not granted');
  }

  // Try to get cached location first if allowed
  if (useCache) {
    const cachedLocation = await getCachedLocation();
    if (cachedLocation) {
      return {
        coords: {
          latitude: cachedLocation.latitude,
          longitude: cachedLocation.longitude,
          altitude: null,
          accuracy: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null
        },
        timestamp: cachedLocation.timestamp
      };
    }
  }

  // Function to get location with timeout
  const getLocationWithTimeout = async (): Promise<Location.LocationObject> => {
    const locationPromise = Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced, // Use balanced accuracy for faster results
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Location request timed out')), LOCATION_REQUEST_TIMEOUT);
    });

    return Promise.race([locationPromise, timeoutPromise]);
  };

  // Try to get location with retries
  let lastError: Error | null = null;
  for (let i = 0; i < MAX_RETRIES; i++) {
    try {
      const location = await getLocationWithTimeout();
      
      // Cache the successful location
      await cacheLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });

      return location;
    } catch (error) {
      lastError = error as Error;
      if (i < MAX_RETRIES - 1) {
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      }
    }
  }

  throw lastError || new Error('Failed to get location after retries');
}
